# Research: MCP Server & Tools Implementation

**Feature**: MCP Server & Tools for Todo Management (Phase III)
**Date**: 2026-02-08
**Status**: Complete

## Technology Decisions

### 1. MCP SDK Selection

**Decision**: Use Official MCP SDK for Python (mcp package)

**Rationale**:
- Official implementation ensures compatibility with MCP protocol specification
- Python-native integration with existing FastAPI backend
- Provides standardized tool definition and registration patterns
- Active maintenance and community support
- Type-safe tool schemas with Pydantic integration

**Alternatives Considered**:
- Custom MCP implementation: Rejected due to maintenance burden and protocol compliance risks
- Third-party MCP libraries: Rejected due to lack of official support and potential breaking changes

**Integration Approach**:
- Install via pip: `mcp` package
- Define tools using MCP's tool decorator pattern
- Register tools with MCP server instance
- Expose tools through FastAPI endpoint for testing

### 2. AI Agent Framework

**Decision**: Use OpenAI Agents SDK (openai-agents-python)

**Rationale**:
- Official SDK from OpenAI with native tool-calling support
- Seamless integration with MCP tools via function calling
- Built-in conversation management and context handling
- Supports streaming responses for real-time chat experience
- Well-documented with production-ready patterns

**Alternatives Considered**:
- LangChain: Rejected due to additional abstraction layer and complexity
- Direct OpenAI API calls: Rejected due to lack of agent orchestration features
- Custom agent implementation: Rejected due to development time and maintenance

**Integration Approach**:
- Install via pip: `openai-agents` package
- Configure agent with system instructions for task management
- Register MCP tools as agent functions
- Handle tool call responses and format conversational replies

### 3. Conversation Storage Strategy

**Decision**: Database-backed conversation history with full message persistence

**Rationale**:
- Enables stateless server architecture (constitution requirement)
- Supports server restarts without context loss
- Allows conversation retrieval across sessions
- Facilitates future features (conversation search, analytics)
- Leverages existing Neon PostgreSQL infrastructure

**Alternatives Considered**:
- In-memory storage: Rejected due to stateless requirement
- File-based storage: Rejected due to scalability and concurrent access issues
- Redis cache: Rejected for MVP; could be added later for performance

**Schema Design**:
- Conversation table: conversation_id, user_id, created_at, updated_at
- Message table: message_id, conversation_id, role (user/assistant), content, created_at
- Foreign key relationship: Message.conversation_id → Conversation.conversation_id

### 4. MCP Server Deployment Model

**Decision**: Embedded MCP server within FastAPI application

**Rationale**:
- Simplifies deployment (single application)
- Shares database connection pool with REST API
- Reuses existing authentication middleware
- No additional infrastructure required
- Easier local development and testing

**Alternatives Considered**:
- Standalone MCP server process: Rejected due to deployment complexity
- Separate microservice: Rejected due to network latency and auth complexity
- Serverless functions: Rejected due to cold start issues and state management

**Implementation Approach**:
- Create `/backend/src/mcp_server/` module
- Initialize MCP server in FastAPI startup
- Expose tools via `/api/v1/mcp/tools` endpoint for testing
- Chat endpoint at `/api/v1/chat/{user_id}` uses MCP tools internally

### 5. Tool Design Patterns

**Decision**: Thin tool wrappers around existing TaskService methods

**Rationale**:
- Reuses existing business logic and validation
- Maintains single source of truth for task operations
- Ensures consistency between REST API and MCP tools
- Simplifies testing (test TaskService once)
- Reduces code duplication

**Tool Signatures**:
- `add_task(title: str, description: str = None) -> dict`
- `list_tasks(completed: bool = None, limit: int = 50) -> list[dict]`
- `complete_task(task_id: int) -> dict`
- `delete_task(task_id: int) -> dict`
- `update_task(task_id: int, title: str = None, description: str = None) -> dict`

