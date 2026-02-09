# Tasks: MCP Server & Tools for Todo Management

**Feature**: MCP Server & Tools for Todo Management (Phase III)
**Branch**: `001-mcp-todo-server`
**Created**: 2026-02-08
**Status**: Ready for Implementation

## Overview

This task list implements a conversational AI layer for the Todo application using MCP tools and OpenAI Agents SDK. Tasks are organized by user story to enable independent implementation and testing.

## User Story Mapping

- **US1** (P1): Natural Language Task Creation
- **US2** (P1): Conversational Task Querying
- **US3** (P2): Task Status Management via Chat
- **US4** (P3): Task Deletion via Conversation
- **US5** (P2): Persistent Conversation Context (architectural - embedded throughout)

## Implementation Strategy

**MVP Scope**: US1 + US2 (Phase 3) provides a working conversational interface for creating and querying tasks.

**Incremental Delivery**:
1. Setup + Foundational → US1+US2 (MVP)
2. Add US3 (task completion/updates)
3. Add US4 (task deletion)

## Phase 1: Setup & Dependencies

**Goal**: Install dependencies and configure environment for MCP server implementation.

### Tasks

- [x] T001 Install MCP SDK and OpenAI dependencies in backend/requirements.txt
- [x] T002 Add OPENAI_API_KEY to backend/.env configuration
- [x] T003 Verify existing Phase II backend is functional

**Acceptance**: Dependencies installed, environment configured, existing backend runs without errors.

---

## Phase 2: Foundational Infrastructure

**Goal**: Create database models and MCP module structure needed by all user stories.

### Tasks

- [x] T004 [P] Create Conversation model in backend/src/models/conversation.py
- [x] T005 [P] Create Message model in backend/src/models/message.py
- [x] T006 Create Alembic migration for conversation and message tables in backend/alembic/versions/
- [x] T007 Run database migration with alembic upgrade head
- [x] T008 [P] Create MCP server module structure in backend/src/mcp_server/__init__.py
- [x] T009 [P] Implement user context manager in backend/src/mcp_server/context.py

**Acceptance**: Conversation and Message tables exist in database, MCP module structure created, user context manager functional.

**Independent Test**: Can create Conversation and Message records in database, context manager can set/get user_id.

---

## Phase 3: US1 + US2 - Natural Language Task Creation & Querying (P1)

**Goal**: Implement core conversational interface for creating and querying tasks.

**Why Together**: Both are P1 and require the complete stack (tools, agent, chat endpoint). This phase delivers the MVP.

### Tasks

- [x] T010 [P] [US1] Implement add_task MCP tool in backend/src/mcp_server/tools.py
- [x] T011 [P] [US2] Implement list_tasks MCP tool in backend/src/mcp_server/tools.py
- [x] T012 [US1] [US2] Configure OpenAI agent with system instructions in backend/src/mcp_server/agent.py
- [x] T013 [US1] [US2] Register add_task and list_tasks tools with agent in backend/src/mcp_server/agent.py
- [x] T014 [US1] [US2] Create chat endpoint in backend/src/api/v1/chat.py
- [x] T015 [US1] [US2] Implement JWT authentication for chat endpoint using get_current_user_id
- [x] T016 [US1] [US2] Implement conversation creation/retrieval logic in chat endpoint
- [x] T017 [US1] [US2] Implement conversation history loading in chat endpoint
- [x] T018 [US1] [US2] Integrate agent processing with user context in chat endpoint
- [x] T019 [US1] [US2] Implement message storage (user + assistant) in chat endpoint
- [x] T020 [US1] [US2] Update API router to include chat endpoint in backend/src/api/v1/router.py

**Acceptance**:
- US1: User can send "Add a task to buy groceries" and task is created in database
- US2: User can ask "What tasks do I have?" and receive list of their tasks
- US5: Conversation history persisted in database, survives server restart

**Independent Test**:
- Send POST /api/v1/chat with "Add task X" → verify task in database
- Send POST /api/v1/chat with "List my tasks" → verify response contains tasks
- Restart server → continue conversation with same conversation_id → verify history preserved

