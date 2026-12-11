"""Idempotent initial database seeder for demo accounts and sample upcoming events."""

from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from app.models.event import Event
from app.repositories.event_repository import EventRepository
from app.repositories.user_repository import UserRepository
from app.services.security import BcryptPasswordHasher


def ensure_admin_from_env(
    db: Session,
    *,
    email: str | None,
    password: str | None,
    name: str = "EventBox Admin",
) -> bool:
    """Idempotently create an initial admin user from env vars without overwriting existing accounts."""
    clean_email = (email or "").strip().lower()
    if not clean_email or not password:
        return False

    user_repo = UserRepository(db)
    existing = user_repo.get_by_email(clean_email)
    if existing is not None:
        if existing.role == "admin":
            return False
        raise ValueError(
            f"Configured EVENT_APP_ADMIN_EMAIL '{clean_email}' already belongs to a "
            f"non-admin account (role='{existing.role}')."
        )

    hasher = BcryptPasswordHasher()
    user_repo.create(
        name=(name or "").strip() or "EventBox Admin",
        email=clean_email,
        password_hash=hasher.hash(password),
        role="admin",
    )
    return True


def seed_initial_data(db: Session) -> None:
    """Populate default admin/attendee accounts and sample upcoming events if missing."""
    user_repo = UserRepository(db)
    event_repo = EventRepository(db)
    hasher = BcryptPasswordHasher()

    if user_repo.get_by_email("admin@example.com") is None:
        user_repo.create(
            name="EventBox Admin",
            email="admin@example.com",
            password_hash=hasher.hash("Admin123!"),
            role="admin",
        )

    if user_repo.get_by_email("alex@example.com") is None:
        user_repo.create(
            name="Alex Rivera",
            email="alex@example.com",
            password_hash=hasher.hash("User123!"),
            role="user",
        )

    now = datetime.now(timezone.utc)
    sample_events = [
        {
            "event_code": "CONC-2026-01",
            "name": "Neon Horizons: Midnight Synthwave Live",
            "venue": "Aurora Amphitheatre",
            "category": "concert",
            "date_time": now + timedelta(days=6, hours=3),
            "ticket_price": 65.00,
            "seats_available": 140,
        },
        {
            "event_code": "CONF-2026-02",
            "name": "Global AI & Systems Summit",
            "venue": "Metro Convention Hall B",
            "category": "conference",
            "date_time": now + timedelta(days=12, hours=1),
            "ticket_price": 220.00,
            "seats_available": 85,
        },
        {
            "event_code": "SPRT-2026-03",
            "name": "Premier City Derby Finals",
            "venue": "National Olympic Arena",
            "category": "sports",
            "date_time": now + timedelta(days=18, hours=4),
            "ticket_price": 95.00,
            "seats_available": 320,
        },
        {
            "event_code": "THTR-2026-04",
            "name": "The Glass Clockmaker — Opening Night",
            "venue": "Royal Lyric Playhouse",
            "category": "theatre",
            "date_time": now + timedelta(days=24, hours=2),
            "ticket_price": 80.00,
            "seats_available": 0,
        },
        {
            "event_code": "WORK-2026-05",
            "name": "Clean Architecture & TDD Masterclass",
            "venue": "Foundry Studio Loft",
            "category": "workshop",
            "date_time": now + timedelta(days=30, hours=5),
            "ticket_price": 45.00,
            "seats_available": 24,
        },
        {
            "event_code": "COMD-2026-06",
            "name": "Late Night Stand-Up Showcase",
            "venue": "The Copper Mic Club",
            "category": "comedy",
            "date_time": now + timedelta(days=9, hours=6),
            "ticket_price": 35.00,
            "seats_available": 52,
        },
    ]

    existing_count = db.query(Event).count()
    if existing_count == 0:
        for item in sample_events:
            if event_repo.get_by_code(item["event_code"]) is None:
                event_repo.create(**item)
