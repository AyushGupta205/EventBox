"""Application configuration loaded from environment variables or defaults."""

from pathlib import Path
from pydantic import EmailStr, TypeAdapter
from pydantic_settings import BaseSettings, SettingsConfigDict


DEFAULT_DB_PATH = Path(__file__).resolve().parent.parent / "data" / "events.db"
DEV_JWT_SECRET = "dev-only-change-me-in-production-secret-key"
SUPPORTED_ENVIRONMENTS = frozenset({"development", "test", "production"})


class Settings(BaseSettings):
    """Runtime settings for the Event Ticket Booking API."""

    model_config = SettingsConfigDict(env_prefix="EVENT_APP_", env_file=".env", extra="ignore")

    environment: str = "development"
    database_url: str = f"sqlite:///{DEFAULT_DB_PATH.as_posix()}"
    jwt_secret: str = DEV_JWT_SECRET
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 120
    cors_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]
    cors_origin_regex: str | None = None
    seed_demo_data: bool = True
    admin_email: str | None = None
    admin_password: str | None = None
    admin_name: str = "EventBox Admin"

    def validate_runtime_security(self) -> None:
        """Validate deployment security invariants before starting the application."""
        env = self.environment.strip().lower()
        if env not in SUPPORTED_ENVIRONMENTS:
            raise ValueError(
                "EVENT_APP_ENVIRONMENT must be one of: development, test, production."
            )

        has_admin_email = bool(self.admin_email and self.admin_email.strip())
        has_admin_password = bool(self.admin_password)
        if has_admin_email != has_admin_password:
            raise ValueError(
                "Both EVENT_APP_ADMIN_EMAIL and EVENT_APP_ADMIN_PASSWORD must be set together."
            )
        if has_admin_email:
            TypeAdapter(EmailStr).validate_python((self.admin_email or "").strip())
        if has_admin_password and len(self.admin_password or "") < 8:
            raise ValueError("EVENT_APP_ADMIN_PASSWORD must be at least 8 characters long.")

        if env == "production":
            secret = self.jwt_secret.strip()
            if not secret or secret == DEV_JWT_SECRET or len(secret) < 32:
                raise ValueError(
                    "EVENT_APP_JWT_SECRET must be configured with a strong secret "
                    "(at least 32 characters) in production."
                )
            if self.seed_demo_data:
                raise ValueError(
                    "EVENT_APP_SEED_DEMO_DATA must be false in production to prevent "
                    "seeding hardcoded demo accounts."
                )
            if not has_admin_email or not has_admin_password:
                raise ValueError(
                    "Both EVENT_APP_ADMIN_EMAIL and EVENT_APP_ADMIN_PASSWORD must be "
                    "configured in production."
                )
