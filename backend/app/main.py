"""FastAPI application factory and global exception handling."""

from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import sessionmaker

from app.api.auth import router as auth_router
from app.config import Settings
from app.database import Base, create_db_engine, create_session_factory
from app.exceptions import DomainError
import app.models  # noqa: F401  Ensure ORM models are registered before metadata.create_all


def create_app(
    settings: Settings | None = None,
    session_factory: sessionmaker | None = None,
) -> FastAPI:
    """Construct and configure a FastAPI application instance."""
    resolved_settings = settings or Settings()

    if session_factory is None:
        engine = create_db_engine(resolved_settings.database_url)
        Base.metadata.create_all(bind=engine)
        resolved_factory = create_session_factory(engine)
    else:
        engine = None
        resolved_factory = session_factory

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        yield
        if engine is not None:
            engine.dispose()

    app = FastAPI(
        title="Event Ticket Booking System API",
        version="1.0.0",
        lifespan=lifespan,
    )
    app.state.settings = resolved_settings
    app.state.session_factory = resolved_factory

    app.add_middleware(
        CORSMiddleware,
        allow_origins=resolved_settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.exception_handler(DomainError)
    async def domain_error_handler(_request: Request, exc: DomainError) -> JSONResponse:
        return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})

    @app.get("/api/health", tags=["Health"])
    def health() -> dict[str, str]:
        return {"status": "ok"}

    app.include_router(auth_router)
    return app


app = create_app()
