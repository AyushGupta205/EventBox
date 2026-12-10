"""Authentication business logic."""

from app.exceptions import ConflictError, UnauthorizedError
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.services.security import PasswordHasher, TokenService


class AuthService:
    """Handles user registration and login workflows."""

    def __init__(
        self,
        user_repo: UserRepository,
        password_hasher: PasswordHasher,
        token_service: TokenService,
    ) -> None:
        self._user_repo = user_repo
        self._password_hasher = password_hasher
        self._token_service = token_service

    def register(self, *, name: str, email: str, password: str) -> tuple[User, str]:
        """Register a standard user account and return the user with a JWT token."""
        existing = self._user_repo.get_by_email(email)
        if existing is not None:
            raise ConflictError("A user with this email already exists")

        password_hash = self._password_hasher.hash(password)
        user = self._user_repo.create(
            name=name,
            email=email,
            password_hash=password_hash,
            role="user",
        )
        token = self._token_service.create_access_token(user.id, user.role)
        return user, token

    def login(self, *, email: str, password: str) -> tuple[User, str]:
        """Authenticate an existing user and issue a fresh JWT access token."""
        user = self._user_repo.get_by_email(email)
        if user is None or not self._password_hasher.verify(password, user.password_hash):
            raise UnauthorizedError("Invalid email or password")

        token = self._token_service.create_access_token(user.id, user.role)
        return user, token
