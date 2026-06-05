from fastapi import APIRouter
from api.v1.files import router as file_router

router = APIRouter()

router.include_router(file_router)