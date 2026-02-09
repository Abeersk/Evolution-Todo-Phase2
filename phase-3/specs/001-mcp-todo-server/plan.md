# Implementation Plan: MCP Server & Tools for Todo Management

**Feature**: MCP Server & Tools for Todo Management (Phase III)
**Branch**: `001-mcp-todo-server`
**Created**: 2026-02-08
**Status**: Ready for Implementation

## Executive Summary

This plan outlines the implementation of a conversational AI layer for the Todo application using MCP (Model Context Protocol) tools and OpenAI Agents SDK. The implementation adds natural language task management capabilities while maintaining the existing REST API and ensuring stateless, database-backed architecture.

**Key Deliverables**:
- 5 MCP tools for task operations (add, list, complete, delete, update)
- Stateless chat endpoint with conversation persistence
- OpenAI agent integration with tool-calling capabilities
- Database extensions for conversation storage
- Independent tool testing capability

## Technical Context

### Existing Architecture (Phase II)

**Backend Structure**:
```
backend/
├── main.py                          # FastAPI app entry point
├── src/
│   ├── api/
│   │   ├── deps.py                  # JWT auth dependencies
│   │   └── v1/
│   │       ├── auth.py              # Auth endpoints
│   │       ├── tasks.py             # Task CRUD endpoints
│   │       └── router.py            # API router
│   ├── core/
│   │   ├── config.py                # Settings
│   │   ├── database.py              # DB connection (get_session)
│   │   └── security.py              # JWT utilities
│   ├── models/
│   │   ├── user.py                  # User model
│   │   └── task.py                  # Task model
│   └── services/
│       ├── auth_service.py          # Auth business logic
│       └── task_service.py          # Task business logic
```

**Key Integration Points**:
- **Authentication**: `get_current_user_id()` in `src/api/deps.py` extracts user_id from JWT
- **Database**: `get_session()` in `src/core/database.py` provides SQLModel session
- **Task Operations**: `TaskService` in `src/services/task_service.py` handles all task CRUD
- **Models**: Task and User models already defined with proper validation

**Current Dependencies**:
- fastapi==0.104.1
- sqlmodel==0.0.16
- python-jose[cryptography]==3.3.0
- alembic==1.13.1
- Neon PostgreSQL (connection string in .env)

### New Architecture Components

**MCP Server Module** (New):
```
backend/src/mcp_server/
├── __init__.py
├── tools.py                         # MCP tool definitions
├── agent.py                         # OpenAI agent configuration
└── context.py                       # User context management
```

**Conversation Models** (New):
```
backend/src/models/
├── conversation.py                  # Conversation model
└── message.py                       # Message model
```

**Chat Endpoint** (New):
```
backend/src/api/v1/
└── chat.py                          # Chat endpoint
```

**New Dependencies**:
- mcp==0.9.0 (Official MCP SDK)
- openai-agents==0.1.0 (OpenAI Agents SDK)
- openai==1.12.0 (OpenAI API client)

## Constitution Check

### Alignment with Core Principles

✅ **Stateless Architecture**: All conversation history stored in database, no in-memory state
✅ **MCP-First Design**: All task operations exposed as 5 MCP tools
✅ **Natural Language Focus**: Chat endpoint provides conversational interface
✅ **Separation of Concerns**: MCP server, agent, and chat endpoint are distinct modules
✅ **Spec-Driven Development**: Implementation follows detailed specification
✅ **Local Development Only**: No GitHub pushes during development

### Technology Stack Compliance

✅ **Backend**: Python FastAPI (existing)
✅ **AI**: OpenAI Agents SDK (as specified)
✅ **MCP**: Official MCP SDK for Python (as specified)
✅ **ORM**: SQLModel (existing)
✅ **Database**: Neon Serverless PostgreSQL (existing)
✅ **Auth**: Better Auth JWT (existing)

### Success Criteria Validation

✅ **SC-001**: Chat endpoint designed for <10 second task creation
✅ **SC-002**: Tool schemas support 90%+ command interpretation
✅ **SC-003**: Tools independently testable via MCP inspector
✅ **SC-004**: Database-backed conversation enables server restarts
✅ **SC-005**: Architecture supports <3 second response times
✅ **SC-006**: User isolation enforced at tool level
✅ **SC-007**: MCP server runs alongside existing REST API
✅ **SC-008**: Stateless design supports concurrent requests
✅ **SC-009**: Conversation history persisted in database
✅ **SC-010**: OpenAI agent handles tool mapping

