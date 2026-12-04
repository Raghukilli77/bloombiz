import asyncio
import os
import re
from pathlib import Path
from typing import Any

import httpx
from dotenv import load_dotenv

load_dotenv(Path(__file__).with_name(".env"))

SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY", "").strip()

STOP_WORDS = {
    "i", "me", "my", "we", "you", "a", "an", "the", "to", "for", "of", "in",
    "on", "at", "with", "and", "or", "is", "are", "was", "want", "need",
    "looking", "find", "show", "get", "give", "please", "can", "could",
    "would", "build", "make", "create", "near", "nearby", "best", "good",
    "some", "any", "more", "about", "someone", "who", "that", "this",
}

SYNONYMS: dict[str, set[str]] = {
    "website": {"web", "app", "software", "develop", "technology", "digital"},
    "websites": {"web", "app", "software", "develop", "technology", "digital"},
    "web": {"website", "app", "software", "develop", "technology"},
    "developer": {"develop", "software", "web", "app", "tech", "it", "code"},
    "developers": {"develop", "software", "web", "app", "tech", "it"},
    "footwear": {"slipper", "shoe", "sandal", "manufacturing"},
    "slipper": {"footwear", "shoe"},
    "slippers": {"footwear", "shoe"},
    "gym": {"fitness", "health", "wellness", "workout"},
    "gyms": {"fitness", "health", "wellness", "workout"},
    "fitness": {"gym", "health", "wellness"},
    "food": {"restaurant", "catering", "hospitality", "beverage"},
    "restaurant": {"food", "hospitality", "dining"},
    "restaurants": {"food", "hospitality", "dining"},
    "electrician": {"electrical", "electric", "wiring", "repair"},
    "plumber": {"plumbing", "pipe", "construction"},
    "photographer": {"photography", "photo", "wedding", "video"},
}


def _headers(access_token: str | None = None) -> dict[str, str]:
    token = access_token or SUPABASE_ANON_KEY
    return {
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }


def _stem_token(word: str) -> str:
    w = re.sub(r"[^a-z0-9]", "", word.lower())
    if len(w) <= 3:
        return w
    for suffix in ("ation", "ment", "ing", "ers", "ies", "es", "er", "ed", "s"):
        if w.endswith(suffix) and len(w) - len(suffix) >= 3:
            if suffix == "ies":
                return w[:-3] + "y"
            return w[: -len(suffix)]
    return w


def _expand_terms(terms: list[str]) -> set[str]:
    expanded: set[str] = set()
    for term in terms:
        for raw_tok in re.split(r"[^a-z0-9]+", term.lower()):
            if not raw_tok or raw_tok in STOP_WORDS:
                continue
            stem = _stem_token(raw_tok)
            if len(stem) >= 2:
                expanded.add(stem)
            expanded.add(raw_tok)
            for syn in SYNONYMS.get(raw_tok, ()):
                expanded.add(_stem_token(syn))
                expanded.add(syn)
    return expanded


async def get_authenticated_user(access_token: str | None) -> dict[str, Any] | None:
    if not access_token or not SUPABASE_URL or not SUPABASE_ANON_KEY:
        return None
    async with httpx.AsyncClient(timeout=10.0) as client:
        res = await client.get(
            f"{SUPABASE_URL}/auth/v1/user",
            headers=_headers(access_token),
        )
    if res.status_code != 200:
        return None
    data = res.json()
    if not data.get("id"):
        return None
    return data


async def fetch_categories() -> list[dict[str, Any]]:
    async with httpx.AsyncClient(timeout=10.0) as client:
        res = await client.get(
            f"{SUPABASE_URL}/rest/v1/categories",
            params={"select": "id,name,parent_id", "limit": "200"},
            headers=_headers(),
        )
    if res.status_code >= 400:
        return []
    return res.json()


