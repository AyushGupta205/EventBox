"""FastAPI application factory and global exception handling."""

from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import sessionmaker

from app.api.auth import router as auth_router
from app.api.bookings import router as bookings_router
from app.api.events import router as events_router
from app.config import Settings
from app.database import Base, create_db_engine, create_session_factory
from app.exceptions import DomainError
from app.seed import ensure_admin_from_env, seed_initial_data
import app.models  # noqa: F401  Ensure ORM models are registered before metadata.create_all


def create_app(
    settings: Settings | None = None,
    session_factory: sessionmaker | None = None,
) -> FastAPI:
    """Construct and configure a FastAPI application instance."""
    resolved_settings = settings or Settings()
    resolved_settings.validate_runtime_security()

    @asynccontextmanager
    async def lifespan(app_instance: FastAPI):
        engine = None
        if session_factory is None:
            engine = create_db_engine(resolved_settings.database_url)
            Base.metadata.create_all(bind=engine)
            app_instance.state.session_factory = create_session_factory(engine)
        else:
            app_instance.state.session_factory = session_factory

        if resolved_settings.seed_demo_data:
            seed_db = app_instance.state.session_factory()
            try:
                seed_initial_data(seed_db)
            finally:
                seed_db.close()

        if resolved_settings.admin_email and resolved_settings.admin_password:
            admin_db = app_instance.state.session_factory()
            try:
                ensure_admin_from_env(
                    admin_db,
                    email=resolved_settings.admin_email,
                    password=resolved_settings.admin_password,
                    name=resolved_settings.admin_name,
                )
            finally:
                admin_db.close()

        yield

        if engine is not None:
            engine.dispose()

    app = FastAPI(
        title="Event Ticket Booking System API",
        version="1.0.0",
        lifespan=lifespan,
    )
    app.state.settings = resolved_settings
    if session_factory is not None:
        app.state.session_factory = session_factory

    cors_origin_regex = (resolved_settings.cors_origin_regex or "").strip() or None
    app.add_middleware(
        CORSMiddleware,
        allow_origins=resolved_settings.cors_origins,
        allow_origin_regex=cors_origin_regex,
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
    app.include_router(events_router)
    app.include_router(bookings_router)
    return app


app = create_app()
