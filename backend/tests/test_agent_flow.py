"""End-to-end conversation tests with the LLM and Supabase calls replaced by fakes."""
import asyncio

import pytest

import agent

GOOD = {
    "business_name": "Iron Works Gym",
    "category": "Gyms and fitness centres",
    "city": "Rajahmundry",
    "service_area": "Town",
    "phone": "9876543210",
    "email": "owner@ironworks.in",
    "services": "weights",
}


class FakeClient:
    """Mimics groq.Groq().chat.completions.create for general-chat fallbacks."""

    class _Msg:
        content = "stub reply"

    class _Choice:
        message = None

    class _Res:
        choices = []

    def __init__(self):
        choice = self._Choice()
        choice.message = self._Msg()
        res = self._Res()
        res.choices = [choice]
        self.chat = type("C", (), {"completions": type("X", (), {"create": staticmethod(lambda **kw: res)})()})()


@pytest.fixture
def world(monkeypatch):
    w = {"parsed": {}, "saved": [], "users": {"tok-a": {"id": "user-a"}, "tok-b": {"id": "user-b"}}}

    def fake_classify(client, message, state, cats):
        base = {"intent": "general_chat", "slots": {}, "location": None, "keywords": [], "cancel": False}
        base.update(w["parsed"])
        return base

    async def fake_user(token):
        return w["users"].get(token)

    async def fake_cats():
        return [{"name": "Restaurants"}]

    async def fake_register(token, user, data):
        w["saved"].append((user["id"], dict(data)))
        return {"ok": True}

    monkeypatch.setattr(agent, "_groq", lambda: FakeClient())
    monkeypatch.setattr(agent, "_classify_and_extract", fake_classify)
    monkeypatch.setattr(agent, "get_authenticated_user", fake_user)
    monkeypatch.setattr(agent, "fetch_categories", fake_cats)
    monkeypatch.setattr(agent, "register_business", fake_register)
    return w


def turn(message, sid=None, token=None):
    return asyncio.run(agent.handle_chat_turn(message, sid, token))


def start_full_registration(world, token="tok-a"):
    world["parsed"] = {"intent": "business_registration", "slots": GOOD}
    return turn("register my gym", None, token)


def test_greeting_fast_path_needs_no_llm(world):
    assert "Welcome to BloomBiz" in turn("hi")["response"]


def test_guest_cannot_register(world):
    world["parsed"] = {"intent": "business_registration"}
    assert "log in" in turn("register my business")["response"].lower()


def test_full_registration_requires_exact_confirm(world):
    out = start_full_registration(world)
    assert "reply 'confirm'" in out["response"].lower()
    sid = out["session_id"]

    world["parsed"] = {"intent": "general_chat", "slots": {}}
    out = turn("yes but change the phone", sid, "tok-a")
    assert world["saved"] == []
    assert "confirm" in out["response"].lower()

    out = turn("confirm", sid, "tok-a")
    assert world["saved"][0][0] == "user-a"
    assert "Done" in out["response"]


def test_llm_cannot_inject_unknown_fields(world):
    world["parsed"] = {"intent": "business_registration", "slots": {**GOOD, "owner_id": "user-b", "is_admin": True}}
    sid = turn("register", None, "tok-a")["session_id"]
    world["parsed"] = {"intent": "general_chat", "slots": {}}
    turn("confirm", sid, "tok-a")
    saved = world["saved"][0][1]
    assert "owner_id" not in saved and "is_admin" not in saved


def test_correction_during_confirmation_is_validated(world):
    sid = start_full_registration(world)["session_id"]
    world["parsed"] = {"intent": "business_registration", "slots": {"email": "not-an-email"}}
    out = turn("change email to not-an-email", sid, "tok-a")
    assert "valid email" in out["response"].lower()
    world["parsed"] = {"intent": "general_chat", "slots": {}}
    turn("confirm", sid, "tok-a")
    assert world["saved"][0][1]["email"] == "owner@ironworks.in"


def test_other_users_cannot_hijack_a_session(world):
    sid = start_full_registration(world, "tok-a")["session_id"]
    world["parsed"] = {"intent": "general_chat", "slots": {}}
    out = turn("confirm", sid, "tok-b")
    assert out["session_id"] != sid
    assert world["saved"] == []


def test_guest_cannot_resume_an_owned_session(world):
    sid = start_full_registration(world, "tok-a")["session_id"]
    world["parsed"] = {"intent": "general_chat", "slots": {}}
    out = turn("confirm", sid, None)
    assert out["session_id"] != sid and world["saved"] == []


def test_cancel_clears_workflow(world):
    sid = start_full_registration(world)["session_id"]
    out = turn("cancel", sid, "tok-a")
    assert "cancelled" in out["response"]
    world["parsed"] = {"intent": "general_chat", "slots": {}}
    turn("confirm", sid, "tok-a")
    assert world["saved"] == []
