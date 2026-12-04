import json
import sqlite3
import uuid
from pathlib import Path
from typing import Any

DB_PATH = Path(__file__).with_name("bloom_agent_state.db")


def _get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS agent_sessions (
            session_id TEXT PRIMARY KEY,
            state_json TEXT NOT NULL,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    conn.commit()
    return conn


def _default_state() -> dict[str, Any]:
    return {
        "history": [],
        "workflow": None,
        "collected": {},
        "awaiting_confirmation": False,
        "last_search": None,
    }


def get_or_create_session(raw_session_id: str | None) -> tuple[str, dict[str, Any]]:
    if raw_session_id:
        try:
            session_id = str(uuid.UUID(raw_session_id.strip()))
        except ValueError:
            session_id = str(uuid.uuid4())
    else:
        session_id = str(uuid.uuid4())

    with _get_conn() as conn:
        row = conn.execute(
            "SELECT state_json FROM agent_sessions WHERE session_id = ?",
            (session_id,),
        ).fetchone()
        if row:
            try:
                state = json.loads(row[0])
            except json.JSONDecodeError:
                state = _default_state()
        else:
            state = _default_state()
            conn.execute(
                "INSERT INTO agent_sessions (session_id, state_json) VALUES (?, ?)",
                (session_id, json.dumps(state)),
            )
            conn.commit()

    return session_id, state


def save_session(session_id: str, state: dict[str, Any]) -> None:
    with _get_conn() as conn:
        conn.execute(
            """
            INSERT INTO agent_sessions (session_id, state_json, updated_at)
            VALUES (?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(session_id) DO UPDATE SET
                state_json = excluded.state_json,
                updated_at = CURRENT_TIMESTAMP
            """,
            (session_id, json.dumps(state)),
        )
        conn.commit()