## Architecture Overview

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                         Client                               │
│                    (Frontend - Phase IV)                     │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP + JWT
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    FastAPI Backend                           │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Existing REST API (/api/v1/tasks)                   │   │
│  │  - GET /tasks, POST /tasks, PUT /tasks/{id}, etc.    │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  New Chat Endpoint (/api/v1/chat)                    │   │
│  │  - POST /chat (natural language messages)            │   │
│  └────────────────┬─────────────────────────────────────┘   │
│                   │                                           │
│                   ▼                                           │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  OpenAI Agent (agent.py)                             │   │
│  │  - System instructions                               │   │
│  │  - Conversation history                              │   │
│  │  - Tool calling                                      │   │
│  └────────────────┬─────────────────────────────────────┘   │
│                   │                                           │
│                   ▼                                           │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  MCP Tools (tools.py)                                │   │
│  │  - add_task, list_tasks, complete_task               │   │
│  │  - delete_task, update_task                          │   │
│  └────────────────┬─────────────────────────────────────┘   │
│                   │                                           │
│                   ▼                                           │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  TaskService (existing)                              │   │
│  │  - Business logic for task operations                │   │
│  └────────────────┬─────────────────────────────────────┘   │
└───────────────────┼─────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│              Neon PostgreSQL Database                        │
│  - User table (existing)                                     │
│  - Task table (existing)                                     │
│  - Conversation table (new)                                  │
│  - Message table (new)                                       │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow: Chat Request

```
1. Client sends message → POST /api/v1/chat
2. Chat endpoint validates JWT → extracts user_id
3. Load conversation history from database (if conversation_id provided)
4. Pass message + history to OpenAI agent
5. Agent analyzes intent → calls appropriate MCP tool(s)
6. MCP tool → TaskService → Database operation
7. Tool returns result to agent
8. Agent generates conversational response
9. Store user message + assistant response in database
10. Return response to client
```

### User Isolation Flow

```
JWT Token → user_id extraction → Agent context → Tool execution → TaskService (user_id filter)
```

Every tool call includes user_id from JWT, ensuring users only access their own data.

## Implementation Phases

### Phase 0: Research & Design ✅ COMPLETE

**Artifacts Created**:
- [research.md](./research.md) - Technology decisions and integration approach
- [data-model.md](./data-model.md) - Database schema extensions
- [contracts/mcp-tools.md](./contracts/mcp-tools.md) - Tool specifications
- [contracts/chat-endpoint.md](./contracts/chat-endpoint.md) - API specification

### Phase 1: Database Extensions

**Goal**: Add Conversation and Message models to support conversation persistence.

**Tasks**:
1. Create Conversation model in `src/models/conversation.py`
2. Create Message model in `src/models/message.py`
3. Create Alembic migration for new tables
4. Run migration on local database
5. Test conversation and message CRUD operations

**Acceptance Criteria**:
- Conversation table exists with proper foreign keys
- Message table exists with proper foreign keys
- Can create conversation and add messages
- User isolation enforced (conversation.user_id)

### Phase 2: MCP Tools Layer

**Goal**: Implement 5 MCP tools that wrap existing TaskService methods.

**Tasks**:
1. Install MCP SDK: `pip install mcp==0.9.0`
2. Create `src/mcp_server/` module structure
3. Implement `add_task` tool in `tools.py`
4. Implement `list_tasks` tool in `tools.py`
5. Implement `complete_task` tool in `tools.py`
6. Implement `delete_task` tool in `tools.py`
7. Implement `update_task` tool in `tools.py`
8. Create user context manager in `context.py`
9. Test each tool independently

**Acceptance Criteria**:
- All 5 tools defined with proper schemas
- Tools call TaskService methods correctly
- User isolation enforced (user_id from context)
- Tools return proper error messages
- Tools testable via MCP inspector

### Phase 3: OpenAI Agent Integration

**Goal**: Configure OpenAI agent to use MCP tools for natural language processing.

**Tasks**:
1. Install OpenAI dependencies: `pip install openai-agents==0.1.0 openai==1.12.0`
2. Create agent configuration in `src/mcp_server/agent.py`
3. Define system instructions for task management
4. Register MCP tools with agent
5. Implement conversation history formatting
6. Test agent with sample messages

**Acceptance Criteria**:
- Agent correctly interprets natural language commands
- Agent calls appropriate tools based on intent
- Agent generates conversational responses
- Agent handles ambiguous requests gracefully
- Conversation history properly formatted

### Phase 4: Chat Endpoint

**Goal**: Create stateless chat endpoint that processes messages and persists conversations.

**Tasks**:
1. Create chat endpoint in `src/api/v1/chat.py`
2. Implement JWT authentication using existing `get_current_user_id`
3. Implement conversation creation/retrieval logic
4. Implement message storage logic
5. Integrate OpenAI agent processing
6. Add error handling and validation
7. Update API router to include chat endpoint