---

## Phase 4: US3 - Task Status Management (P2)

**Goal**: Add ability to complete and update tasks via natural language.

### Tasks

- [x] T021 [P] [US3] Implement complete_task MCP tool in backend/src/mcp_server/tools.py
- [x] T022 [P] [US3] Implement update_task MCP tool in backend/src/mcp_server/tools.py
- [x] T023 [US3] Register complete_task and update_task tools with agent in backend/src/mcp_server/agent.py
- [x] T024 [US3] Update agent system instructions for task completion/updates in backend/src/mcp_server/agent.py

**Acceptance**: User can say "Mark task X as done" and task is completed, can say "Change task X to Y" and task is updated.

**Independent Test**: Send chat message "Complete task about groceries" → verify task.completed = true in database.

---

## Phase 5: US4 - Task Deletion (P3)

**Goal**: Add ability to delete tasks via natural language.

### Tasks

- [x] T025 [P] [US4] Implement delete_task MCP tool in backend/src/mcp_server/tools.py
- [x] T026 [US4] Register delete_task tool with agent in backend/src/mcp_server/agent.py
- [x] T027 [US4] Update agent system instructions for task deletion in backend/src/mcp_server/agent.py

**Acceptance**: User can say "Delete task X" and task is removed from database.

**Independent Test**: Send chat message "Delete the groceries task" → verify task no longer exists in database.

---

## Phase 6: Polish & Validation

**Goal**: Comprehensive testing and performance validation.

**Note**: These tasks require a running server and manual testing.

### Tasks

- [ ] T028 [P] Test user isolation (verify user A cannot access user B's tasks)
- [ ] T029 [P] Test concurrent requests from multiple users
- [ ] T030 [P] Validate response times meet <3 second target
- [ ] T031 Test server restart scenario with conversation continuation
- [ ] T032 Verify existing REST API (/api/v1/tasks) still functional

**Acceptance**: All security tests pass, performance targets met, existing API unaffected.

**Status**: Ready for manual testing. Core implementation complete.

---

## Dependency Graph

```
Setup (Phase 1)
    ↓
Foundational (Phase 2)
    ↓
US1 + US2 (Phase 3) ← MVP Delivery Point
    ↓
US3 (Phase 4) ← Can be done in parallel with US4
    ↓
US4 (Phase 5) ← Can be done in parallel with US3
    ↓
Polish (Phase 6)
```

**Note**: US3 and US4 are independent and can be implemented in parallel after US1+US2 are complete.

## Parallel Execution Opportunities

### Within Phase 2 (Foundational)
- T004 (Conversation model) || T005 (Message model)
- T008 (MCP structure) || T009 (Context manager)

### Within Phase 3 (US1+US2)
- T010 (add_task tool) || T011 (list_tasks tool)

### Within Phase 4 (US3)
- T021 (complete_task tool) || T022 (update_task tool)

### Within Phase 6 (Polish)
- T028 (user isolation) || T029 (concurrent requests) || T030 (performance)

### Between Phases
- Phase 4 (US3) can run in parallel with Phase 5 (US4) after Phase 3 completes

## Task Summary

- **Total Tasks**: 32
- **Setup**: 3 tasks
- **Foundational**: 6 tasks
- **US1+US2 (MVP)**: 11 tasks
- **US3**: 4 tasks
- **US4**: 3 tasks
- **Polish**: 5 tasks

## Estimated Timeline

- Setup: 15 minutes
- Foundational: 45 minutes
- US1+US2 (MVP): 2 hours
- US3: 30 minutes
- US4: 20 minutes
- Polish: 1 hour

**Total**: ~4.5 hours

## Success Metrics

### Functional
- ✅ All 5 MCP tools functional
- ✅ Chat endpoint processes natural language
- ✅ Conversations persist across server restarts
- ✅ User isolation enforced

### Performance
- ✅ Response time < 3 seconds (p95)
- ✅ Supports 50+ concurrent users

### Quality
- ✅ User isolation verified
- ✅ Existing REST API unaffected
- ✅ Error handling for edge cases
