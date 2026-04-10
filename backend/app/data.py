from __future__ import annotations

import json
from datetime import datetime
from pathlib import Path
from typing import Any

from .models import Transaction


def _transactions_path() -> Path:
    # backend/transactions.json (repo-local, easy to edit)
    return Path(__file__).resolve().parents[1] / "transactions.json"

def get_transactions_updated_at_iso() -> str:
    p = _transactions_path()
    # File mtime is good enough for "last updated" while we're JSON-backed.
    mtime = p.stat().st_mtime
    return datetime.fromtimestamp(mtime).astimezone().isoformat(timespec="seconds")

def get_transactions_from_json() -> list[Transaction]:
    p = _transactions_path()
    raw: Any = json.loads(p.read_text(encoding="utf-8"))
    if not isinstance(raw, list):
        raise ValueError("transactions.json must be a JSON array")

    tx = [Transaction.model_validate(item) for item in raw]
    tx.sort(key=lambda t: t.date, reverse=True)
    return tx

