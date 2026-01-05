from fastapi import APIRouter
from app.api.api_v1.endpoints import compliance

api_router = APIRouter()
api_router.include_router(compliance.router, prefix="/compliance", tags=["compliance"])
