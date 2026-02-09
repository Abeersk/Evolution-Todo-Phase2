from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

def create_minimal_app() -> FastAPI:
    app = FastAPI(title="Test App")

    # Add CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/")
    def read_root():
        return {"message": "Server is running"}

    @app.get("/health")
    def health_check():
        return {"status": "healthy", "message": "Test server is running"}

    return app

app = create_minimal_app()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)