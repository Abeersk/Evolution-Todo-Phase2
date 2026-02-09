from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime
import uuid


class Message(SQLModel, table=True):
    """Represents a single message in a conversation (user or assistant)."""

    id: Optional[uuid.UUID] = Field(default_factory=uuid.uuid4, primary_key=True)
    conversation_id: uuid.UUID = Field(foreign_key="conversation.id", nullable=False, index=True)
    role: str = Field(nullable=False)  # "user" or "assistant"
    content: str = Field(nullable=False)
    tool_calls: Optional[str] = Field(default=None)  # JSON string for debugging/audit
    created_at: datetime = Field(default_factory=datetime.utcnow)
