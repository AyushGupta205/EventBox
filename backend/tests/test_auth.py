"""Tests for user registration, login, JWT authentication, and DB persistence."""

from pathlib import Path
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.user import User
from app.services.security import BcryptPasswordHasher, JwtTokenService


def test_register_creates_user_in_file_backed_database(
    client: TestClient, db_session: Session, db_path: Path
):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Alice Walker",
            "email": "alice@example.com",
            "password": "StrongPassword123!",
        },
    )

    assert response.status_code == 201
    data = response.json()
    assert data["user"]["email"] == "alice@example.com"
    assert data["user"]["name"] == "Alice Walker"
    assert data["user"]["role"] == "user"
    assert "password" not in data["user"]
    assert "passwordHash" not in data["user"]
    assert isinstance(data["accessToken"], str) and len(data["accessToken"]) > 20

    # Verify file-backed SQLite persistence
    assert db_path.exists() and db_path.stat().st_size > 0
    saved_user = db_session.query(User).filter(User.email == "alice@example.com").first()
    assert saved_user is not None
    assert saved_user.password_hash != "StrongPassword123!"


def test_register_rejects_duplicate_email_case_insensitively(client: TestClient):
    payload = {
        "name": "Bob Builder",
        "email": "Bob@Example.com",
        "password": "Password123!",
    }
    first = client.post("/api/auth/register", json=payload)
    assert first.status_code == 201

    second = client.post(
        "/api/auth/register",
        json={
            "name": "Bob Duplicate",
            "email": "bob@example.com",
            "password": "AnotherPassword123!",
        },
    )
    assert second.status_code == 409
    assert "email" in second.json()["detail"].lower()


def test_register_cannot_self_escalate_to_admin(client: TestClient):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Sneaky User",
            "email": "sneaky@example.com",
            "password": "Password123!",
            "role": "admin",
        },
    )
    assert response.status_code == 201
    assert response.json()["user"]["role"] == "user"


def test_register_validates_email_and_password_length(client: TestClient):
    bad_email = client.post(
        "/api/auth/register",
        json={"name": "Test", "email": "not-an-email", "password": "Password123!"},
    )
    assert bad_email.status_code == 422

    short_pw = client.post(
        "/api/auth/register",
        json={"name": "Test", "email": "valid@example.com", "password": "123"},
    )
    assert short_pw.status_code == 422


def test_login_succeeds_with_valid_credentials_and_returns_jwt(client: TestClient):
    client.post(
        "/api/auth/register",
        json={
            "name": "Charlie",
            "email": "charlie@example.com",
            "password": "MySecretPassword1!",
        },
    )

    response = client.post(
        "/api/auth/login",
        json={"email": "CHARLIE@example.com", "password": "MySecretPassword1!"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["tokenType"] == "bearer"
    assert body["user"]["email"] == "charlie@example.com"
    assert isinstance(body["accessToken"], str)


def test_login_rejects_wrong_password_or_unknown_email(client: TestClient):
    client.post(
        "/api/auth/register",
        json={
            "name": "Dana",
            "email": "dana@example.com",
            "password": "CorrectPassword1!",
        },
    )

    wrong_pw = client.post(
        "/api/auth/login",
        json={"email": "dana@example.com", "password": "WrongPassword!"},
    )
    assert wrong_pw.status_code == 401

    unknown = client.post(
        "/api/auth/login",
        json={"email": "nobody@example.com", "password": "CorrectPassword1!"},
    )
    assert unknown.status_code == 401


def test_protected_endpoint_rejects_missing_or_invalid_token(client: TestClient):
    no_token = client.get("/api/auth/me")
    assert no_token.status_code == 401

    bad_token = client.get(
        "/api/auth/me",
        headers={"Authorization": "Bearer invalid.jwt.token"},
    )
    assert bad_token.status_code == 401


def test_admin_user_login_identifies_admin_role(
    client: TestClient, db_session: Session
):
    hasher = BcryptPasswordHasher()
    admin = User(
        name="Admin User",
        email="admin@example.com",
        password_hash=hasher.hash("AdminPass123!"),
        role="admin",
    )
    db_session.add(admin)
    db_session.commit()

    login_res = client.post(
        "/api/auth/login",
        json={"email": "admin@example.com", "password": "AdminPass123!"},
    )
    assert login_res.status_code == 200
    token = login_res.json()["accessToken"]
    assert login_res.json()["user"]["role"] == "admin"

    me_res = client.get(
        "/api/auth/me", headers={"Authorization": f"Bearer {token}"}
    )
    assert me_res.status_code == 200
    assert me_res.json()["role"] == "admin"


def test_expired_jwt_token_is_rejected(
    client: TestClient, db_session: Session, test_settings
):
    hasher = BcryptPasswordHasher()
    user = User(
        name="Expired User",
        email="expired@example.com",
        password_hash=hasher.hash("Password123!"),
        role="user",
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    expired_service = JwtTokenService(
        secret=test_settings.jwt_secret,
        algorithm=test_settings.jwt_algorithm,
        expire_minutes=-5,
    )
    expired_token = expired_service.create_access_token(user.id, user.role)
    headers = {"Authorization": f"Bearer {expired_token}"}

    assert client.get("/api/auth/me", headers=headers).status_code == 401
    assert client.get("/api/events", headers=headers).status_code == 401
