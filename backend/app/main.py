from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from pydantic import BaseModel

from .data import get_transactions_from_json, get_transactions_updated_at_iso
from .models import Transaction


app = FastAPI(title="WealthMax API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/transactions", response_model=list[Transaction])
def list_transactions() -> list[Transaction]:
    return get_transactions_from_json()


class SyncResponse(BaseModel):
    updated_at: str
    transactions: list[Transaction]


@app.post("/api/sync", response_model=SyncResponse)
def sync() -> SyncResponse:
    # Later: fetch from MAX and persist.
    # For now: reload JSON from disk and report "last updated" for the UI.
    return SyncResponse(updated_at=get_transactions_updated_at_iso(), transactions=get_transactions_from_json())

