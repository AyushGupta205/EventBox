"""Tests for ticket booking, seat updates, price locking, and cancellation rules."""

from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.main import create_app
from app.models.event import Event
from app.models.user import User
from app.services.security import BcryptPasswordHasher


def future_iso(days: int = 10) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()


def past_iso(days: int = 1) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()


def create_upcoming_event(
    client: TestClient,
    admin_headers: dict,
    *,
    code: str = "BOOK-001",
    price: float = 50.0,
    seats: int = 10,
    days_ahead: int = 7,
) -> dict:
    res = client.post(
        "/api/events",
        json={
            "eventCode": code,
            "name": "Live Concert",
            "venue": "City Arena",
            "category": "concert",
            "dateTime": future_iso(days_ahead),
            "ticketPrice": price,
            "seatsAvailable": seats,
        },
        headers=admin_headers,
    )
    assert res.status_code == 201
    return res.json()


def test_booking_endpoints_require_authentication(client: TestClient):
    assert client.post("/api/events/1/book", json={"tickets": 1}).status_code == 401
    assert client.get("/api/bookings/me").status_code == 401
    assert client.post("/api/bookings/1/cancel").status_code == 401


def test_successful_booking_decreases_seats_and_records_total_price_at_booking_time(
    client: TestClient, admin_headers: dict, user_headers: dict
):
    event = create_upcoming_event(client, admin_headers, price=42.5, seats=10)

    book_res = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 3},
        headers=user_headers,
    )
    assert book_res.status_code == 201
    booking = book_res.json()
    assert booking["eventId"] == event["id"]
    assert booking["tickets"] == 3
    assert booking["totalPrice"] == 127.5
    assert booking["status"] == "confirmed"
    assert "bookedAt" in booking
    assert booking["event"]["eventCode"] == "BOOK-001"

    # Seats available decreased by 3
    events_after = client.get("/api/events", headers=user_headers).json()
    assert events_after[0]["seatsAvailable"] == 7

    # Price change by admin later does NOT retroactively alter existing booking's totalPrice
    client.put(
        f"/api/events/{event['id']}",
        json={
            "eventCode": "BOOK-001",
            "name": "Live Concert",
            "venue": "City Arena",
            "category": "concert",
            "dateTime": future_iso(7),
            "ticketPrice": 100.0,
            "seatsAvailable": 7,
        },
        headers=admin_headers,
    )
    my_bookings = client.get("/api/bookings/me", headers=user_headers).json()
    assert len(my_bookings) == 1
    assert my_bookings[0]["totalPrice"] == 127.5


def test_booking_rejects_invalid_ticket_counts_without_changing_seats(
    client: TestClient, admin_headers: dict, user_headers: dict
):
    event = create_upcoming_event(client, admin_headers, seats=5)

    for bad_payload in [
        {"tickets": 0},
        {"tickets": -2},
        {"tickets": 1.5},
        {"tickets": "two"},
        {"tickets": 6},  # exceeds seatsAvailable (5)
    ]:
        res = client.post(
            f"/api/events/{event['id']}/book",
            json=bad_payload,
            headers=user_headers,
        )
        assert res.status_code in (400, 422)

    # Verify seatsAvailable is completely unchanged
    events = client.get("/api/events", headers=user_headers).json()
    assert events[0]["seatsAvailable"] == 5


def test_cannot_book_past_event(
    client: TestClient, admin_headers: dict, user_headers: dict
):
    past_res = client.post(
        "/api/events",
        json={
            "eventCode": "OLD-001",
            "name": "Yesterday Gala",
            "venue": "Old Hall",
            "category": "theatre",
            "dateTime": past_iso(1),
            "ticketPrice": 30.0,
            "seatsAvailable": 20,
        },
        headers=admin_headers,
    )
    past_event = past_res.json()

    book_res = client.post(
        f"/api/events/{past_event['id']}/book",
        json={"tickets": 1},
        headers=user_headers,
    )
    assert book_res.status_code == 400
    assert "past" in book_res.json()["detail"].lower() or "started" in book_res.json()["detail"].lower()


