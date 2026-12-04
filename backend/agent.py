import json
import os
import re
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from groq import Groq

from state_store import get_or_create_session, save_session
from tools import (
    deactivate_profile,
    fetch_categories,
    get_authenticated_user,
    get_profile,
    register_business,
    register_service_provider,
    register_student,
    search_businesses,
    search_service_providers,
    search_students,
    update_profile,
)
from validators import (
    format_summary,
    get_workflow_fields,
    next_missing_field,
    validate_field,
)

load_dotenv(Path(__file__).with_name(".env"))

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b").strip()

INTENTS = {
    "business_registration",
    "provider_registration",
    "student_registration",
    "business_discovery",
    "service_discovery",
    "student_discovery",
    "update_profile",
    "deactivate_profile",
    "general_chat",
    "help_support",
}

FAST_PATH: dict[str, tuple[str, str]] = {
    "hi": ("general_chat", "Hello! Welcome to BloomBiz. I can help you discover businesses, register your business or service, or create a student profile. What would you like to do?"),
    "hello": ("general_chat", "Hello! Welcome to BloomBiz. How can I help you today?"),
    "hey": ("general_chat", "Hey there! Looking to discover a business, register a service, or set up a student profile?"),
    "help": ("help_support", "I can help you:\n1. Discover businesses, service providers, or student talent (e.g. 'Find gyms in Rajahmundry')\n2. Register a Business, Service Provider, or Student profile step-by-step\n3. Update or deactivate your existing profile"),
    "thanks": ("general_chat", "You're welcome! Let me know if you need anything else."),
    "thank you": ("general_chat", "You're welcome! Let me know if you need anything else."),
    "bye": ("general_chat", "Goodbye! Feel free to come back anytime."),
}


def _groq() -> Groq:
    if not GROQ_API_KEY or GROQ_API_KEY == "your_groq_api_key_here":
        raise RuntimeError("GROQ_API_KEY is not configured in backend/.env.")
    return Groq(api_key=GROQ_API_KEY)


def _extract_json(raw: str) -> dict[str, Any]:
    m = re.search(r"\{.*\}", raw, re.DOTALL)
    try:
        return json.loads(m.group(0) if m else raw)
    except json.JSONDecodeError:
        return {}


def _classify_and_extract(
    client: Groq,
    message: str,
    state: dict[str, Any],
    categories: list[str],
) -> dict[str, Any]:
    workflow = state.get("workflow")
    collected = state.get("collected") or {}
    cat_hint = ", ".join(categories[:25])

    system_prompt = (
        "You are the intent & slot extractor for BLOOM AI (BloomBiz).\n"
        f"Active workflow: {workflow}. Collected so far: {json.dumps(collected)}.\n"
        f"Known categories: {cat_hint}.\n"
        "Classify the message into ONE intent:\n"
        "- business_registration (wants to register a business/shop/gym/restaurant/company)\n"
        "- provider_registration (wants to register as electrician/plumber/developer/freelancer/provider)\n"
        "- student_registration (wants to register as a student)\n"
        "- business_discovery (find/search businesses, gyms, restaurants, shops)\n"
        "- service_discovery (find/search service providers, electricians, developers, photographers)\n"
        "- student_discovery (find/search students or internships)\n"
        "- update_profile (wants to update/edit their profile)\n"
        "- deactivate_profile (wants to delete/deactivate their profile)\n"
        "- help_support (asking for help or what BLOOM AI can do)\n"
        "- general_chat (greetings, questions about sectors, name, or general chat)\n\n"
        "Also extract any relevant fields in 'slots' (e.g. business_name, full_name, category, city, service_area, phone, email, services, experience, description, availability, pricing, college, degree, department, year_of_study, skills, interests, career_preferences, internship_preferences) and search filters ('location', 'keywords').\n"
        "If the user is correcting a previous field (e.g. 'change name to X'), put the new value in 'slots'.\n"
        "If the user says 'cancel' or 'stop', set 'cancel': true.\n"
        "Respond with ONLY a JSON object:\n"
        '{"intent": "...", "slots": {}, "location": null, "keywords": [], "cancel": false}'
    )

    messages: list[dict[str, str]] = [{"role": "system", "content": system_prompt}]
    for h in (state.get("history") or [])[-4:]:
        messages.append({"role": h["role"], "content": h["content"]})
    messages.append({"role": "user", "content": message})

    res = client.chat.completions.create(
        model=GROQ_MODEL,
        temperature=0,
        max_tokens=350,
        messages=messages,
    )
    parsed = _extract_json((res.choices[0].message.content or "").strip())
    intent = parsed.get("intent")
    if intent not in INTENTS:
        intent = workflow or "general_chat"
    return {
        "intent": intent,
        "slots": parsed.get("slots") if isinstance(parsed.get("slots"), dict) else {},
        "location": parsed.get("location") if isinstance(parsed.get("location"), str) else None,
        "keywords": [str(k).lower() for k in (parsed.get("keywords") or []) if isinstance(k, str)],
        "cancel": bool(parsed.get("cancel")),
    }


