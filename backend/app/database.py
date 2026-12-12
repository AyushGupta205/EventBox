"""SQLAlchemy database engine, session factory, and declarative base."""

from pathlib import Path
from sqlalchemy import Engine, create_engine, event
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy ORM models."""


def _ensure_sqlite_directory(database_url: str) -> None:
    """Create parent directory for file-backed SQLite databases when needed."""
    prefix = "sqlite:///"
    if database_url.startswith(prefix):
        raw_path = database_url[len(prefix):].split("?", 1)[0].strip()
        if raw_path and raw_path != ":memory:" and not raw_path.startswith("file::memory"):
            Path(raw_path).parent.mkdir(parents=True, exist_ok=True)


def normalize_database_url(database_url: str) -> str:
    """Normalize legacy postgres:// URLs to SQLAlchemy 2.x postgresql:// format."""
    cleaned = database_url.strip()
    if cleaned.startswith("postgres://"):
        return "postgresql://" + cleaned[len("postgres://"):]
    return cleaned


def create_db_engine(database_url: str) -> Engine:
    """Create a SQLAlchemy engine configured for SQLite persistence or PostgreSQL."""
    normalized_url = normalize_database_url(database_url)
    is_sqlite = normalized_url.startswith("sqlite")
    _ensure_sqlite_directory(normalized_url)
    connect_args = (
        {"check_same_thread": False, "timeout": 30}
        if is_sqlite
        else {}
    )
    engine = create_engine(
        normalized_url,
        connect_args=connect_args,
        pool_pre_ping=not is_sqlite,
        future=True,
    )

    if is_sqlite:
        @event.listens_for(engine, "connect")
        def _set_sqlite_pragma(dbapi_connection, _connection_record):
            cursor = dbapi_connection.cursor()
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.execute("PRAGMA busy_timeout=5000")
            cursor.execute("PRAGMA journal_mode=WAL")
            cursor.close()

    return engine


def create_session_factory(engine: Engine) -> sessionmaker[Session]:
    """Create a configured SQLAlchemy session factory."""
    return sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)