def test_my_bookings_only_returns_logged_in_users_bookings(
    client: TestClient, admin_headers: dict, user_headers: dict, db_session: Session
):
    event = create_upcoming_event(client, admin_headers, seats=20)

    # Second user registers
    second = client.post(
        "/api/auth/register",
        json={
            "name": "Second User",
            "email": "second@example.com",
            "password": "Password123!",
        },
    )
    second_headers = {"Authorization": f"Bearer {second.json()['accessToken']}"}

    client.post(f"/api/events/{event['id']}/book", json={"tickets": 2}, headers=user_headers)
    client.post(f"/api/events/{event['id']}/book", json={"tickets": 4}, headers=second_headers)

    user1_bookings = client.get("/api/bookings/me", headers=user_headers).json()
    user2_bookings = client.get("/api/bookings/me", headers=second_headers).json()

    assert len(user1_bookings) == 1
    assert user1_bookings[0]["tickets"] == 2
    assert len(user2_bookings) == 1
    assert user2_bookings[0]["tickets"] == 4


def test_cancel_booking_marks_cancelled_returns_seats_and_forbids_double_cancel(
    client: TestClient, admin_headers: dict, user_headers: dict
):
    event = create_upcoming_event(client, admin_headers, seats=10)
    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 4},
        headers=user_headers,
    ).json()

    # Seats should be 6
    assert client.get("/api/events", headers=user_headers).json()[0]["seatsAvailable"] == 6

    cancel_res = client.post(
        f"/api/bookings/{booking['id']}/cancel", headers=user_headers
    )
    assert cancel_res.status_code == 200
    assert cancel_res.json()["status"] == "cancelled"

    # Seats returned -> 10
    assert client.get("/api/events", headers=user_headers).json()[0]["seatsAvailable"] == 10

    # Double cancellation rejected, seats remain 10
    second_cancel = client.post(
        f"/api/bookings/{booking['id']}/cancel", headers=user_headers
    )
    assert second_cancel.status_code in (400, 409)
    assert client.get("/api/events", headers=user_headers).json()[0]["seatsAvailable"] == 10


def test_only_booking_owner_can_cancel_even_not_other_users_or_admin(
    client: TestClient, admin_headers: dict, user_headers: dict
):
    event = create_upcoming_event(client, admin_headers, seats=10)
    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 2},
        headers=user_headers,
    ).json()

    other_reg = client.post(
        "/api/auth/register",
        json={
            "name": "Intruder",
            "email": "intruder@example.com",
            "password": "Password123!",
        },
    )
    other_headers = {"Authorization": f"Bearer {other_reg.json()['accessToken']}"}

    assert (
        client.post(f"/api/bookings/{booking['id']}/cancel", headers=other_headers).status_code
        == 403
    )
    assert (
        client.post(f"/api/bookings/{booking['id']}/cancel", headers=admin_headers).status_code
        == 403
    )


def test_cannot_cancel_booking_after_event_has_started(
    client: TestClient, admin_headers: dict, user_headers: dict, db_session: Session
):
    event = create_upcoming_event(client, admin_headers, seats=10, days_ahead=3)
    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 2},
        headers=user_headers,
    ).json()

    # Simulate time advancing so the event has started
    db_event = db_session.get(Event, event["id"])
    db_event.date_time = datetime.now(timezone.utc) - timedelta(hours=1)
    db_session.commit()

    cancel_res = client.post(
        f"/api/bookings/{booking['id']}/cancel", headers=user_headers
    )
    assert cancel_res.status_code == 400
    assert "started" in cancel_res.json()["detail"].lower() or "past" in cancel_res.json()["detail"].lower()

    # Booking remains confirmed and seats remain 8
    my_bookings = client.get("/api/bookings/me", headers=user_headers).json()
    assert my_bookings[0]["status"] == "confirmed"
    db_session.refresh(db_event)
    assert db_event.seats_available == 8


def test_concurrent_bookings_prevent_overselling_and_negative_seats(
    client: TestClient, admin_headers: dict, user_headers: dict, test_settings, session_factory
):
    event = create_upcoming_event(client, admin_headers, code="CONC-RACE", seats=5)
    token = user_headers["Authorization"].split(" ", 1)[1]

    def attempt_book() -> tuple[int, dict]:
        app = create_app(settings=test_settings, session_factory=session_factory)
        with TestClient(app) as thread_client:
            res = thread_client.post(
                f"/api/events/{event['id']}/book",
                json={"tickets": 2},
                headers={"Authorization": f"Bearer {token}"},
            )
            return res.status_code, res.json()

    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(lambda _: attempt_book(), range(8)))

    statuses = [status for status, _ in results]
    assert all(code in (201, 400) for code in statuses), f"Unexpected statuses: {results}"
    succeeded = [body for code, body in results if code == 201]
    assert len(succeeded) == 2

    events = client.get("/api/events", headers=user_headers).json()
    assert events[0]["seatsAvailable"] == 1
    assert events[0]["seatsAvailable"] >= 0
