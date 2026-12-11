"""Tests for production deployment security validation, SQLite path handling, and admin bootstrap."""

from pathlib import Path
from fastapi.testclient import TestClient
import pytest

from app.config import DEV_JWT_SECRET, Settings
from app.database import _ensure_sqlite_directory
from app.main import create_app
from app.models.event import Event
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.seed import ensure_admin_from_env
from app.services.security import BcryptPasswordHasher


def test_invalid_environment_value_rejected(tmp_path: Path):
    db_url = f"sqlite:///{(tmp_path / 'env.db').as_posix()}"

    for bad_env in ("staging", "prod", ""):
        with pytest.raises(ValueError, match="EVENT_APP_ENVIRONMENT"):
            create_app(
                settings=Settings(
                    environment=bad_env,
                    database_url=db_url,
                    jwt_secret="x" * 48,
                    seed_demo_data=False,
                )
            )


def test_production_rejects_default_or_short_jwt_secret(tmp_path: Path):
    db_url = f"sqlite:///{(tmp_path / 'prod.db').as_posix()}"

    with pytest.raises(ValueError, match="EVENT_APP_JWT_SECRET"):
        create_app(
            settings=Settings(
                environment="production",
                database_url=db_url,
                jwt_secret=DEV_JWT_SECRET,
                seed_demo_data=False,
                admin_email="founder@example.com",
                admin_password="StrongAdminPassword!1",
            )
        )

    with pytest.raises(ValueError, match="EVENT_APP_JWT_SECRET"):
        create_app(
            settings=Settings(
                environment="production",
                database_url=db_url,
                jwt_secret="too-short-secret",
                seed_demo_data=False,
                admin_email="founder@example.com",
                admin_password="StrongAdminPassword!1",
            )
        )


def test_production_rejects_seed_demo_data_enabled(tmp_path: Path):
    db_url = f"sqlite:///{(tmp_path / 'prod.db').as_posix()}"
    strong_secret = "a" * 48

    with pytest.raises(ValueError, match="EVENT_APP_SEED_DEMO_DATA"):
        create_app(
            settings=Settings(
                environment="production",
                database_url=db_url,
                jwt_secret=strong_secret,
                seed_demo_data=True,
                admin_email="founder@example.com",
                admin_password="StrongAdminPassword!1",
            )
        )


def test_production_requires_both_admin_variables(tmp_path: Path):
    db_url = f"sqlite:///{(tmp_path / 'prod.db').as_posix()}"
    strong_secret = "b" * 48

    with pytest.raises(ValueError, match="EVENT_APP_ADMIN_EMAIL"):
        create_app(
            settings=Settings(
                environment="production",
                database_url=db_url,
                jwt_secret=strong_secret,
                seed_demo_data=False,
                admin_email=None,
                admin_password=None,
            )
        )


def test_partial_or_short_admin_bootstrap_config_rejected(tmp_path: Path):
    db_url = f"sqlite:///{(tmp_path / 'prod.db').as_posix()}"
    strong_secret = "b" * 48

    with pytest.raises(ValueError, match="EVENT_APP_ADMIN_EMAIL"):
        create_app(
            settings=Settings(
                environment="production",
                database_url=db_url,
                jwt_secret=strong_secret,
                seed_demo_data=False,
                admin_email="ops@example.com",
                admin_password=None,
            )
        )

    with pytest.raises(ValueError, match="EVENT_APP_ADMIN_EMAIL"):
        create_app(
            settings=Settings(
                environment="production",
                database_url=db_url,
                jwt_secret=strong_secret,
                seed_demo_data=False,
                admin_email=None,
                admin_password="StrongAdminPassword!1",
            )
        )

    with pytest.raises(ValueError, match="at least 8 characters"):
        create_app(
            settings=Settings(
                environment="production",
                database_url=db_url,
                jwt_secret=strong_secret,
                seed_demo_data=False,
                admin_email="ops@example.com",
                admin_password="short",
            )
        )