**User Context Injection**:
- Tools receive user_id from agent context (set during chat endpoint processing)
- Each tool validates user_id before calling TaskService
- Enforces user isolation at tool level

### 6. Natural Language Understanding Strategy

**Decision**: Rely on OpenAI model's native tool-calling capabilities

**Rationale**:
- GPT-4 and newer models have strong tool selection abilities
- No custom NLU training required
- System instructions guide tool usage patterns
- Reduces complexity and maintenance

**System Instructions Template**:
```
You are a helpful task management assistant. You help users manage their todo list through natural conversation.

Available tools:
- add_task: Create a new task
- list_tasks: Show tasks (optionally filter by completion status)
- complete_task: Mark a task as done
- delete_task: Remove a task
- update_task: Modify task details

Guidelines:
- Be conversational and friendly
- Confirm actions taken (e.g., "I've added 'buy milk' to your tasks")
- Ask for clarification when intent is ambiguous
- Provide helpful summaries when listing tasks
```

### 7. Error Handling Strategy

**Decision**: Conversational error messages with graceful degradation

**Rationale**:
- Maintains chat-like user experience
- Provides actionable feedback
- Prevents technical error exposure
- Aligns with conversational interface paradigm

**Error Categories**:
- Tool execution errors: "I couldn't complete that action. [Reason]"
- Authentication errors: "I need you to sign in first."
- Not found errors: "I couldn't find that task. Could you check the task ID?"
- Validation errors: "That doesn't look quite right. [Specific issue]"

## Dependencies & Installation

### New Dependencies
```
mcp==0.9.0                    # Official MCP SDK
openai-agents==0.1.0          # OpenAI Agents SDK
openai==1.12.0                # OpenAI API client
```

### Existing Dependencies (Reused)
- fastapi==0.104.1
- sqlmodel==0.0.16
- python-jose[cryptography]==3.3.0
- alembic==1.13.1

## Integration Points with Phase II

### 1. Authentication
- **Reuse**: `get_current_user_id()` from `src/api/deps.py`
- **Integration**: Chat endpoint uses same JWT verification
- **User Context**: Extract user_id from JWT, pass to agent context

### 2. Database
- **Reuse**: `get_session()` from `src/core/database.py`
- **Extension**: Add Conversation and Message models
- **Migration**: Create alembic migration for new tables

### 3. Task Operations
- **Reuse**: `TaskService` from `src/services/task_service.py`
- **Integration**: MCP tools call TaskService methods
- **Validation**: Leverage existing TaskCreate, TaskUpdate schemas

### 4. API Structure
- **Existing**: `/api/v1/tasks/*` (REST endpoints)
- **New**: `/api/v1/chat/{user_id}` (chat endpoint)
- **New**: `/api/v1/mcp/tools` (tool inspection endpoint)

## Testing Strategy

### 1. Unit Tests
- Test each MCP tool independently with mock database
- Test conversation storage and retrieval
- Test user isolation enforcement

### 2. Integration Tests
- Test agent + tool integration with real OpenAI API
- Test chat endpoint with conversation persistence
- Test JWT authentication on chat endpoint

### 3. End-to-End Tests
- Test complete conversation flows
- Test server restart scenario (verify state persistence)
- Test concurrent requests from multiple users

## Risk Mitigation

### Risk 1: OpenAI API Rate Limits
- **Mitigation**: Implement request queuing and retry logic
- **Fallback**: Return friendly error message to user

### Risk 2: Conversation History Growth
- **Mitigation**: Implement pagination for history retrieval
- **Future**: Add conversation summarization for long threads

### Risk 3: Tool Call Failures
- **Mitigation**: Wrap tool calls in try-except with conversational error messages
- **Logging**: Log all tool failures for debugging

### Risk 4: User Isolation Breach
- **Mitigation**: Validate user_id at tool level before TaskService calls
- **Testing**: Dedicated security tests for cross-user access attempts