async def resolve_category_id(category_name: str, fallback_parent: str = "Business Owner") -> tuple[str | None, str]:
    cats = await fetch_categories()
    if not cats:
        return None, category_name

    target = category_name.strip().lower()
    # 1. Exact match
    for c in cats:
        if (c.get("name") or "").strip().lower() == target:
            return c["id"], c["name"]

    # 2. Stem/substring match
    target_terms = _expand_terms([target])
    best_cat = None
    best_score = 0
    for c in cats:
        cname = (c.get("name") or "").lower()
        c_stems = {_stem_token(t) for t in re.split(r"[^a-z0-9]+", cname) if len(t) >= 2}
        score = len(target_terms & c_stems)
        if target in cname or cname in target:
            score += 3
        if score > best_score:
            best_score = score
            best_cat = c

    if best_cat and best_score > 0:
        return best_cat["id"], best_cat["name"]

    # 3. Fallback to "Other businesses" / "Other service providers" / parent sector
    other_name = (
        "Other service providers" if fallback_parent == "Service Provider" else "Other businesses"
    )
    for c in cats:
        if (c.get("name") or "").lower() == other_name.lower():
            return c["id"], c["name"]
    for c in cats:
        if (c.get("name") or "").lower() == fallback_parent.lower():
            return c["id"], c["name"]

    return cats[0]["id"], cats[0]["name"]


async def _fetch_catalog() -> tuple[list[dict[str, Any]], dict[str, str], dict[str, list[str]]]:
    async with httpx.AsyncClient(timeout=10.0) as client:
        biz_res, cat_res, svc_res = await asyncio.gather(
            client.get(
                f"{SUPABASE_URL}/rest/v1/businesses",
                params={
                    "select": (
                        "id,business_name,category_id,subcategory,account_type,"
                        "city,state,country,service_area,address,description,phone,email"
                    ),
                    "limit": "200",
                },
                headers=_headers(),
            ),
            client.get(
                f"{SUPABASE_URL}/rest/v1/categories",
                params={"select": "id,name", "limit": "200"},
                headers=_headers(),
            ),
            client.get(
                f"{SUPABASE_URL}/rest/v1/services",
                params={"select": "business_id,name", "limit": "500"},
                headers=_headers(),
            ),
        )
    if biz_res.status_code >= 400:
        raise RuntimeError(f"Supabase businesses query failed: HTTP {biz_res.status_code}")

    cats_by_id = {r["id"]: r["name"] for r in (cat_res.json() if cat_res.status_code < 400 else []) if r.get("id")}
    svcs_by_biz: dict[str, list[str]] = {}
    if svc_res.status_code < 400:
        for r in svc_res.json():
            if r.get("business_id") and r.get("name"):
                svcs_by_biz.setdefault(r["business_id"], []).append(r["name"].strip())

    return biz_res.json(), cats_by_id, svcs_by_biz


async def search_businesses(
    category: str | None = None,
    location: str | None = None,
    keywords: list[str] | None = None,
    raw_query: str = "",
    account_type: str | None = None,
    exclude_ids: set[str] | None = None,
) -> list[dict[str, Any]]:
    rows, cats_by_id, svcs_by_biz = await _fetch_catalog()
    excluded = exclude_ids or set()
    loc_q = (location or "").strip().lower()
    cat_q = (category or "").strip().lower()
    raw_terms = ([cat_q] if cat_q else []) + (keywords or []) + ([raw_query] if raw_query else [])
    expanded = _expand_terms(raw_terms)

    scored: list[tuple[int, dict[str, Any]]] = []
    for row in rows:
        if row.get("is_active") is False:
            continue
        biz_id = row.get("id", "")
        if biz_id in excluded:
            continue
        if account_type and row.get("account_type") != account_type:
            continue

        loc_blob = " ".join(
            str(v) for v in (row.get("city"), row.get("state"), row.get("country"), row.get("service_area"), row.get("address")) if v
        ).lower()
        if loc_q and loc_q not in loc_blob:
            continue

        cat_name = cats_by_id.get(row.get("category_id"), "")
        svc_list = svcs_by_biz.get(biz_id, [])
        searchable = " ".join(
            [str(row.get("business_name") or ""), cat_name, str(row.get("subcategory") or ""), str(row.get("description") or ""), " ".join(svc_list)]
        ).lower()
        stems = {_stem_token(t) for t in re.split(r"[^a-z0-9]+", searchable) if len(t) >= 2}

        score = 2 if loc_q else 0
        matched = False
        if cat_q and cat_q in searchable:
            score += 4
            matched = True
        overlap = expanded & stems
        if overlap:
            score += len(overlap) * 2
            matched = True
        else:
            for term in expanded:
                if len(term) >= 4 and term in searchable:
                    score += 2
                    matched = True

        if not matched and not (account_type and not expanded):
            continue

        scored.append((
            score,
            {
                "id": biz_id,
                "business_name": row.get("business_name") or "",
                "account_type": row.get("account_type"),
                "category": cat_name or None,
                "subcategory": row.get("subcategory"),
                "city": row.get("city") or "",
                "service_area": row.get("service_area"),
                "address": row.get("address"),
                "phone": row.get("phone") or "",
                "email": row.get("email") or "",
                "description": row.get("description"),
                "services": svc_list,
            },
        ))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [x[1] for x in scored]


