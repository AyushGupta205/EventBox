"""Repository for atomic booking creation, listing, and cancellation."""

from datetime import datetime, timezone
from sqlalchemy import select, update
from sqlalchemy.orm import Session, joinedload

from app.models.booking import Booking
from app.models.event import Event


class BookingRepository:
    """Encapsulates transactional database operations for Booking entities."""

    def __init__(self, db: Session) -> None:
        self._db = db

    def get_by_id_with_event(self, booking_id: int) -> Booking | None:
        stmt = (
            select(Booking)
            .options(joinedload(Booking.event))
            .where(Booking.id == booking_id)
        )
        return self._db.scalar(stmt)

    def list_by_user(self, user_id: int) -> list[Booking]:
        stmt = (
            select(Booking)
            .options(joinedload(Booking.event))
            .where(Booking.user_id == user_id)
            .order_by(Booking.booked_at.desc(), Booking.id.desc())
        )
        return list(self._db.scalars(stmt).all())

    def create_booking_atomic(
        self,
        *,
        user_id: int,
        event_id: int,
        tickets: int,
        total_price: float,
    ) -> Booking | None:
        """Atomically reserve seats and insert the booking record in a single transaction."""
        # Close any prior read-only transaction so the conditional UPDATE starts cleanly.
        self._db.rollback()
        seat_stmt = (
            update(Event)
            .where(Event.id == event_id, Event.seats_available >= tickets)
            .values(seats_available=Event.seats_available - tickets)
        )
        result = self._db.execute(seat_stmt)
        if result.rowcount == 0:
            self._db.rollback()
            return None

        booking = Booking(
            user_id=user_id,
            event_id=event_id,
            tickets=tickets,
            total_price=total_price,
            booked_at=datetime.now(timezone.utc),
            status="confirmed",
        )
        self._db.add(booking)
        self._db.commit()
        return self.get_by_id_with_event(booking.id)

    def cancel_booking_atomic(self, booking: Booking) -> Booking | None:
        """Atomically mark a confirmed booking cancelled and return its tickets to the event."""
        booking_id = booking.id
        event_id = booking.event_id
        tickets = booking.tickets
        self._db.rollback()
        cancel_stmt = (
            update(Booking)
            .where(Booking.id == booking_id, Booking.status == "confirmed")
            .values(status="cancelled")
        )
        cancel_result = self._db.execute(cancel_stmt)
        if cancel_result.rowcount == 0:
            self._db.rollback()
            return None

        restore_stmt = (
            update(Event)
            .where(Event.id == event_id)
            .values(seats_available=Event.seats_available + tickets)
        )
        self._db.execute(restore_stmt)
        self._db.commit()
        self._db.expire_all()
        return self.get_by_id_with_event(booking_id)
