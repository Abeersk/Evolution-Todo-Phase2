# Data Model: MCP Server & Tools

**Feature**: MCP Server & Tools for Todo Management (Phase III)
**Date**: 2026-02-08
**Status**: Complete

## Overview

This document defines the data model extensions required for Phase III conversational interface. The model adds conversation tracking while reusing existing Task and User entities from Phase II.

## Entity Definitions

### 1. Conversation (New)

**Purpose**: Represents a conversation thread between a user and the AI assistant.

**Attributes**:
- `id` (UUID, Primary Key): Unique identifier for the conversation
- `user_id` (UUID, Foreign Key → User.id): Owner of the conversation
- `title` (String, Optional, max 255): Auto-generated conversation title (e.g., "Task management on 2026-02-08")
- `created_at` (DateTime): Timestamp when conversation started
- `updated_at` (DateTime): Timestamp of last message in conversation

**Relationships**:
- Belongs to one User (user_id → User.id)
- Has many Messages (one-to-many)

**Indexes**:
- Primary: id
- Foreign key: user_id
- Composite: (user_id, updated_at) for efficient user conversation listing

**Validation Rules**:
- user_id must reference existing active user
- created_at cannot be in the future
- updated_at must be >= created_at

**SQLModel Schema**:
```python
class Conversation(SQLModel, table=True):
    id: Optional[UUID] = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: UUID = Field(foreign_key="user.id", nullable=False)
    title: Optional[str] = Field(default=None, max_length=255)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
```

---

### 2. Message (New)

**Purpose**: Represents a single message in a conversation (user or assistant).

**Attributes**:
- `id` (UUID, Primary Key): Unique identifier for the message
- `conversation_id` (UUID, Foreign Key → Conversation.id): Parent conversation
- `role` (Enum: "user" | "assistant"): Message sender
- `content` (Text): Message content (natural language)
- `tool_calls` (JSON, Optional): Tool calls made by assistant (for debugging/audit)
- `created_at` (DateTime): Timestamp when message was created

**Relationships**:
- Belongs to one Conversation (conversation_id → Conversation.id)

**Indexes**:
- Primary: id
- Foreign key: conversation_id
- Composite: (conversation_id, created_at) for efficient message ordering

**Validation Rules**:
- conversation_id must reference existing conversation
- role must be "user" or "assistant"
- content cannot be empty
- created_at cannot be in the future
- tool_calls must be valid JSON if present

**SQLModel Schema**:
```python
class Message(SQLModel, table=True):
    id: Optional[UUID] = Field(default_factory=uuid.uuid4, primary_key=True)
    conversation_id: UUID = Field(foreign_key="conversation.id", nullable=False)
    role: str = Field(nullable=False)  # "user" or "assistant"
    content: str = Field(nullable=False)
    tool_calls: Optional[str] = Field(default=None)  # JSON string
    created_at: datetime = Field(default_factory=datetime.utcnow)
```

---

### 3. Task (Existing - No Changes)

**Purpose**: Represents a todo item.

**Attributes** (from Phase II):
- `id` (Integer, Primary Key)
- `user_id` (String): Owner of the task
- `title` (String, max 255)
- `description` (String, Optional, max 1000)
- `completed` (Boolean, default False)
- `created_at` (DateTime)
- `updated_at` (DateTime)

**Integration with MCP Tools**:
- MCP tools will use existing TaskService methods
- No schema changes required
- User isolation enforced via user_id matching

---

### 4. User (Existing - No Changes)

**Purpose**: Represents an authenticated user.

**Attributes** (from Phase II):
- `id` (UUID, Primary Key)
- `email` (String, unique)
- `name` (String, Optional)
- `hashed_password` (String)
- `created_at` (DateTime)
- `updated_at` (DateTime)
- `is_active` (Boolean)

**Relationships**:
- Has many Tasks (one-to-many)
- Has many Conversations (one-to-many, new)

---

## Entity Relationships Diagram

```
User (existing)
  |
  +-- has many --> Task (existing)
  |
  +-- has many --> Conversation (new)
                      |
                      +-- has many --> Message (new)
```

## Database Migration

### Migration: Add Conversation and Message Tables

**File**: `backend/alembic/versions/002_add_conversation_tables.py`

**Up Migration**:
```sql
-- Create conversation table
CREATE TABLE conversation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    title VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create indexes for conversation
CREATE INDEX idx_conversation_user_id ON conversation(user_id);
CREATE INDEX idx_conversation_user_updated ON conversation(user_id, updated_at DESC);

-- Create message table
CREATE TABLE message (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversation(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    tool_calls TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create indexes for message
CREATE INDEX idx_message_conversation_id ON message(conversation_id);
CREATE INDEX idx_message_conversation_created ON message(conversation_id, created_at ASC);
```

**Down Migration**:
```sql
DROP TABLE IF EXISTS message CASCADE;
DROP TABLE IF EXISTS conversation CASCADE;
```

## Data Access Patterns

### 1. Create New Conversation
```python
conversation = Conversation(user_id=user_id)
session.add(conversation)
session.commit()
session.refresh(conversation)
```

### 2. Add Message to Conversation
```python
message = Message(
    conversation_id=conversation_id,
    role="user",  # or "assistant"
    content=message_content
)
session.add(message)
session.commit()
```

### 3. Retrieve Conversation History
```python
statement = (
    select(Message)
    .where(Message.conversation_id == conversation_id)
    .order_by(Message.created_at.asc())
)
messages = session.exec(statement).all()
```

### 4. List User Conversations
```python
statement = (
    select(Conversation)
    .where(Conversation.user_id == user_id)
    .order_by(Conversation.updated_at.desc())
    .limit(20)
)
conversations = session.exec(statement).all()
```

### 5. Update Conversation Timestamp
```python
conversation.updated_at = datetime.utcnow()
session.add(conversation)
session.commit()
```

## Storage Considerations

### Size Estimates
- Average message: ~200 characters = ~200 bytes
- Average conversation: 10 messages = ~2 KB
- 1000 users × 10 conversations × 10 messages = ~200 MB

### Retention Policy (Future)
- Keep all conversations for active users
- Archive conversations older than 90 days (future enhancement)
- Delete conversations when user is deleted (CASCADE)

### Performance Optimization
- Index on (user_id, updated_at) for fast conversation listing
- Index on (conversation_id, created_at) for fast message retrieval
- Consider partitioning by created_at for large-scale deployments (future)

## Validation & Constraints

### Business Rules
1. User can only access their own conversations
2. Messages must belong to existing conversations
3. Conversation updated_at must reflect latest message timestamp
4. Role must be either "user" or "assistant"
5. Content cannot be empty

### Database Constraints
- Foreign key constraints enforce referential integrity
- CHECK constraint on role field
- NOT NULL constraints on required fields
- CASCADE delete for conversation → messages

## Testing Data

### Sample Conversation
```json
{
  "conversation": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "user_id": "123e4567-e89b-12d3-a456-426614174000",
    "title": "Task management on 2026-02-08",
    "created_at": "2026-02-08T10:00:00Z",
    "updated_at": "2026-02-08T10:05:00Z"
  },
  "messages": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
      "role": "user",
      "content": "Add a task to buy groceries",
      "created_at": "2026-02-08T10:00:00Z"
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440002",
      "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
      "role": "assistant",
      "content": "I've added 'buy groceries' to your tasks.",
      "tool_calls": "[{\"name\": \"add_task\", \"args\": {\"title\": \"buy groceries\"}}]",
      "created_at": "2026-02-08T10:00:05Z"
    }
  ]
}
```
