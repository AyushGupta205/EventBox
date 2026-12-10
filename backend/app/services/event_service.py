"""Event business logic."""

from datetime import datetime, timezone

from app.exceptions import ConflictError, NotFoundError, ValidationError
from app.models.event import Event
from app.repositories.event_repository import EventRepository, EventSearchCriteria
from app.schemas.event import EventCreate, EventUpdate


class EventService:
    """Manages event creation, listing, searching, updating, deletion, and seat additions."""

    def __init__(self, event_repo: EventRepository) -> None:
        self._event_repo = event_repo

    def create_event(self, payload: EventCreate) -> Event:
        existing = self._event_repo.get_by_code(payload.event_code)
        if existing is not None:
            raise ConflictError(f"Event code '{payload.event_code}' already exists")

        return self._event_repo.create(
            event_code=payload.event_code,
            name=payload.name,
            venue=payload.venue,
            category=payload.category,
            date_time=payload.date_time,
            ticket_price=payload.ticket_price,
            seats_available=payload.seats_available,
        )

    def list_upcoming_events(self) -> list[Event]:
        return self._event_repo.list_upcoming(datetime.now(timezone.utc))

    def search_events(self, criteria: EventSearchCriteria) -> list[Event]:
        if (
            criteria.start_date is not None
            and criteria.end_date is not None
            and criteria.start_date > criteria.end_date
        ):
            raise ValidationError("startDate must be before or equal to endDate")
        if (
            criteria.min_price is not None
            and criteria.max_price is not None
            and criteria.min_price > criteria.max_price
        ):
            raise ValidationError("minPrice must be less than or equal to maxPrice")

        return self._event_repo.search(criteria, datetime.now(timezone.utc))

    def update_event(self, event_id: int, payload: EventUpdate) -> Event:
        event = self._event_repo.get_by_id(event_id)
        if event is None:
            raise NotFoundError(f"Event {event_id} not found")

        existing_with_code = self._event_repo.get_by_code(payload.event_code)
        if existing_with_code is not None and existing_with_code.id != event_id:
            raise ConflictError(f"Event code '{payload.event_code}' already exists")

        return self._event_repo.update_event(
            event,
            event_code=payload.event_code,
            name=payload.name,
            venue=payload.venue,
            category=payload.category,
            date_time=payload.date_time,
            ticket_price=payload.ticket_price,
            seats_available=payload.seats_available,
        )

    def delete_event(self, event_id: int) -> None:
        event = self._event_repo.get_by_id(event_id)
        if event is None:
            raise NotFoundError(f"Event {event_id} not found")
        self._event_repo.delete(event)

    def add_seats(self, event_id: int, seats: int) -> Event:
        if isinstance(seats, bool) or not isinstance(seats, int) or seats < 1:
            raise ValidationError("Seats to add must be a whole number of at least 1")
        updated = self._event_repo.add_seats(event_id, seats)
        if updated is None:
            raise NotFoundError(f"Event {event_id} not found")
        return updated
