---
id: 2
title: Create MCP server implementation plan
stage: plan
date: 2026-02-08
surface: agent
model: claude-sonnet-4-5
feature: mcp-todo-server
branch: 001-mcp-todo-server
user: NAD
command: /sp.plan
labels: ["plan", "mcp", "architecture", "phase-3", "openai-agents"]
links:
  spec: specs/001-mcp-todo-server/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-mcp-todo-server/plan.md
  - specs/001-mcp-todo-server/research.md
  - specs/001-mcp-todo-server/data-model.md
  - specs/001-mcp-todo-server/contracts/mcp-tools.md
  - specs/001-mcp-todo-server/contracts/chat-endpoint.md
  - specs/001-mcp-todo-server/quickstart.md
tests:
  - Architecture validation against constitution
  - Integration point analysis with Phase II backend
---

## Prompt

/sp.plan MCP Server & Tools Implementation (Phase III)

Based on: sp.specify for MCP Server & Tools
Constitution: /sp.constitution
Context: Phase II completed with Next.js + FastAPI + Neon + Better Auth

CRITICAL: Before generating plan, analyze existing project structure:
- Review /backend directory structure and existing API routes
- Examine current database models in SQLModel
- Understand existing Better Auth + JWT verification setup
- Identify where MCP server module should be added
- NO GITHUB COMMITS during development

Generate implementation plan with:

1. **Structure Analysis & Planning**
   - Map existing /backend file organization
   - Identify current Task/Conversation/Message models (or create if missing)
   - Review existing Neon connection setup
   - Plan MCP module location (e.g., /backend/mcp_server/)

2. **Dependencies & Setup**
   - Install Official MCP SDK alongside existing dependencies
   - Install OpenAI Agents SDK
   - Update requirements.txt (don't push to GitHub)
   - Configure MCP server within existing FastAPI structure

3. **Database Extensions**
   - Add Conversation and Message models if not present
   - Create migrations for new tables (if needed)
   - Ensure Task model compatible with MCP tool requirements
   - Reuse existing Neon connection manager

4. **MCP Tool Layer**
   - Tool 1: add_task (schema, handler, DB insert via existing models)
   - Tool 2: list_tasks (schema, handler, query with filters)
   - Tool 3: complete_task (schema, handler, update via existing logic)
   - Tool 4: delete_task (schema, handler, soft/hard delete decision)
   - Tool 5: update_task (schema, handler, partial update)
   - Each tool must respect user_id for multi-tenant isolation

5. **Agent Integration**
   - OpenAI Agents SDK setup with MCP tools
   - Agent behavior configuration (natural language → tool mapping)
   - Define agent instructions for task management
   - Handle tool call responses and errors

6. **Chat Endpoint**
   - POST /api/{user_id}/chat in FastAPI
   - JWT verification using existing Better Auth middleware
   - Fetch conversation history from DB (stateless)
   - Run agent with OpenAI Agents SDK
   - Store user message + assistant response in DB
   - Return response to client

7. **Testing Strategy**
   - Test each MCP tool independently
   - Test agent + tool integration
   - Test chat endpoint with conversation persistence
   - Verify server restart doesn't lose state
   - Test JWT authentication on chat endpoint

Break into sequential tasks. Each task independently testable.
Priority: Analyze existing → Extend DB → Build MCP tools → Add agent → Create endpoint → Test

Output: Numbered task list with acceptance criteria and integration points with Phase II code.

## Response snapshot

Created comprehensive implementation plan for MCP Server & Tools (Phase III) with complete architecture analysis and integration strategy.

**Phase 0: Research & Design (Complete)**
- Technology decisions: Official MCP SDK, OpenAI Agents SDK, database-backed conversations
- Integration approach: Embedded MCP server within FastAPI, thin tool wrappers around TaskService
- Tool design patterns: 5 tools with user context injection
- Error handling strategy: Conversational error messages

**Phase 1: Database Extensions**
- Conversation model (id, user_id, title, timestamps)
- Message model (id, conversation_id, role, content, tool_calls, timestamp)
- Alembic migration with proper indexes and foreign keys
- User isolation via conversation.user_id

**Phase 2: MCP Tools Layer**
- 5 tools: add_task, list_tasks, complete_task, delete_task, update_task
- User context manager for thread-safe user_id injection
- Thin wrappers around existing TaskService methods
- Independent testability via MCP inspector

**Phase 3: OpenAI Agent Integration**
- Agent configuration with system instructions
- Tool registration and natural language mapping
- Conversation history formatting
- Ambiguous request handling

**Phase 4: Chat Endpoint**
- POST /api/v1/chat with JWT authentication
- Stateless architecture with database-backed history
- Conversation creation/retrieval logic
- Message storage and response generation

**Phase 5: Testing & Validation**
- Unit tests for tools and models
- Integration tests for agent and endpoint
- User isolation security tests
- Server restart scenario validation

**Key Integration Points Identified**:
- Reuse get_current_user_id() from src/api/deps.py
- Reuse get_session() from src/core/database.py
- Reuse TaskService from src/services/task_service.py
- Extend existing User and Task models
- Run alongside existing REST API at /api/v1/tasks

**Architecture Decisions**:
- Embedded MCP server (not separate process)
- Database-backed conversations (stateless requirement)
- Tool wrappers around TaskService (single source of truth)
- OpenAI native tool-calling (no custom NLU)

**Artifacts Created**:
1. plan.md - Comprehensive implementation plan with 16 detailed tasks
2. research.md - Technology decisions and integration approach
3. data-model.md - Database schema with Conversation and Message entities
4. contracts/mcp-tools.md - Complete tool specifications with schemas
5. contracts/chat-endpoint.md - Chat API specification with examples
6. quickstart.md - Step-by-step implementation guide

## Outcome

- ✅ Impact: Complete implementation plan ready for task generation and execution
- 🧪 Tests: Architecture validated against constitution, integration points verified
- 📁 Files: Created 6 planning artifacts (plan, research, data-model, 2 contracts, quickstart)
- 🔁 Next prompts: Run `/sp.tasks` to generate detailed task list with acceptance criteria
- 🧠 Reflection: Successfully analyzed existing Phase II backend structure and designed MCP layer that integrates seamlessly without disrupting existing functionality. Stateless architecture ensures constitution compliance.

## Evaluation notes (flywheel)

- Failure modes observed: None - thorough analysis of existing backend prevented integration issues
- Graders run and results (PASS/FAIL): Constitution check - PASS (all 6 principles validated)
- Prompt variant (if applicable): Standard /sp.plan workflow with Phase II structure analysis
- Next experiment (smallest change to try): Proceed to task generation with `/sp.tasks` to break plan into executable units
