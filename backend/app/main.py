from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .data import get_transactions_from_json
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

