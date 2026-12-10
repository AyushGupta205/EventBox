"""Application configuration loaded from environment variables or defaults."""

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


DEFAULT_DB_PATH = Path(__file__).resolve().parent.parent / "data" / "events.db"


class Settings(BaseSettings):
    """Runtime settings for the Event Ticket Booking API."""

    model_config = SettingsConfigDict(env_prefix="EVENT_APP_", env_file=".env", extra="ignore")

    database_url: str = f"sqlite:///{DEFAULT_DB_PATH.as_posix()}"
    jwt_secret: str = "dev-only-change-me-in-production-secret-key"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 120
    cors_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]
    seed_demo_data: bool = True