async def search_service_providers(
    category: str | None = None,
    location: str | None = None,
    keywords: list[str] | None = None,
    raw_query: str = "",
    exclude_ids: set[str] | None = None,
) -> list[dict[str, Any]]:
    return await search_businesses(
        category=category,
        location=location,
        keywords=keywords,
        raw_query=raw_query,
        account_type="provider",
        exclude_ids=exclude_ids,
    )


async def search_students(
    keywords: list[str] | None = None,
    location: str | None = None,
) -> list[dict[str, Any]]:
    # Public/authenticated non-private student discovery (never exposes private user_id)
    async with httpx.AsyncClient(timeout=10.0) as client:
        res = await client.get(
            f"{SUPABASE_URL}/rest/v1/students",
            params={
                "select": "id,degree,department,year_of_study,skills,interests,internship_preferences,city,is_active",
                "is_active": "eq.true",
                "limit": "50",
            },
            headers=_headers(),
        )
    if res.status_code >= 400:
        return []
    rows = res.json()
    expanded = _expand_terms(keywords or [])
    loc_q = (location or "").strip().lower()
    results = []
    for r in rows:
        if loc_q and loc_q not in (r.get("city") or "").lower():
            continue
        blob = " ".join([
            str(r.get("degree") or ""),
            str(r.get("department") or ""),
            " ".join(r.get("skills") or []),
            " ".join(r.get("interests") or []),
            str(r.get("internship_preferences") or ""),
        ]).lower()
        if expanded and not any(t in blob for t in expanded):
            continue
        results.append(r)
    return results[:5]


async def register_business(
    access_token: str, user: dict[str, Any], data: dict[str, Any]
) -> dict[str, Any]:
    user_id = user["id"]
    async with httpx.AsyncClient(timeout=10.0) as client:
        dup = await client.get(
            f"{SUPABASE_URL}/rest/v1/businesses",
            params={"select": "id,business_name", "owner_id": f"eq.{user_id}", "limit": "1"},
            headers=_headers(access_token),
        )
        if dup.status_code < 400 and dup.json():
            existing = dup.json()[0]["business_name"]
            return {"ok": False, "error": f"You already have a registered business/provider profile ('{existing}')."}

        cat_id, resolved_cat = await resolve_category_id(data["category"], "Business Owner")
        if not cat_id:
            return {"ok": False, "error": "Could not resolve a valid category in Supabase."}

        payload = {
            "owner_id": user_id,
            "category_id": cat_id,
            "business_name": data["business_name"].strip(),
            "owner_name": data.get("owner_name") or user.get("user_metadata", {}).get("full_name") or user.get("email"),
            "email": data["email"].strip(),
            "phone": data["phone"].strip(),
            "city": data["city"].strip(),
            "service_area": data["service_area"].strip(),
            "address": data.get("address"),
            "description": data.get("description"),
            "account_type": "business",
            "subcategory": resolved_cat,
            "is_active": True,
        }
        ins = await client.post(
            f"{SUPABASE_URL}/rest/v1/businesses",
            params={"select": "id,business_name,city,subcategory"},
            headers={**_headers(access_token), "Prefer": "return=representation"},
            json=payload,
        )
        if ins.status_code >= 400:
            return {"ok": False, "error": f"Database insert failed: {ins.text}"}

        created = ins.json()[0]
        services_raw = [s.strip() for s in str(data.get("services", "")).split(",") if s.strip()]
        if services_raw:
            await client.post(
                f"{SUPABASE_URL}/rest/v1/services",
                headers=_headers(access_token),
                json=[{"business_id": created["id"], "name": s} for s in services_raw],
            )
        return {"ok": True, "record": created}


