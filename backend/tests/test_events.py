"""Tests for event CRUD, admin authorization, unique event code, search, and add-seats."""

from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient


def future_iso(days: int = 10) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()


def past_iso(days: int = 2) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()


def sample_event_payload(**overrides) -> dict:
    payload = {
        "eventCode": "CONC-2026-001",
        "name": "Symphony Under the Stars",
        "venue": "Grand Amphitheatre",
        "category": "concert",
        "dateTime": future_iso(15),
        "ticketPrice": 75.50,
        "seatsAvailable": 120,
    }
    payload.update(overrides)
    return payload


def test_events_endpoints_require_authentication(client: TestClient):
    assert client.get("/api/events").status_code == 401
    assert client.get("/api/events/search?name=symphony").status_code == 401
    assert client.post("/api/events", json=sample_event_payload()).status_code == 401
    assert client.put("/api/events/1", json=sample_event_payload()).status_code == 401
    assert client.delete("/api/events/1").status_code == 401
    assert client.post("/api/events/1/add-seats", json={"seats": 10}).status_code == 401


def test_non_admin_cannot_create_update_delete_or_add_seats(
    client: TestClient, admin_headers: dict, user_headers: dict
):
    created = client.post("/api/events", json=sample_event_payload(), headers=admin_headers)
    assert created.status_code == 201
    event_id = created.json()["id"]

    assert (
        client.post(
            "/api/events",
            json=sample_event_payload(eventCode="CONF-999"),
            headers=user_headers,
        ).status_code
        == 403
    )
    assert (
        client.put(
            f"/api/events/{event_id}",
            json=sample_event_payload(name="Hacked"),
            headers=user_headers,
        ).status_code
        == 403
    )
    assert client.delete(f"/api/events/{event_id}", headers=user_headers).status_code == 403
    assert (
        client.post(
            f"/api/events/{event_id}/add-seats",
            json={"seats": 25},
            headers=user_headers,
        ).status_code
        == 403
    )


def test_admin_can_create_event_and_unique_event_code_is_enforced(
    client: TestClient, admin_headers: dict
):
    res1 = client.post("/api/events", json=sample_event_payload(), headers=admin_headers)
    assert res1.status_code == 201
    event = res1.json()
    assert event["eventCode"] == "CONC-2026-001"
    assert event["seatsAvailable"] == 120

    # Same code (case-insensitive / extra whitespace) must be rejected clearly
    res2 = client.post(
        "/api/events",
        json=sample_event_payload(eventCode=" conc-2026-001 ", name="Duplicate Event"),
        headers=admin_headers,
    )
    assert res2.status_code == 409
    assert "event code" in res2.json()["detail"].lower()


def test_list_events_returns_only_upcoming_events_sorted_chronologically(
    client: TestClient, admin_headers: dict, user_headers: dict
):
    client.post(
        "/api/events",
        json=sample_event_payload(
            eventCode="PAST-001", name="Past Show", dateTime=past_iso(3)
        ),
        headers=admin_headers,
    )
    client.post(
        "/api/events",
        json=sample_event_payload(
            eventCode="FUT-020", name="Later Event", dateTime=future_iso(20)
        ),
        headers=admin_headers,
    )
    client.post(
        "/api/events",
        json=sample_event_payload(
            eventCode="FUT-005", name="Sooner Event", dateTime=future_iso(5)
        ),
        headers=admin_headers,
    )

    res = client.get("/api/events", headers=user_headers)
    assert res.status_code == 200
    events = res.json()
    assert [e["eventCode"] for e in events] == ["FUT-005", "FUT-020"]


def test_search_events_by_name_venue_category_date_and_price(
    client: TestClient, admin_headers: dict, user_headers: dict
):
    client.post(
        "/api/events",
        json=sample_event_payload(
            eventCode="JAZZ-1",
            name="Midnight Jazz Festival",
            venue="Blue Note Hall",
            category="concert",
            dateTime=future_iso(10),
            ticketPrice=45.0,
        ),
        headers=admin_headers,
    )
    client.post(
        "/api/events",
        json=sample_event_payload(
            eventCode="TECH-1",
            name="AI Builders Conference",
            venue="Metro Convention Center",
            category="conference",
            dateTime=future_iso(30),
            ticketPrice=199.0,
        ),
        headers=admin_headers,
    )
    client.post(
        "/api/events",
        json=sample_event_payload(
            eventCode="DERBY-1",
            name="Championship Finals",
            venue="Metro Stadium",
            category="sports",
            dateTime=future_iso(45),
            ticketPrice=120.0,
        ),
        headers=admin_headers,
    )

    by_name = client.get("/api/events/search?name=jazz", headers=user_headers).json()
    assert [e["eventCode"] for e in by_name] == ["JAZZ-1"]

    by_venue = client.get("/api/events/search?venue=metro", headers=user_headers).json()
    assert {e["eventCode"] for e in by_venue} == {"TECH-1", "DERBY-1"}

    by_category = client.get("/api/events/search?category=sports", headers=user_headers).json()
    assert [e["eventCode"] for e in by_category] == ["DERBY-1"]

    by_price = client.get(
        "/api/events/search?minPrice=100&maxPrice=150", headers=user_headers
    ).json()
    assert [e["eventCode"] for e in by_price] == ["DERBY-1"]

    start = (datetime.now(timezone.utc) + timedelta(days=20)).isoformat()
    end = (datetime.now(timezone.utc) + timedelta(days=35)).isoformat()
    by_date = client.get(
        "/api/events/search",
        params={"startDate": start, "endDate": end},
        headers=user_headers,
    ).json()
    assert [e["eventCode"] for e in by_date] == ["TECH-1"]


