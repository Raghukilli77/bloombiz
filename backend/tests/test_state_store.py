import uuid

import state_store as ss


def test_creates_and_persists_state():
    sid, state = ss.get_or_create_session(None)
    state["workflow"] = "business_registration"
    ss.save_session(sid, state)
    sid2, state2 = ss.get_or_create_session(sid)
    assert sid2 == sid and state2["workflow"] == "business_registration"


def test_invalid_session_id_gets_new_uuid():
    sid, _ = ss.get_or_create_session("not-a-uuid")
    uuid.UUID(sid)


def test_default_state_has_no_owner():
    _, state = ss.get_or_create_session(None)
    assert state["owner"] is None


def test_purge_removes_only_old_rows():
    sid_old, st = ss.get_or_create_session(None)
    sid_new, _ = ss.get_or_create_session(None)
    with ss._get_conn() as conn:
        conn.execute("UPDATE agent_sessions SET updated_at = datetime('now','-40 days') WHERE session_id=?", (sid_old,))
        conn.commit()
    assert ss.purge_old_sessions(30) == 1
    assert ss.get_or_create_session(sid_new)[0] == sid_new
