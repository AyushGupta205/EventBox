"""Booking and cancellation business logic."""

from datetime import datetime, timezone

from app.exceptions import ConflictError, ForbiddenError, NotFoundError, ValidationError
from app.models.booking import Booking
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository


class BookingService:
    """Enforces ticket booking and cancellation business rules."""

    def __init__(
        self,
        booking_repo: BookingRepository,
        event_repo: EventRepository,
    ) -> None:
        self._booking_repo = booking_repo
        self._event_repo = event_repo

    def book_tickets(self, *, user_id: int, event_id: int, tickets: int) -> Booking:
        if isinstance(tickets, bool) or not isinstance(tickets, int) or tickets < 1:
            raise ValidationError("Ticket count must be a whole number of at least 1")

        event = self._event_repo.get_by_id(event_id)
        if event is None:
            raise NotFoundError(f"Event {event_id} not found")

        now = datetime.now(timezone.utc)
        if event.date_time <= now:
            raise ValidationError("Cannot book tickets for an event that has already started or passed")

        if tickets > event.seats_available:
            raise ValidationError(
                f"Requested {tickets} ticket(s), but only {event.seats_available} seat(s) available"
            )

        total_price = round(float(event.ticket_price) * tickets, 2)
        booking = self._booking_repo.create_booking_atomic(
            user_id=user_id,
            event_id=event_id,
            tickets=tickets,
            total_price=total_price,
        )
        if booking is None:
            raise ValidationError("Insufficient seats available to complete booking")

        return booking

    def list_user_bookings(self, user_id: int) -> list[Booking]:
        return self._booking_repo.list_by_user(user_id)

    def cancel_booking(self, *, user_id: int, booking_id: int) -> Booking:
        booking = self._booking_repo.get_by_id_with_event(booking_id)
        if booking is None:
            raise NotFoundError(f"Booking {booking_id} not found")

        if booking.user_id != user_id:
            raise ForbiddenError("Only the user who made this booking can cancel it")

        if booking.status == "cancelled":
            raise ConflictError("Booking has already been cancelled")

        now = datetime.now(timezone.utc)
        if booking.event.date_time <= now:
            raise ValidationError("Cannot cancel a booking after the event has started")

        cancelled = self._booking_repo.cancel_booking_atomic(booking)
        if cancelled is None:
            raise ConflictError("Booking has already been cancelled")

        return cancelled
