"""Pydantic schemas for event management and search."""

from datetime import datetime, timezone
from pydantic import Field, StrictInt, field_validator

from app.schemas.auth import CamelModel


def _normalize_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


class EventBase(CamelModel):
    event_code: str = Field(..., min_length=1, max_length=64)
    name: str = Field(..., min_length=1, max_length=200)
    venue: str = Field(..., min_length=1, max_length=200)
    category: str = Field(..., min_length=1, max_length=64)
    date_time: datetime
    ticket_price: float = Field(..., ge=0)
    seats_available: StrictInt = Field(..., ge=0)

    @field_validator("event_code", "name", "venue", "category")
    @classmethod
    def strip_non_empty(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be empty or whitespace")
        return cleaned

    @field_validator("category")
    @classmethod
    def normalize_category(cls, value: str) -> str:
        return value.strip().lower()

    @field_validator("date_time")
    @classmethod
    def ensure_utc_datetime(cls, value: datetime) -> datetime:
        return _normalize_utc(value)

    @field_validator("ticket_price")
    @classmethod
    def round_price(cls, value: float) -> float:
        return round(float(value), 2)


class EventCreate(EventBase):
    pass


class EventUpdate(EventBase):
    pass


class AddSeatsRequest(CamelModel):
    seats: StrictInt = Field(..., ge=1)


class EventResponse(CamelModel):
    id: int
    event_code: str
    name: str
    venue: str
    category: str
    date_time: datetime
    ticket_price: float
    seats_available: int
    created_at: datetime
    updated_at: datetime
