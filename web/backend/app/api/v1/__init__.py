"""API v1 router configuration."""
from fastapi import APIRouter
from .fingerprint import router as fingerprint_router

api_router = APIRouter()
api_router.include_router(fingerprint_router)

__all__ = ["api_router"]
