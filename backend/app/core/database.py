from collections.abc import AsyncGenerator
from typing import Any

from sqlalchemy import text
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase

from app.core.config import get_settings

settings = get_settings()

# Neon pooled endpoints (-pooler) use PgBouncer transaction pooling,
# so disable psycopg3 auto-prepared statements to avoid pool collisions.
connect_args: dict[str, Any] = {}
if "-pooler" in settings.database_url:
    connect_args["prepare_threshold"] = None

engine = create_async_engine(
    settings.database_url,
    echo=settings.environment == "development",
    pool_pre_ping=True,
    pool_recycle=300,
    pool_size=5,
    max_overflow=10,
    connect_args=connect_args,
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    pass


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        yield session


async def check_db_connection() -> dict[str, str]:
    async with engine.connect() as conn:
        result = await conn.execute(
            text("SELECT current_database(), current_user, version()")
        )
        database, user, version = result.one()
    return {
        "database": str(database),
        "user": str(user),
        "version": str(version),
    }
