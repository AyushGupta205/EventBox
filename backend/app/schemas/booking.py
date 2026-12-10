"""Pydantic schemas for ticket bookings and cancellations."""

from datetime import datetime
from pydantic import Field, StrictInt

from app.schemas.auth import CamelModel


class BookTicketsRequest(CamelModel):
    tickets: StrictInt = Field(..., ge=1)


class BookingEventSummary(CamelModel):
    id: int
    event_code: str
    name: str
    venue: str
    category: str
    date_time: datetime
    ticket_price: float


class BookingResponse(CamelModel):
    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: float
    booked_at: datetime
    status: str
    event: BookingEventSummary