def test_admin_update_event_allows_same_code_and_rejects_other_existing_code(
    client: TestClient, admin_headers: dict
):
    e1 = client.post(
        "/api/events",
        json=sample_event_payload(eventCode="EVT-A", name="Alpha"),
        headers=admin_headers,
    ).json()
    client.post(
        "/api/events",
        json=sample_event_payload(eventCode="EVT-B", name="Beta"),
        headers=admin_headers,
    )

    # Updating own details while keeping own eventCode succeeds
    ok_update = client.put(
        f"/api/events/{e1['id']}",
        json=sample_event_payload(eventCode="EVT-A", name="Alpha Revised", ticketPrice=99.0),
        headers=admin_headers,
    )
    assert ok_update.status_code == 200
    assert ok_update.json()["name"] == "Alpha Revised"
    assert ok_update.json()["ticketPrice"] == 99.0

    # Updating eventCode to collide with EVT-B must fail with 409
    conflict_update = client.put(
        f"/api/events/{e1['id']}",
        json=sample_event_payload(eventCode="evt-b", name="Alpha Revised"),
        headers=admin_headers,
    )
    assert conflict_update.status_code == 409


def test_admin_delete_event(client: TestClient, admin_headers: dict, user_headers: dict):
    e1 = client.post(
        "/api/events",
        json=sample_event_payload(eventCode="DEL-1"),
        headers=admin_headers,
    ).json()

    delete_res = client.delete(f"/api/events/{e1['id']}", headers=admin_headers)
    assert delete_res.status_code == 204

    events = client.get("/api/events", headers=user_headers).json()
    assert events == []

    assert client.delete(f"/api/events/{e1['id']}", headers=admin_headers).status_code == 404


def test_admin_add_seats_validates_positive_integer(
    client: TestClient, admin_headers: dict
):
    e1 = client.post(
        "/api/events",
        json=sample_event_payload(eventCode="SEAT-1", seatsAvailable=25),
        headers=admin_headers,
    ).json()

    ok = client.post(
        f"/api/events/{e1['id']}/add-seats",
        json={"seats": 50},
        headers=admin_headers,
    )
    assert ok.status_code == 200
    assert ok.json()["seatsAvailable"] == 75

    bad_zero = client.post(
        f"/api/events/{e1['id']}/add-seats",
        json={"seats": 0},
        headers=admin_headers,
    )
    assert bad_zero.status_code in (400, 422)

    bad_float = client.post(
        f"/api/events/{e1['id']}/add-seats",
        json={"seats": 2.5},
        headers=admin_headers,
    )
    assert bad_float.status_code in (400, 422)


def test_search_excludes_past_events_and_supports_combined_filters(
    client: TestClient, admin_headers: dict, user_headers: dict
):
    client.post(
        "/api/events",
        json=sample_event_payload(
            eventCode="PAST-SEARCH",
            name="Jazz Past Session",
            category="concert",
            dateTime=past_iso(2),
            ticketPrice=40.0,
        ),
        headers=admin_headers,
    )
    client.post(
        "/api/events",
        json=sample_event_payload(
            eventCode="FUT-CHEAP-JAZZ",
            name="Jazz Twilight Session",
            venue="Harbor Stage",
            category="concert",
            dateTime=future_iso(12),
            ticketPrice=40.0,
        ),
        headers=admin_headers,
    )
    client.post(
        "/api/events",
        json=sample_event_payload(
            eventCode="FUT-EXP-JAZZ",
            name="Jazz Gala VIP",
            venue="Harbor Stage",
            category="concert",
            dateTime=future_iso(14),
            ticketPrice=250.0,
        ),
        headers=admin_headers,
    )

    results = client.get(
        "/api/events/search?name=jazz&category=concert&maxPrice=100",
        headers=user_headers,
    ).json()
    assert [e["eventCode"] for e in results] == ["FUT-CHEAP-JAZZ"]
