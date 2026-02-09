# Quickstart Guide: MCP Server & Tools Implementation

**Feature**: MCP Server & Tools for Todo Management (Phase III)
**Date**: 2026-02-08
**Audience**: Developers implementing this feature

## Overview

This guide provides step-by-step instructions to implement the MCP server and conversational interface for the Todo application. Follow these steps in order for a smooth implementation.

## Prerequisites

- Phase II backend is functional and running
- Python 3.11+ installed
- Neon PostgreSQL database accessible
- OpenAI API key available
- Git branch `001-mcp-todo-server` checked out

## Quick Setup (5 minutes)

### 1. Install Dependencies

```bash
cd backend
pip install mcp==0.9.0 openai-agents==0.1.0 openai==1.12.0
```

### 2. Configure Environment

Add to `backend/.env`:
```bash
OPENAI_API_KEY=sk-your-api-key-here
```

### 3. Verify Existing Setup

```bash
# Test existing backend
python -m pytest tests/

# Verify database connection
python -c "from src.core.database import engine; print('DB connected:', engine)"
```

## Implementation Steps

### Phase 1: Database Extensions (30 minutes)

**Goal**: Add Conversation and Message tables

```bash
# 1. Create model files
touch backend/src/models/conversation.py
touch backend/src/models/message.py

# 2. Implement models (see data-model.md for schemas)

# 3. Create migration
cd backend
alembic revision -m "Add conversation and message tables"

# 4. Edit migration file (see data-model.md for SQL)

# 5. Run migration
alembic upgrade head

# 6. Verify tables created
psql $DATABASE_URL -c "\dt"
```

**Verification**:
```python
# Test in Python REPL
from src.models.conversation import Conversation
from src.models.message import Message
print("Models imported successfully")
```

### Phase 2: MCP Tools Layer (1 hour)

**Goal**: Implement 5 MCP tools

```bash
# 1. Create MCP server module
mkdir -p backend/src/mcp_server
touch backend/src/mcp_server/__init__.py
touch backend/src/mcp_server/tools.py
touch backend/src/mcp_server/context.py
```

**Implementation Order**:
1. Create `context.py` (user context manager)
2. Implement `add_task` tool in `tools.py`
3. Implement `list_tasks` tool
4. Implement `complete_task` tool
5. Implement `delete_task` tool
6. Implement `update_task` tool

**Verification**:
```bash
# Test tool import
python -c "from src.mcp_server.tools import add_task; print('Tools loaded')"

# Test with MCP inspector (if available)
mcp-inspector list-tools
```

### Phase 3: OpenAI Agent Integration (30 minutes)

**Goal**: Configure agent with tools

```bash
# 1. Create agent configuration
touch backend/src/mcp_server/agent.py

# 2. Implement agent setup (see plan.md Task 10)

# 3. Test agent
python -c "from src.mcp_server.agent import agent; print('Agent configured')"
```

**Verification**:
```python
# Test agent with sample message
from src.mcp_server.agent import agent
response = agent.process("Add a task to test the system")
print(response)
```

### Phase 4: Chat Endpoint (45 minutes)

**Goal**: Create stateless chat API

```bash
# 1. Create chat endpoint
touch backend/src/api/v1/chat.py

# 2. Implement endpoint (see contracts/chat-endpoint.md)

# 3. Update router
# Edit backend/src/api/v1/router.py to include chat router
```

**Verification**:
```bash
# Start server
uvicorn main:app --reload

# Test endpoint (in another terminal)
curl -X POST http://localhost:8000/api/v1/chat \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message": "Add a task to buy milk"}'
```

### Phase 5: Testing (1 hour)

**Goal**: Comprehensive testing

```bash
# 1. Run unit tests
pytest tests/test_mcp_tools.py -v

# 2. Run integration tests
pytest tests/test_chat_endpoint.py -v

# 3. Test user isolation
pytest tests/test_security.py -v

# 4. Test server restart scenario
# Start server, create conversation, restart, continue conversation
```

## Common Issues & Solutions

### Issue 1: OpenAI API Key Not Found
**Error**: `openai.error.AuthenticationError`
**Solution**: Verify `OPENAI_API_KEY` in `.env` file

### Issue 2: Database Connection Failed
**Error**: `sqlalchemy.exc.OperationalError`
**Solution**: Check `DATABASE_URL` in `.env`, verify Neon database is accessible

