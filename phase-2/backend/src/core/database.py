from sqlmodel import create_engine, Session
from typing import Generator
from .config import settings


# Create the database engine
engine = create_engine(
    settings.DATABASE_URL,
    echo=True,  # Set to True for SQL query logging
    pool_pre_ping=True,  # Verify connections before use
)


def get_session() -> Generator[Session, None, None]:
    """Dependency to get database session"""
    with Session(engine) as session:
        yield session