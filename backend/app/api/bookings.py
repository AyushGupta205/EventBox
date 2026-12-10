"""Booking and cancellation API routes."""

from fastapi import APIRouter, Depends, status

from app.api.deps import get_booking_service, get_current_user
from app.models.user import User
from app.schemas.booking import BookTicketsRequest, BookingResponse
from app.services.booking_service import BookingService

router = APIRouter(tags=["Bookings"])


@router.post(
    "/api/events/{event_id}/book",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
)
def book_event_tickets(
    event_id: int,
    payload: BookTicketsRequest,
    current_user: User = Depends(get_current_user),
    booking_service: BookingService = Depends(get_booking_service),
) -> BookingResponse:
    """Book one or more tickets for an upcoming event."""
    booking = booking_service.book_tickets(
        user_id=current_user.id,
        event_id=event_id,
        tickets=payload.tickets,
    )
    return BookingResponse.model_validate(booking)


@router.get("/api/bookings/me", response_model=list[BookingResponse])
def list_my_bookings(
    current_user: User = Depends(get_current_user),
    booking_service: BookingService = Depends(get_booking_service),
) -> list[BookingResponse]:
    """View all bookings belonging to the currently logged-in user."""
    bookings = booking_service.list_user_bookings(current_user.id)
    return [BookingResponse.model_validate(item) for item in bookings]


@router.post("/api/bookings/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    booking_id: int,
    current_user: User = Depends(get_current_user),
    booking_service: BookingService = Depends(get_booking_service),
) -> BookingResponse:
    """Cancel an existing confirmed booking before the event starts."""
    booking = booking_service.cancel_booking(
        user_id=current_user.id,
        booking_id=booking_id,
    )
    return BookingResponse.model_validate(booking)
