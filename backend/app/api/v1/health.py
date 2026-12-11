import asyncio
import logging

from fastapi import APIRouter, HTTPException, status

from app.core.config import get_settings
from app.core.database import check_db_connection
from app.core.storage import check_storage_connection

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/health")
async def health_check() -> dict[str, str]:
    settings = get_settings()
    return {
        "status": "ok",
        "service": settings.app_name,
        "environment": settings.environment,
    }


@router.get("/health/db")
async def database_health_check() -> dict[str, str]:
    try:
        info = await check_db_connection()
    except Exception as exc:
        logger.exception("Database health check failed")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection failed",
        ) from exc

    return {
        "status": "ok",
        "database": info["database"],
        "user": info["user"],
        "version": info["version"],
    }


@router.get("/health/storage")
async def storage_health_check() -> dict[str, str]:
    try:
        info = await asyncio.to_thread(check_storage_connection)
    except Exception as exc:
        logger.exception("Storage health check failed")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Storage connection failed",
        ) from exc

    return {
        "status": "ok",
        "bucket": info["bucket"],
        "region": info["region"],
    }