def test_admin_bootstrap_rejects_existing_non_admin_account(tmp_path: Path):
    db_path = tmp_path / "conflict.db"
    db_url = f"sqlite:///{db_path.as_posix()}"
    strong_secret = "d" * 48

    # Seed a normal user via public registration first
    initial_app = create_app(
        settings=Settings(
            environment="test",
            database_url=db_url,
            jwt_secret=strong_secret,
            seed_demo_data=False,
        )
    )
    with TestClient(initial_app) as client:
        reg_res = client.post(
            "/api/auth/register",
            json={
                "name": "Regular User",
                "email": "regular@example.com",
                "password": "RegularPassword!12",
            },
        )
        assert reg_res.status_code == 201
        assert reg_res.json()["user"]["role"] == "user"

    # Starting production with admin_email pointing to that regular user must fail loudly
    prod_app = create_app(
        settings=Settings(
            environment="production",
            database_url=db_url,
            jwt_secret=strong_secret,
            seed_demo_data=False,
            admin_email="regular@example.com",
            admin_password="AdminAttemptPassword!99",
        )
    )
    with pytest.raises(ValueError, match="non-admin account"):
        with TestClient(prod_app):
            pass

    # Verify the regular user was neither promoted nor had their password modified
    verify_app = create_app(
        settings=Settings(
            environment="test",
            database_url=db_url,
            jwt_secret=strong_secret,
            seed_demo_data=False,
        )
    )
    with TestClient(verify_app) as client:
        login_res = client.post(
            "/api/auth/login",
            json={"email": "regular@example.com", "password": "RegularPassword!12"},
        )
        assert login_res.status_code == 200
        assert login_res.json()["user"]["role"] == "user"


def test_production_admin_bootstrap_is_idempotent_and_preserves_existing_password(tmp_path: Path):
    db_path = tmp_path / "nested" / "prod_events.db"
    settings = Settings(
        environment="production",
        database_url=f"sqlite:///{db_path.as_posix()}",
        jwt_secret="c" * 48,
        seed_demo_data=False,
        cors_origins=["https://eventbox.vercel.app"],
        cors_origin_regex="",
        admin_email="founder@example.com",
        admin_password="InitialStrongPassword!99",
        admin_name="Founder Admin",
    )

    app1 = create_app(settings=settings)
    with TestClient(app1) as client1:
        assert client1.get("/api/health").status_code == 200

        # Empty string regex must not allow arbitrary third-party origins
        cors_check = client1.options(
            "/api/health",
            headers={
                "Origin": "https://evil.example",
                "Access-Control-Request-Method": "GET",
            },
        )
        assert cors_check.headers.get("access-control-allow-origin") is None

        login_res = client1.post(
            "/api/auth/login",
            json={"email": "founder@example.com", "password": "InitialStrongPassword!99"},
        )
        assert login_res.status_code == 200
        assert login_res.json()["user"]["role"] == "admin"

        token = login_res.json()["accessToken"]
        events_res = client1.get("/api/events", headers={"Authorization": f"Bearer {token}"})
        assert events_res.status_code == 200
        assert events_res.json() == []

        with app1.state.session_factory() as db:
            assert db.query(User).count() == 1
            assert db.query(Event).count() == 0
            # Simulate rotated password in existing DB; restart must not reset it
            user = UserRepository(db).get_by_email("founder@example.com")
            assert user is not None
            user.password_hash = BcryptPasswordHasher().hash("RotatedAdminPassword!77")
            db.commit()

            # Direct helper call must also be a no-op
            assert (
                ensure_admin_from_env(
                    db,
                    email="founder@example.com",
                    password="InitialStrongPassword!99",
                )
                is False
            )

    # Restart app with original env vars: existing admin and rotated password stay intact
    app2 = create_app(settings=settings)
    with TestClient(app2) as client2:
        old_pw = client2.post(
            "/api/auth/login",
            json={"email": "founder@example.com", "password": "InitialStrongPassword!99"},
        )
        assert old_pw.status_code == 401

        rotated_pw = client2.post(
            "/api/auth/login",
            json={"email": "founder@example.com", "password": "RotatedAdminPassword!77"},
        )
        assert rotated_pw.status_code == 200
        assert rotated_pw.json()["user"]["role"] == "admin"


def test_ensure_sqlite_directory_strips_query_params(tmp_path: Path):
    target_db = tmp_path / "persisted" / "sub" / "events.db"
    _ensure_sqlite_directory(f"sqlite:///{target_db.as_posix()}?mode=rwc")
    assert target_db.parent.is_dir()
