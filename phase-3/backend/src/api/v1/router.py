from fastapi import APIRouter
from .tasks import router as tasks_router
from .chat import router as chat_router


api_router = APIRouter()
api_router.include_router(tasks_router)
api_router.include_router(chat_router)