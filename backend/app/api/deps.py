"""FastAPI dependency injection providers for sessions, services, and auth."""

from collections.abc import Generator
from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.config import Settings
from app.exceptions import ForbiddenError, UnauthorizedError
from app.models.user import User
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService
from app.services.booking_service import BookingService
from app.services.event_service import EventService
from app.services.security import BcryptPasswordHasher, JwtTokenService

bearer_scheme = HTTPBearer(auto_error=False)


def get_settings(request: Request) -> Settings:
    return request.app.state.settings


def get_db(request: Request) -> Generator[Session, None, None]:
    session_factory = request.app.state.session_factory
    db = session_factory()
    try:
        yield db
    finally:
        db.close()


def get_token_service(settings: Settings = Depends(get_settings)) -> JwtTokenService:
    return JwtTokenService(
        secret=settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
        expire_minutes=settings.access_token_expire_minutes,
    )


def get_auth_service(
    db: Session = Depends(get_db),
    token_service: JwtTokenService = Depends(get_token_service),
) -> AuthService:
    return AuthService(
        user_repo=UserRepository(db),
        password_hasher=BcryptPasswordHasher(),
        token_service=token_service,
    )


def get_event_service(db: Session = Depends(get_db)) -> EventService:
    return EventService(event_repo=EventRepository(db))


def get_booking_service(db: Session = Depends(get_db)) -> BookingService:
    return BookingService(
        booking_repo=BookingRepository(db),
        event_repo=EventRepository(db),
    )


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
    token_service: JwtTokenService = Depends(get_token_service),
) -> User:
    """Validate Bearer JWT and load the corresponding authenticated user."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise UnauthorizedError("Authentication credentials were not provided")

    payload = token_service.decode_token(credentials.credentials)
    try:
        user_id = int(payload["sub"])
    except (ValueError, TypeError) as exc:
        raise UnauthorizedError("Invalid authentication token") from exc

    user = UserRepository(db).get_by_id(user_id)
    if user is None:
        raise UnauthorizedError("User account no longer exists")
    return user


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Enforce administrator role for privileged endpoints."""
    if current_user.role != "admin":
        raise ForbiddenError("Administrator privileges are required for this action")
    return current_user