def _grounded_discovery_reply(client: Groq, query: str, results: list[dict[str, Any]], kind: str) -> str:
    if not results:
        return f"I couldn't find any matching {kind} in BloomBiz right now. Try another category or city, or register one!"
    res = client.chat.completions.create(
        model=GROQ_MODEL,
        temperature=0.2,
        max_tokens=220,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are BLOOM AI. Summarize ONLY the verified records in RESULTS. "
                    "Never invent names, phones, emails, or addresses. Keep it concise (2-3 sentences)."
                ),
            },
            {"role": "user", "content": f"Query: {query}\nRESULTS: {json.dumps(results[:5], ensure_ascii=False)}"},
        ],
    )
    return (res.choices[0].message.content or "").strip()


async def handle_chat_turn(
    message: str,
    raw_session_id: str | None,
    access_token: str | None,
    user_name: str | None = None,
) -> dict[str, Any]:
    session_id, state = get_or_create_session(raw_session_id)
    norm = re.sub(r"[!?.,]+$", "", message.lower()).strip()

    # Fast-path simple greetings/thanks/help when no workflow is active
    if not state.get("workflow") and norm in FAST_PATH:
        intent, reply = FAST_PATH[norm]
        state["history"] = (state["history"] + [{"role": "user", "content": message}, {"role": "assistant", "content": reply}])[-6:]
        save_session(session_id, state)
        return {"response": reply, "businesses": [], "intent": intent, "session_id": session_id, "has_more": False}

    client = _groq()
    cats = await fetch_categories()
    cat_names = list(dict.fromkeys(c.get("name", "") for c in cats if c.get("name")))
    user = await get_authenticated_user(access_token)

    parsed = _classify_and_extract(client, message, state, cat_names)
    intent = parsed["intent"]

    # Handle explicit cancel during an active workflow
    if state.get("workflow") and (parsed["cancel"] or norm in {"cancel", "stop", "exit", "quit"}):
        state["workflow"] = None
        state["collected"] = {}
        state["awaiting_confirmation"] = False
        reply = "No problem—I've cancelled that registration. How else can I help?"
        state["history"] = (state["history"] + [{"role": "user", "content": message}, {"role": "assistant", "content": reply}])[-6:]
        save_session(session_id, state)
        return {"response": reply, "businesses": [], "intent": "general_chat", "session_id": session_id, "has_more": False}

    # Handle confirmation step for active registration/deactivation workflow
    if state.get("workflow") and state.get("awaiting_confirmation"):
        if norm in {"yes", "y", "confirm", "ok", "okay", "save", "proceed", "sure"}:
            if not user or not access_token:
                reply = "You must be logged in to save your profile. Please log in first, then reply 'confirm' again."
                save_session(session_id, state)
                return {"response": reply, "businesses": [], "intent": state["workflow"], "session_id": session_id, "has_more": False}

            wf = state["workflow"]
            if wf == "business_registration":
                res = await register_business(access_token, user, state["collected"])
            elif wf == "provider_registration":
                res = await register_service_provider(access_token, user, state["collected"])
            elif wf == "student_registration":
                res = await register_student(access_token, user, state["collected"])
            elif wf == "deactivate_profile":
                res = await deactivate_profile(access_token, user)
            else:
                res = {"ok": False, "error": "Unknown workflow."}

            if res.get("ok"):
                state["workflow"] = None
                state["collected"] = {}
                state["awaiting_confirmation"] = False
                reply = f"Done! Your {wf.replace('_', ' ')} has been verified and saved in BloomBiz."
            else:
                state["awaiting_confirmation"] = False
                reply = f"I could not complete that operation: {res.get('error', 'Unknown error')}."
            state["history"] = (state["history"] + [{"role": "user", "content": message}, {"role": "assistant", "content": reply}])[-6:]
            save_session(session_id, state)
            return {"response": reply, "businesses": [], "intent": wf, "session_id": session_id, "has_more": False}

        # User wants to correct a field before confirming
        if parsed["slots"]:
            for k, v in parsed["slots"].items():
                if v is not None and str(v).strip():
                    state["collected"][k] = str(v).strip()
            reply = format_summary(state["workflow"], state["collected"])
            save_session(session_id, state)
            return {"response": reply, "businesses": [], "intent": state["workflow"], "session_id": session_id, "has_more": False}

        reply = "Please reply 'confirm' to save, tell me which detail to change, or say 'cancel' to stop."
        save_session(session_id, state)
        return {"response": reply, "businesses": [], "intent": state["workflow"], "session_id": session_id, "has_more": False}

    # Protected workflows: registration, update, deactivate
    if intent in ("business_registration", "provider_registration", "student_registration", "update_profile", "deactivate_profile") or state.get("workflow"):
        if not user or not access_token:
            return {
                "response": "To register, update, or deactivate a profile, please log in to your BloomBiz account first (guests can still search businesses freely).",
                "businesses": [],
                "intent": intent,
                "session_id": session_id,
                "has_more": False,
            }

        if intent == "deactivate_profile" and not state.get("workflow"):
            prof = await get_profile(access_token, user)
            if not prof["business"] and not prof["student"]:
                return {"response": "You don't have an active profile to deactivate.", "businesses": [], "intent": intent, "session_id": session_id, "has_more": False}
            state["workflow"] = "deactivate_profile"
            state["awaiting_confirmation"] = True
            reply = "Are you sure you want to deactivate your BloomBiz profile? Reply 'confirm' to proceed or 'cancel' to keep it active."
            save_session(session_id, state)
            return {"response": reply, "businesses": [], "intent": intent, "session_id": session_id, "has_more": False}

        if intent == "update_profile" and not state.get("workflow"):
            if parsed["slots"]:
                res = await update_profile(access_token, user, parsed["slots"])
                reply = "Your profile has been updated!" if res.get("ok") else f"Update failed: {res.get('error')}"
            else:
                reply = "What would you like to update on your profile (e.g. phone, city, service area, or pricing)?"
            state["history"] = (state["history"] + [{"role": "user", "content": message}, {"role": "assistant", "content": reply}])[-6:]
            save_session(session_id, state)
            return {"response": reply, "businesses": [], "intent": intent, "session_id": session_id, "has_more": False}

        # Registration slot-filling
        wf = state.get("workflow") or intent
        state["workflow"] = wf
        collected = state.get("collected") or {}

        # Merge any extracted slots
        for k, v in parsed["slots"].items():
            if v is not None and str(v).strip():
                ok, err = validate_field(k, v)
                if not ok:
                    save_session(session_id, state)
                    return {"response": err or "Invalid value.", "businesses": [], "intent": wf, "session_id": session_id, "has_more": False}
                collected[k] = str(v).strip()

        # If we were waiting on a specific missing field and Groq didn't map it to a slot, assign the user's message directly
        missing = next_missing_field(wf, collected)
        if missing and not parsed["slots"] and len(state.get("history", [])) > 0:
            last_assistant = state["history"][-1].get("content", "")
            if missing[1] in last_assistant:
                ok, err = validate_field(missing[0], message)
                if not ok:
                    save_session(session_id, state)
                    return {"response": err or "Invalid value.", "businesses": [], "intent": wf, "session_id": session_id, "has_more": False}
                collected[missing[0]] = message.strip()

        state["collected"] = collected
        next_m = next_missing_field(wf, collected)
        if next_m:
            total = len(get_workflow_fields(wf))
            done_count = total - sum(1 for f, _ in get_workflow_fields(wf) if not collected.get(f))
            reply = f"({done_count}/{total}) {next_m[1]}"
        else:
            state["awaiting_confirmation"] = True
            reply = format_summary(wf, collected)

        state["history"] = (state["history"] + [{"role": "user", "content": message}, {"role": "assistant", "content": reply}])[-6:]
        save_session(session_id, state)
        return {"response": reply, "businesses": [], "intent": wf, "session_id": session_id, "has_more": False}

    # Discovery intents
    if intent in ("business_discovery", "service_discovery"):
        fn = search_service_providers if intent == "service_discovery" else search_businesses
        all_matches = await fn(
            category=parsed["slots"].get("category"),
            location=parsed["location"],
            keywords=parsed["keywords"],
            raw_query=message,
        )
        matches = all_matches[:5]
        reply = _grounded_discovery_reply(client, message, matches, "service providers" if intent == "service_discovery" else "businesses")
        state["history"] = (state["history"] + [{"role": "user", "content": message}, {"role": "assistant", "content": reply}])[-6:]
        save_session(session_id, state)
        return {
            "response": reply,
            "businesses": matches,
            "intent": intent,
            "session_id": session_id,
            "category": parsed["slots"].get("category"),
            "location": parsed["location"],
            "has_more": len(all_matches) > 5,
        }

    if intent == "student_discovery":
        stu_matches = await search_students(keywords=parsed["keywords"], location=parsed["location"])
        reply = _grounded_discovery_reply(client, message, stu_matches, "students")
        state["history"] = (state["history"] + [{"role": "user", "content": message}, {"role": "assistant", "content": reply}])[-6:]
        save_session(session_id, state)
        return {"response": reply, "businesses": [], "intent": intent, "session_id": session_id, "has_more": False}

    # General chat / help
    name_ctx = f"User name: {user_name}." if user_name else "User is a guest."
    gen = client.chat.completions.create(
        model=GROQ_MODEL,
        temperature=0.3,
        max_tokens=220,
        messages=[
            {
                "role": "system",
                "content": (
                    f"You are BLOOM AI for BloomBiz. {name_ctx} "
                    f"Available sectors/categories: {', '.join(cat_names[:20])}. "
                    "Answer concisely (2-3 sentences) and never fabricate listings."
                ),
            },
            {"role": "user", "content": message},
        ],
    )
    reply = (gen.choices[0].message.content or "").strip()
    state["history"] = (state["history"] + [{"role": "user", "content": message}, {"role": "assistant", "content": reply}])[-6:]
    save_session(session_id, state)
    return {"response": reply, "businesses": [], "intent": intent, "session_id": session_id, "has_more": False}
