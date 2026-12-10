"""Shared pytest fixtures using a real file-backed SQLite database."""

from collections.abc import Generator
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.database import create_db_engine, create_session_factory, Base
from app.main import create_app
from app.models.user import User
from app.services.security import BcryptPasswordHasher


@pytest.fixture()
def db_path(tmp_path: Path) -> Path:
    """Provide an isolated file-backed SQLite database path per test."""
    return tmp_path / "test_events.db"


@pytest.fixture()
def test_settings(db_path: Path) -> Settings:
    """Create test configuration pointing at the temporary SQLite file."""
    return Settings(
        database_url=f"sqlite:///{db_path.as_posix()}",
        jwt_secret="test-secret-key-for-unit-and-integration-tests",
        jwt_algorithm="HS256",
        access_token_expire_minutes=60,
        seed_demo_data=False,
    )


@pytest.fixture()
def session_factory(test_settings: Settings):
    """Create database schema and return SQLAlchemy session factory."""
    engine = create_db_engine(test_settings.database_url)
    Base.metadata.create_all(bind=engine)
    factory = create_session_factory(engine)
    yield factory
    engine.dispose()


@pytest.fixture()
def client(test_settings: Settings, session_factory) -> Generator[TestClient, None, None]:
    """Provide FastAPI TestClient wired to the isolated file-backed DB."""
    app = create_app(settings=test_settings, session_factory=session_factory)
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture()
def db_session(session_factory):
    """Provide a direct database session for seeding test data."""
    session = session_factory()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def admin_user(db_session) -> User:
    """Create and return a persisted admin user."""
    hasher = BcryptPasswordHasher()
    admin = User(
        name="Platform Admin",
        email="admin@example.com",
        password_hash=hasher.hash("AdminPass123!"),
        role="admin",
    )
    db_session.add(admin)
    db_session.commit()
    db_session.refresh(admin)
    return admin


@pytest.fixture()
def regular_user(db_session) -> User:
    """Create and return a persisted standard attendee user."""
    hasher = BcryptPasswordHasher()
    user = User(
        name="Regular Attendee",
        email="user@example.com",
        password_hash=hasher.hash("UserPass123!"),
        role="user",
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture()
def admin_headers(client: TestClient, admin_user: User) -> dict[str, str]:
    res = client.post(
        "/api/auth/login",
        json={"email": admin_user.email, "password": "AdminPass123!"},
    )
    token = res.json()["accessToken"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def user_headers(client: TestClient, regular_user: User) -> dict[str, str]:
    res = client.post(
        "/api/auth/login",
        json={"email": regular_user.email, "password": "UserPass123!"},
    )
    token = res.json()["accessToken"]
    return {"Authorization": f"Bearer {token}"}
