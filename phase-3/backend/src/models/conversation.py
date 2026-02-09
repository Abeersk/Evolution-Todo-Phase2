from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime
import uuid


class Conversation(SQLModel, table=True):
    """Represents a conversation thread between a user and the AI assistant."""

    id: Optional[uuid.UUID] = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(foreign_key="user.id", nullable=False, index=True)
    title: Optional[str] = Field(default=None, max_length=255)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
