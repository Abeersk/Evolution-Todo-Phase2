from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./todo.db"  # Default for development
    SECRET_KEY: str = "09d25e094faa6ca2556c818166b7a9563b93f7099f6f0f4caa6cf63b88e8d3e7"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    BETTER_AUTH_SECRET: str = "better-auth-secret-key-change-in-production"
    OPENAI_API_KEY: str = ""  # Phase III: OpenAI API key for MCP server
    MODEL_NAME: str= "gemini-2.5-flash"
    MCP_SERVER_URL: str= "http://localhost:8001/api/v1/mcp"

    class Config:
        env_file = ".env"
        extra = "allow"  # Ignore extra fields in .env that aren't defined in Settings


settings = Settings()


