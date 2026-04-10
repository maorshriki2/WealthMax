from __future__ import annotations

from datetime import date

from pydantic import BaseModel, Field


class Transaction(BaseModel):
    date: date
    business_name: str = Field(min_length=1)
    amount: float

