from fastapi import APIRouter

from app.api.v1.auth import router as auth_router
from app.api.v1.health import router as health_router
from app.api.v1.integrations import router as integrations_router
from app.api.v1.portfolios import router as portfolios_router
from app.api.v1.uploads import router as uploads_router

api_router = APIRouter()
api_router.include_router(health_router, tags=["health"])
api_router.include_router(auth_router, prefix="/auth", tags=["auth"])
api_router.include_router(portfolios_router, prefix="/portfolios", tags=["portfolios"])
api_router.include_router(uploads_router, prefix="/uploads", tags=["uploads"])
api_router.include_router(
    integrations_router, prefix="/integrations", tags=["integrations"]
)
