"""Security abstractions and implementations for password hashing and JWT tokens."""

from datetime import datetime, timedelta, timezone
from typing import Protocol
import bcrypt
from jose import JWTError, jwt

from app.exceptions import UnauthorizedError


class PasswordHasher(Protocol):
    """Abstraction for password hashing and verification (Dependency Inversion)."""

    def hash(self, plain_password: str) -> str: ...
    def verify(self, plain_password: str, password_hash: str) -> bool: ...


class TokenService(Protocol):
    """Abstraction for authentication token issuance and decoding."""

    def create_access_token(self, user_id: int, role: str) -> str: ...
    def decode_token(self, token: str) -> dict: ...


class BcryptPasswordHasher:
    """Password hasher backed by bcrypt."""

    def hash(self, plain_password: str) -> str:
        salt = bcrypt.gensalt()
        return bcrypt.hashpw(plain_password.encode("utf-8"), salt).decode("utf-8")

    def verify(self, plain_password: str, password_hash: str) -> bool:
        try:
            return bcrypt.checkpw(plain_password.encode("utf-8"), password_hash.encode("utf-8"))
        except ValueError:
            return False


class JwtTokenService:
    """JWT access token issuer and verifier."""

    def __init__(self, secret: str, algorithm: str = "HS256", expire_minutes: int = 120) -> None:
        self._secret = secret
        self._algorithm = algorithm
        self._expire_minutes = expire_minutes

    def create_access_token(self, user_id: int, role: str) -> str:
        now = datetime.now(timezone.utc)
        payload = {
            "sub": str(user_id),
            "role": role,
            "iat": now,
            "exp": now + timedelta(minutes=self._expire_minutes),
        }
        return jwt.encode(payload, self._secret, algorithm=self._algorithm)

    def decode_token(self, token: str) -> dict:
        try:
            payload = jwt.decode(token, self._secret, algorithms=[self._algorithm])
            if "sub" not in payload:
                raise UnauthorizedError("Invalid authentication token")
            return payload
        except JWTError as exc:
            raise UnauthorizedError("Invalid or expired authentication token") from exc