async def register_service_provider(
    access_token: str, user: dict[str, Any], data: dict[str, Any]
) -> dict[str, Any]:
    user_id = user["id"]
    async with httpx.AsyncClient(timeout=10.0) as client:
        dup = await client.get(
            f"{SUPABASE_URL}/rest/v1/businesses",
            params={"select": "id,business_name", "owner_id": f"eq.{user_id}", "limit": "1"},
            headers=_headers(access_token),
        )
        if dup.status_code < 400 and dup.json():
            existing = dup.json()[0]["business_name"]
            return {"ok": False, "error": f"You already have a registered profile ('{existing}')."}

        cat_id, resolved_cat = await resolve_category_id(data["category"], "Service Provider")
        if not cat_id:
            return {"ok": False, "error": "Could not resolve a valid service category in Supabase."}

        payload = {
            "owner_id": user_id,
            "category_id": cat_id,
            "business_name": data["full_name"].strip(),
            "owner_name": data["full_name"].strip(),
            "email": user.get("email") or data.get("email") or "",
            "phone": data["phone"].strip(),
            "city": data["city"].strip(),
            "service_area": data["service_area"].strip(),
            "description": data["description"].strip(),
            "experience": data["experience"].strip(),
            "pricing": data.get("pricing"),
            "availability": data["availability"].strip(),
            "account_type": "provider",
            "subcategory": resolved_cat,
            "is_active": True,
        }
        ins = await client.post(
            f"{SUPABASE_URL}/rest/v1/businesses",
            params={"select": "id,business_name,city,subcategory"},
            headers={**_headers(access_token), "Prefer": "return=representation"},
            json=payload,
        )
        if ins.status_code >= 400:
            return {"ok": False, "error": f"Database insert failed: {ins.text}"}
        created = ins.json()[0]
        await client.post(
            f"{SUPABASE_URL}/rest/v1/services",
            headers=_headers(access_token),
            json=[{"business_id": created["id"], "name": resolved_cat}],
        )
        return {"ok": True, "record": created}


async def register_student(
    access_token: str, user: dict[str, Any], data: dict[str, Any]
) -> dict[str, Any]:
    user_id = user["id"]
    async with httpx.AsyncClient(timeout=10.0) as client:
        dup = await client.get(
            f"{SUPABASE_URL}/rest/v1/students",
            params={"select": "id,full_name", "user_id": f"eq.{user_id}", "is_active": "eq.true", "limit": "1"},
            headers=_headers(access_token),
        )
        if dup.status_code < 400 and dup.json():
            return {"ok": False, "error": "You already have an active student profile."}

        skills = [s.strip() for s in str(data.get("skills", "")).split(",") if s.strip()]
        interests = [s.strip() for s in str(data.get("interests", "")).split(",") if s.strip()]
        payload = {
            "user_id": user_id,
            "full_name": data["full_name"].strip(),
            "college": data["college"].strip(),
            "degree": data["degree"].strip(),
            "department": data["department"].strip(),
            "year_of_study": data["year_of_study"].strip(),
            "skills": skills,
            "interests": interests,
            "career_preferences": data["career_preferences"].strip(),
            "internship_preferences": data["internship_preferences"].strip(),
            "is_active": True,
        }
        ins = await client.post(
            f"{SUPABASE_URL}/rest/v1/students",
            params={"select": "id,full_name,college,degree,department"},
            headers={**_headers(access_token), "Prefer": "return=representation"},
            json=payload,
        )
        if ins.status_code >= 400:
            return {"ok": False, "error": f"Student insert failed: {ins.text}"}
        return {"ok": True, "record": ins.json()[0]}


