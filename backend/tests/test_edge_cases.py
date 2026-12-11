"""Tests for edge cases, boundary conditions, cascading deletes, and demo seeding."""

from datetime import datetime, timedelta, timezone
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User
from app.seed import seed_initial_data


def future_iso(days: int = 10) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()


def test_search_rejects_inverted_price_or_date_ranges(
    client: TestClient, user_headers: dict
):
    bad_price = client.get(
        "/api/events/search?minPrice=200&maxPrice=50", headers=user_headers
    )
    assert bad_price.status_code == 400

    start = future_iso(20)
    end = future_iso(5)
    bad_date = client.get(
        "/api/events/search",
        params={"startDate": start, "endDate": end},
        headers=user_headers,
    )
    assert bad_date.status_code == 400


def test_sell_out_then_add_seats_restores_bookability(
    client: TestClient, admin_headers: dict, user_headers: dict
):
    event = client.post(
        "/api/events",
        json={
            "eventCode": "SOLDOUT-1",
            "name": "Intimate Acoustic Night",
            "venue": "Velvet Lounge",
            "category": "concert",
            "dateTime": future_iso(12),
            "ticketPrice": 60.0,
            "seatsAvailable": 3,
        },
        headers=admin_headers,
    ).json()

    # Book all remaining seats
    b1 = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 3},
        headers=user_headers,
    )
    assert b1.status_code == 201

    # Next booking fails because 0 seats left
    b2 = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 1},
        headers=user_headers,
    )
    assert b2.status_code == 400

    # Admin adds 5 seats
    add_res = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": 5},
        headers=admin_headers,
    )
    assert add_res.status_code == 200
    assert add_res.json()["seatsAvailable"] == 5

    # Now booking succeeds again
    b3 = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 2},
        headers=user_headers,
    )
    assert b3.status_code == 201
    assert client.get("/api/events", headers=user_headers).json()[0]["seatsAvailable"] == 3


def test_booking_and_cancel_nonexistent_ids_return_404(
    client: TestClient, user_headers: dict
):
    assert (
        client.post("/api/events/99999/book", json={"tickets": 1}, headers=user_headers).status_code
        == 404
    )
    assert (
        client.post("/api/bookings/99999/cancel", headers=user_headers).status_code
        == 404
    )


def test_deleting_event_cascades_to_its_bookings(
    client: TestClient, admin_headers: dict, user_headers: dict
):
    event = client.post(
        "/api/events",
        json={
            "eventCode": "CASC-1",
            "name": "Temporary Show",
            "venue": "Pop-up Dome",
            "category": "theatre",
            "dateTime": future_iso(8),
            "ticketPrice": 25.0,
            "seatsAvailable": 10,
        },
        headers=admin_headers,
    ).json()

    book_res = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 2},
        headers=user_headers,
    )
    assert book_res.status_code == 201

    del_res = client.delete(f"/api/events/{event['id']}", headers=admin_headers)
    assert del_res.status_code == 204

    my_bookings = client.get("/api/bookings/me", headers=user_headers).json()
    assert my_bookings == []


def test_seed_initial_data_is_idempotent(db_session: Session):
    seed_initial_data(db_session)
    first_users = db_session.query(User).count()
    first_events = db_session.query(Event).count()

    assert first_users >= 2
    assert first_events >= 6

    # Running a second time must not duplicate users or events
    seed_initial_data(db_session)
    assert db_session.query(User).count() == first_users
    assert db_session.query(Event).count() == first_events


def test_updating_event_preserves_existing_bookings_safely(
    client: TestClient, admin_headers: dict, user_headers: dict
):
    event = client.post(
        "/api/events",
        json={
            "eventCode": "UPD-SAFE-1",
            "name": "Original Show",
            "venue": "Old Venue",
            "category": "concert",
            "dateTime": future_iso(10),
            "ticketPrice": 40.0,
            "seatsAvailable": 20,
        },
        headers=admin_headers,
    ).json()

    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 3},
        headers=user_headers,
    ).json()
    assert booking["totalPrice"] == 120.0

    upd = client.put(
        f"/api/events/{event['id']}",
        json={
            "eventCode": "UPD-SAFE-1",
            "name": "Renamed Show",
            "venue": "New Venue",
            "category": "concert",
            "dateTime": future_iso(12),
            "ticketPrice": 75.0,
            "seatsAvailable": 17,
        },
        headers=admin_headers,
    )
    assert upd.status_code == 200

    my_bookings = client.get("/api/bookings/me", headers=user_headers).json()
    assert len(my_bookings) == 1
    assert my_bookings[0]["totalPrice"] == 120.0
    assert my_bookings[0]["event"]["name"] == "Renamed Show"
    assert my_bookings[0]["event"]["venue"] == "New Venue"


def test_database_check_constraints_reject_negative_seats_and_invalid_tickets(
    db_session: Session, regular_user: User
):
    bad_event = Event(
        event_code="NEG-SEAT",
        name="Negative Seats",
        venue="Nowhere",
        category="concert",
        date_time=datetime.now(timezone.utc) + timedelta(days=5),
        ticket_price=10.0,
        seats_available=-1,
    )
    db_session.add(bad_event)
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    good_event = Event(
        event_code="VALID-CHK",
        name="Valid Event",
        venue="Main Hall",
        category="concert",
        date_time=datetime.now(timezone.utc) + timedelta(days=5),
        ticket_price=20.0,
        seats_available=10,
    )
    db_session.add(good_event)
    db_session.commit()
    db_session.refresh(good_event)

    bad_booking = Booking(
        user_id=regular_user.id,
        event_id=good_event.id,
        tickets=0,
        total_price=0.0,
        status="confirmed",
    )
    db_session.add(bad_booking)
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()