**Acceptance Criteria**:
- POST /api/v1/chat endpoint functional
- JWT authentication required and working
- New conversations created automatically
- Existing conversations retrieved correctly
- Messages stored in database
- Conversational responses returned
- Error handling for all edge cases

### Phase 5: Testing & Validation

**Goal**: Comprehensive testing of all components and integration points.

**Tasks**:
1. Unit test each MCP tool
2. Unit test conversation/message models
3. Integration test agent + tools
4. Integration test chat endpoint
5. Test user isolation (cross-user access attempts)
6. Test server restart scenario (verify state persistence)
7. Test concurrent requests
8. Performance testing (response times)

**Acceptance Criteria**:
- All unit tests pass
- All integration tests pass
- User isolation verified (no cross-user access)
- Server restart doesn't lose conversations
- Concurrent requests handled correctly
- Response times meet targets (<3 seconds)

## Detailed Task Breakdown

### Task 1: Create Conversation Model

**File**: `backend/src/models/conversation.py`

**Implementation**:
```python
from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime
import uuid

class Conversation(SQLModel, table=True):
    id: Optional[uuid.UUID] = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: uuid.UUID = Field(foreign_key="user.id", nullable=False)
    title: Optional[str] = Field(default=None, max_length=255)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
```

**Acceptance Criteria**:
- Model defined with all required fields
- Foreign key to User table
- Timestamps auto-populated
- Can be imported and used in migrations

**Integration Points**:
- References existing User model
- Used by Message model (foreign key)
- Used by chat endpoint for conversation management

---

### Task 2: Create Message Model

**File**: `backend/src/models/message.py`

**Implementation**:
```python
from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime
import uuid

class Message(SQLModel, table=True):
    id: Optional[uuid.UUID] = Field(default_factory=uuid.uuid4, primary_key=True)
    conversation_id: uuid.UUID = Field(foreign_key="conversation.id", nullable=False)
    role: str = Field(nullable=False)  # "user" or "assistant"
    content: str = Field(nullable=False)
    tool_calls: Optional[str] = Field(default=None)  # JSON string
    created_at: datetime = Field(default_factory=datetime.utcnow)
```

**Acceptance Criteria**:
- Model defined with all required fields
- Foreign key to Conversation table
- Role validation (user/assistant)
- Can store tool_calls as JSON string

**Integration Points**:
- References Conversation model
- Used by chat endpoint for message storage

---

### Task 3: Create Database Migration

**File**: `backend/alembic/versions/002_add_conversation_tables.py`

**Command**: `alembic revision -m "Add conversation and message tables"`

**Implementation**: See data-model.md for SQL

**Acceptance Criteria**:
- Migration file created
- Up migration creates tables with indexes
- Down migration drops tables
- Migration runs successfully: `alembic upgrade head`

**Integration Points**:
- Uses existing Alembic configuration
- Connects to existing Neon database

---

### Task 4: Implement add_task Tool

**File**: `backend/src/mcp_server/tools.py`

**Implementation**:
```python
from mcp import Tool
from ..services.task_service import TaskService
from .context import get_user_context

@Tool(
    name="add_task",
    description="Create a new task for the user",
    parameters={
        "title": {"type": "string", "description": "Task title"},
        "description": {"type": "string", "description": "Task description", "optional": True}
    }
)
def add_task(title: str, description: str = None):
    user_id = get_user_context()
    task = TaskService.create_task(session, TaskCreate(title=title, description=description), user_id)
    return task.dict()
```

**Acceptance Criteria**:
- Tool registered with MCP
- Calls TaskService.create_task
- Returns task data as dict
- User isolation enforced
- Error handling for validation failures

**Integration Points**:
- Uses existing TaskService
- Uses existing TaskCreate schema
- Requires user context from agent

---

### Task 5-8: Implement Remaining Tools

**Files**: Same as Task 4 (`backend/src/mcp_server/tools.py`)

**Tools**:
- `list_tasks`: Calls TaskService.get_user_tasks
- `complete_task`: Calls TaskService.toggle_task_completion
- `delete_task`: Calls TaskService.delete_task
- `update_task`: Calls TaskService.update_task

**Acceptance Criteria** (each tool):
- Tool registered with MCP
- Proper parameter schema
- Calls appropriate TaskService method
- User isolation enforced
- Error handling

**Integration Points**:
- All use existing TaskService methods
- All require user context

---

### Task 9: Create User Context Manager

**File**: `backend/src/mcp_server/context.py`

**Implementation**:
```python
from contextvars import ContextVar

_user_context: ContextVar[str] = ContextVar('user_context')

def set_user_context(user_id: str):
    _user_context.set(user_id)

def get_user_context() -> str:
    return _user_context.get()
```

**Acceptance Criteria**:
- Context variable for user_id
- Thread-safe context management
- Can set and get user_id

