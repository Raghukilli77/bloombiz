import sys
import types
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

# Allow the pure-logic tests to run even where optional network deps are not installed.
for name, attrs in {"groq": {"Groq": object}, "httpx": {"AsyncClient": object}}.items():
    try:
        __import__(name)
    except ImportError:
        mod = types.ModuleType(name)
        for k, v in attrs.items():
            setattr(mod, k, v)
        sys.modules[name] = mod


@pytest.fixture(autouse=True)
def isolated_db(tmp_path, monkeypatch):
    import state_store

    monkeypatch.setattr(state_store, "DB_PATH", tmp_path / "state.db")
