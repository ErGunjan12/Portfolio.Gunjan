import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import inspect
from starlette.middleware.base import BaseHTTPMiddleware

from app.api.admin import router as admin_router
from app.api.public import router as public_router
from app.core.config import get_settings
from app.database.seed import ensure_admin_from_env, seed_portfolio_data
from app.database.session import get_engine, get_session_factory

logger = logging.getLogger(__name__)


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Add baseline HTTP security headers to all API responses."""

    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings = get_settings()
    if settings.DATABASE_URL:
        try:
            engine = get_engine()
            inspector = inspect(engine)
            if inspector.has_table("profile"):
                session_factory = get_session_factory()
                with session_factory() as db:
                    seed_portfolio_data(db)
                    ensure_admin_from_env(db)
            else:
                logger.warning(
                    "Database tables not found. Run 'alembic upgrade head' to apply migrations."
                )
        except Exception as exc:
            logger.warning("Startup database check failed: %s", exc)
    yield


def create_app() -> FastAPI:
    settings = get_settings()

    application = FastAPI(
        title=settings.APP_NAME,
        description=(
            "Full-stack AI Engineer portfolio REST API for Gunjan Nandeshwar. "
            "Powered by FastAPI, SQLAlchemy, Alembic, PostgreSQL, and Supabase Storage."
        ),
        version="1.0.0",
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
    )

    application.add_middleware(SecurityHeadersMiddleware)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "Accept"],
    )

    application.include_router(public_router, prefix=settings.API_V1_PREFIX)
    application.include_router(admin_router, prefix=settings.API_V1_PREFIX)

    @application.get("/", include_in_schema=False)
    def root() -> dict:
        return {
            "service": settings.APP_NAME,
            "docs": "/docs",
            "health": f"{settings.API_V1_PREFIX}/health",
        }

    @application.exception_handler(RuntimeError)
    async def runtime_error_handler(_: Request, exc: RuntimeError) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": str(exc)},
        )

    return application


app = create_app()
