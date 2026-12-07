from functools import lru_cache
from typing import Any, Dict, Generator
from urllib.parse import urlparse

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import get_settings


class Base(DeclarativeBase):
    """Base SQLAlchemy declarative class."""


def get_connect_args(database_url: str) -> Dict[str, Any]:
    """Build driver-specific connect_args for SQLite or remote PostgreSQL (Supabase)."""
    if database_url.startswith("sqlite"):
        return {"check_same_thread": False}

    connect_args: Dict[str, Any] = {}
    parsed = urlparse(database_url)
    host = (parsed.hostname or "").lower()
    query = (parsed.query or "").lower()

    # Supabase PostgreSQL requires SSL for remote connections
    if host not in ("localhost", "127.0.0.1", "::1") and "sslmode=" not in query:
        connect_args["sslmode"] = "require"

    # Supabase Transaction Pooler (port 6543 / pgbouncer) disables psycopg3 prepared statements
    if parsed.port == 6543 or "pooler" in host:
        connect_args["prepare_threshold"] = None

    return connect_args


def build_engine(database_url: str) -> Engine:
    if not database_url:
        raise RuntimeError(
            "DATABASE_URL is not configured. Set DATABASE_URL in backend/.env "
            "(e.g. PostgreSQL from Supabase or Neon) before starting the API."
        )
    connect_args = get_connect_args(database_url)
    engine_kwargs: Dict[str, Any] = {"pool_pre_ping": True}

    if not database_url.startswith("sqlite"):
        engine_kwargs["pool_size"] = 5
        engine_kwargs["max_overflow"] = 10
        engine_kwargs["pool_recycle"] = 300

    return create_engine(database_url, connect_args=connect_args, **engine_kwargs)


@lru_cache
def get_engine() -> Engine:
    settings = get_settings()
    return build_engine(settings.DATABASE_URL)


def get_session_factory() -> sessionmaker[Session]:
    return sessionmaker(autocommit=False, autoflush=False, bind=get_engine())


def get_db() -> Generator[Session, None, None]:
    session_factory = get_session_factory()
    db = session_factory()
    try:
        yield db
    finally:
        db.close()