### Issue 3: Migration Failed
**Error**: `alembic.util.exc.CommandError`
**Solution**: Check migration file syntax, ensure database is accessible

### Issue 4: Tool Not Found
**Error**: `Agent cannot find tool 'add_task'`
**Solution**: Verify tool is registered in `agent.py`, check import statements

### Issue 5: JWT Validation Failed
**Error**: `401 Unauthorized`
**Solution**: Verify JWT token is valid, check `SECRET_KEY` in `.env`

## Testing Checklist

Before marking implementation complete, verify:

- [ ] All 5 MCP tools functional
- [ ] Chat endpoint returns responses
- [ ] Conversations persisted in database
- [ ] User isolation enforced (test with 2 users)
- [ ] Server restart doesn't lose conversations
- [ ] Error handling works (test invalid inputs)
- [ ] Response times < 3 seconds
- [ ] Existing REST API still works

## Example Usage

### Create Task via Chat
```bash
curl -X POST http://localhost:8000/api/v1/chat \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Add a task to finish the report by Friday"
  }'
```

**Expected Response**:
```json
{
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
  "message": "I've added 'finish the report by Friday' to your tasks.",
  "tool_calls": [{"tool": "add_task", "arguments": {"title": "finish the report by Friday"}}],
  "created_at": "2026-02-08T10:00:00Z"
}
```

### List Tasks via Chat
```bash
curl -X POST http://localhost:8000/api/v1/chat \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What tasks do I have?",
    "conversation_id": "550e8400-e29b-41d4-a716-446655440000"
  }'
```

### Complete Task via Chat
```bash
curl -X POST http://localhost:8000/api/v1/chat \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Mark the report task as done",
    "conversation_id": "550e8400-e29b-41d4-a716-446655440000"
  }'
```

## Development Tips

### Tip 1: Use MCP Inspector
```bash
# Install MCP inspector
pip install mcp-inspector

# Test tools independently
mcp-inspector call add_task '{"title": "Test task"}'
```

### Tip 2: Enable Debug Logging
```python
# In main.py
import logging
logging.basicConfig(level=logging.DEBUG)
```

### Tip 3: Test with Multiple Users
```bash
# Create 2 test users
# Get JWT tokens for each
# Verify user A cannot access user B's tasks
```

### Tip 4: Monitor Database
```bash
# Watch conversation table
psql $DATABASE_URL -c "SELECT * FROM conversation ORDER BY updated_at DESC LIMIT 5;"

# Watch message table
psql $DATABASE_URL -c "SELECT * FROM message ORDER BY created_at DESC LIMIT 10;"
```

### Tip 5: Test Server Restart
```bash
# 1. Start server and create conversation
# 2. Note conversation_id
# 3. Stop server (Ctrl+C)
# 4. Start server again
# 5. Continue conversation with same conversation_id
# 6. Verify history is preserved
```

## Performance Optimization

### Database Indexes
Ensure these indexes exist (created by migration):
- `idx_conversation_user_id` on `conversation(user_id)`
- `idx_conversation_user_updated` on `conversation(user_id, updated_at)`
- `idx_message_conversation_id` on `message(conversation_id)`
- `idx_message_conversation_created` on `message(conversation_id, created_at)`

### Connection Pooling
Already configured in `src/core/database.py` via SQLModel engine.

### Response Time Monitoring
```python
# Add timing middleware in main.py
import time
from fastapi import Request

@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    return response
```

## Next Steps

After completing implementation:
1. Run full test suite
2. Verify all acceptance criteria met
3. Document any deviations from plan
4. Create PHR for implementation work
5. Prepare for Phase IV (Frontend integration)

## Support & Resources

- **Specification**: `specs/001-mcp-todo-server/spec.md`
- **Implementation Plan**: `specs/001-mcp-todo-server/plan.md`
- **Data Model**: `specs/001-mcp-todo-server/data-model.md`
- **API Contracts**: `specs/001-mcp-todo-server/contracts/`
- **Research**: `specs/001-mcp-todo-server/research.md`

## Estimated Timeline

- Phase 1 (Database): 30 minutes
- Phase 2 (MCP Tools): 1 hour
- Phase 3 (Agent): 30 minutes
- Phase 4 (Chat Endpoint): 45 minutes
- Phase 5 (Testing): 1 hour

**Total**: ~3.75 hours for core implementation