async def get_profile(access_token: str, user: dict[str, Any]) -> dict[str, Any]:
    user_id = user["id"]
    async with httpx.AsyncClient(timeout=10.0) as client:
        biz_res, stu_res = await asyncio.gather(
            client.get(
                f"{SUPABASE_URL}/rest/v1/businesses",
                params={"select": "id,business_name,account_type,subcategory,city,phone,email,is_active", "owner_id": f"eq.{user_id}", "limit": "1"},
                headers=_headers(access_token),
            ),
            client.get(
                f"{SUPABASE_URL}/rest/v1/students",
                params={"select": "id,full_name,college,degree,department,year_of_study,is_active", "user_id": f"eq.{user_id}", "limit": "1"},
                headers=_headers(access_token),
            ),
        )
    return {
        "business": biz_res.json()[0] if biz_res.status_code < 400 and biz_res.json() else None,
        "student": stu_res.json()[0] if stu_res.status_code < 400 and stu_res.json() else None,
    }


async def update_profile(
    access_token: str, user: dict[str, Any], updates: dict[str, Any]
) -> dict[str, Any]:
    user_id = user["id"]
    prof = await get_profile(access_token, user)
    async with httpx.AsyncClient(timeout=10.0) as client:
        if prof["business"]:
            allowed = {k: v for k, v in updates.items() if k in {"business_name", "city", "service_area", "phone", "description", "pricing", "availability"}}
            if not allowed:
                return {"ok": False, "error": "No valid business fields provided to update."}
            res = await client.patch(
                f"{SUPABASE_URL}/rest/v1/businesses",
                params={"owner_id": f"eq.{user_id}", "select": "id,business_name,city"},
                headers={**_headers(access_token), "Prefer": "return=representation"},
                json=allowed,
            )
            if res.status_code >= 400:
                return {"ok": False, "error": f"Update failed: {res.text}"}
            return {"ok": True, "record": res.json()[0] if res.json() else allowed}
        if prof["student"]:
            allowed = {k: v for k, v in updates.items() if k in {"college", "degree", "department", "year_of_study", "career_preferences", "internship_preferences"}}
            if not allowed:
                return {"ok": False, "error": "No valid student fields provided to update."}
            res = await client.patch(
                f"{SUPABASE_URL}/rest/v1/students",
                params={"user_id": f"eq.{user_id}", "select": "id,full_name,college"},
                headers={**_headers(access_token), "Prefer": "return=representation"},
                json=allowed,
            )
            if res.status_code >= 400:
                return {"ok": False, "error": f"Update failed: {res.text}"}
            return {"ok": True, "record": res.json()[0] if res.json() else allowed}
    return {"ok": False, "error": "No existing profile found to update."}


async def deactivate_profile(access_token: str, user: dict[str, Any]) -> dict[str, Any]:
    user_id = user["id"]
    prof = await get_profile(access_token, user)
    async with httpx.AsyncClient(timeout=10.0) as client:
        if prof["business"]:
            res = await client.patch(
                f"{SUPABASE_URL}/rest/v1/businesses",
                params={"owner_id": f"eq.{user_id}", "select": "id,business_name,is_active"},
                headers={**_headers(access_token), "Prefer": "return=representation"},
                json={"is_active": False},
            )
            if res.status_code >= 400:
                return {"ok": False, "error": f"Deactivation failed: {res.text}"}
            return {"ok": True, "type": "business"}
        if prof["student"]:
            res = await client.patch(
                f"{SUPABASE_URL}/rest/v1/students",
                params={"user_id": f"eq.{user_id}", "select": "id,full_name,is_active"},
                headers={**_headers(access_token), "Prefer": "return=representation"},
                json={"is_active": False},
            )
            if res.status_code >= 400:
                return {"ok": False, "error": f"Deactivation failed: {res.text}"}
            return {"ok": True, "type": "student"}
    return {"ok": False, "error": "No active profile found to deactivate."}