**Integration Points**:
- Used by all MCP tools
- Set by chat endpoint before agent processing

---

### Task 10: Configure OpenAI Agent

**File**: `backend/src/mcp_server/agent.py`

**Implementation**:
```python
from openai_agents import Agent
from .tools import add_task, list_tasks, complete_task, delete_task, update_task

SYSTEM_INSTRUCTIONS = """
You are a helpful task management assistant...
[See research.md for full instructions]
"""

agent = Agent(
    name="TaskAssistant",
    instructions=SYSTEM_INSTRUCTIONS,
    tools=[add_task, list_tasks, complete_task, delete_task, update_task]
)
```

**Acceptance Criteria**:
- Agent configured with system instructions
- All 5 tools registered
- Agent can process messages
- Agent returns conversational responses

**Integration Points**:
- Uses MCP tools from tools.py
- Used by chat endpoint

---

### Task 11: Implement Chat Endpoint

**File**: `backend/src/api/v1/chat.py`

**Implementation**: See contracts/chat-endpoint.md for full specification

**Key Functions**:
- `POST /chat`: Main endpoint
- `get_or_create_conversation()`: Conversation management
- `load_conversation_history()`: History retrieval
- `store_messages()`: Message persistence

**Acceptance Criteria**:
- Endpoint accepts POST requests
- JWT authentication required
- Conversation created/retrieved correctly
- History loaded from database
- Agent processes message
- Response stored in database
- Conversational response returned

**Integration Points**:
- Uses `get_current_user_id` from deps.py
- Uses Conversation and Message models
- Uses OpenAI agent from agent.py
- Uses `set_user_context` for tool isolation

---

### Task 12-16: Testing Tasks

**Files**: `backend/tests/test_mcp_tools.py`, `backend/tests/test_chat_endpoint.py`, etc.

**Test Categories**:
- Unit tests for each tool
- Unit tests for models
- Integration tests for agent
- Integration tests for chat endpoint
- Security tests for user isolation

**Acceptance Criteria**:
- All tests pass
- Code coverage > 80%
- User isolation verified
- Server restart scenario tested

## Risk Management

### Risk 1: OpenAI API Availability
**Impact**: High
**Mitigation**: Implement retry logic with exponential backoff
**Fallback**: Return friendly error message to user

### Risk 2: Conversation History Size
**Impact**: Medium
**Mitigation**: Limit history to last 50 messages
**Future**: Implement conversation summarization

### Risk 3: Tool Call Failures
**Impact**: Medium
**Mitigation**: Wrap all tool calls in try-except with logging
**Fallback**: Agent returns conversational error message

### Risk 4: Database Connection Issues
**Impact**: High
**Mitigation**: Use connection pooling, implement health checks
**Fallback**: Return 503 Service Unavailable

## Dependencies & Prerequisites

### External Dependencies
- OpenAI API key (required for agent)
- Neon PostgreSQL database (existing)
- Python 3.11+ (existing)

### Internal Dependencies
- Phase II backend must be functional
- Existing Task and User models
- Existing authentication system
- Existing database connection

## Deployment Notes

### Local Development
1. Install new dependencies: `pip install -r requirements.txt`
2. Set OpenAI API key in `.env`: `OPENAI_API_KEY=sk-...`
3. Run migrations: `alembic upgrade head`
4. Start server: `uvicorn main:app --reload`
5. Test chat endpoint: `POST http://localhost:8000/api/v1/chat`

### Environment Variables
```
# Existing
DATABASE_URL=postgresql://...
SECRET_KEY=...
ALGORITHM=HS256

# New
OPENAI_API_KEY=sk-...
```

### No GitHub Pushes
- All development stays local
- Manual push to different repo later
- Judge will review process and prompts

## Success Metrics

### Functional Metrics
- ✅ All 5 MCP tools functional
- ✅ Chat endpoint returns responses
- ✅ Conversations persisted in database
- ✅ User isolation enforced
- ✅ Server restarts don't lose state

### Performance Metrics
- Response time < 3 seconds (p95)
- Support 50+ concurrent users
- Database queries optimized with indexes

### Quality Metrics
- Test coverage > 80%
- No security vulnerabilities
- Error handling for all edge cases
- Conversational responses user-friendly

## Next Steps

After plan approval:
1. Run `/sp.tasks` to generate detailed task list
2. Begin implementation with Phase 1 (Database Extensions)
3. Test each phase before proceeding to next
4. Create PHR for each major milestone
5. Document any deviations from plan

## References

- [Specification](./spec.md)
- [Research](./research.md)
- [Data Model](./data-model.md)
- [MCP Tools Contract](./contracts/mcp-tools.md)
- [Chat Endpoint Contract](./contracts/chat-endpoint.md)
- [Constitution](./.specify/memory/constitution.md)
