from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.api.v1.router import api_router
from src.api.v1.auth import router as auth_router
from src.core.config import settings


def create_app() -> FastAPI:
    app = FastAPI(
        title="Todo Backend API",
        description="Secure, multi-user todo backend system with user-isolated task storage",
        version="1.0.0",
    )

    # Add CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],  # In production, replace with specific origins
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Include API routes
    app.include_router(api_router, prefix="/api/v1", tags=["api-v1"])

    # Include authentication routes
    app.include_router(auth_router, prefix="/api/v1")

    @app.get("/health")
    def health_check():
        return {"status": "healthy", "message": "Todo Backend API is running"}

    return app


app = create_app()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )