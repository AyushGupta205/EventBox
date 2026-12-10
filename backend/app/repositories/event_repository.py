"""Repository for Event persistence and search queries."""

from dataclasses import dataclass
from datetime import datetime
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.models.event import Event


@dataclass(frozen=True)
class EventSearchCriteria:
    """Structured search filters for querying events."""

    name: str | None = None
    venue: str | None = None
    category: str | None = None
    start_date: datetime | None = None
    end_date: datetime | None = None
    min_price: float | None = None
    max_price: float | None = None
    upcoming_only: bool = True


class EventRepository:
    """Encapsulates database access for Event entities."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def get_by_id(self, event_id: int) -> Event | None:
        return self._db.get(Event, event_id)

    def get_by_code(self, event_code: str) -> Event | None:
        normalized = event_code.strip().lower()
        stmt = select(Event).where(func.lower(Event.event_code) == normalized)
        return self._db.scalar(stmt)

    def list_upcoming(self, now: datetime) -> list[Event]:
        stmt = (
            select(Event)
            .where(Event.date_time > now)
            .order_by(Event.date_time.asc(), Event.id.asc())
        )
        return list(self._db.scalars(stmt).all())

    def search(self, criteria: EventSearchCriteria, now: datetime) -> list[Event]:
        stmt = select(Event)

        if criteria.upcoming_only:
            stmt = stmt.where(Event.date_time > now)
        if criteria.name:
            stmt = stmt.where(Event.name.ilike(f"%{criteria.name.strip()}%"))
        if criteria.venue:
            stmt = stmt.where(Event.venue.ilike(f"%{criteria.venue.strip()}%"))
        if criteria.category:
            stmt = stmt.where(func.lower(Event.category) == criteria.category.strip().lower())
        if criteria.start_date is not None:
            stmt = stmt.where(Event.date_time >= criteria.start_date)
        if criteria.end_date is not None:
            stmt = stmt.where(Event.date_time <= criteria.end_date)
        if criteria.min_price is not None:
            stmt = stmt.where(Event.ticket_price >= criteria.min_price)
        if criteria.max_price is not None:
            stmt = stmt.where(Event.ticket_price <= criteria.max_price)

        stmt = stmt.order_by(Event.date_time.asc(), Event.id.asc())
        return list(self._db.scalars(stmt).all())

    def create(
        self,
        *,
        event_code: str,
        name: str,
        venue: str,
        category: str,
        date_time: datetime,
        ticket_price: float,
        seats_available: int,
    ) -> Event:
        event = Event(
            event_code=event_code.strip(),
            name=name.strip(),
            venue=venue.strip(),
            category=category.strip().lower(),
            date_time=date_time,
            ticket_price=ticket_price,
            seats_available=seats_available,
        )
        self._db.add(event)
        self._db.commit()
        self._db.refresh(event)
        return event

    def update_event(
        self,
        event: Event,
        *,
        event_code: str,
        name: str,
        venue: str,
        category: str,
        date_time: datetime,
        ticket_price: float,
        seats_available: int,
    ) -> Event:
        event.event_code = event_code.strip()
        event.name = name.strip()
        event.venue = venue.strip()
        event.category = category.strip().lower()
        event.date_time = date_time
        event.ticket_price = ticket_price
        event.seats_available = seats_available
        self._db.commit()
        self._db.refresh(event)
        return event

    def delete(self, event: Event) -> None:
        self._db.delete(event)
        self._db.commit()

    def add_seats(self, event_id: int, seats: int) -> Event | None:
        stmt = (
            update(Event)
            .where(Event.id == event_id)
            .values(seats_available=Event.seats_available + seats)
        )
        result = self._db.execute(stmt)
        self._db.commit()
        if result.rowcount == 0:
            return None
        return self.get_by_id(event_id)
