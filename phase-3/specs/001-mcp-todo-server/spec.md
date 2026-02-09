# Feature Specification: MCP Server & Tools for Todo Management

**Feature Branch**: `001-mcp-todo-server`
**Created**: 2026-02-08
**Status**: Draft
**Input**: User description: "MCP Server & Tools for Todo Management (Phase III) - Add MCP server layer that exposes existing task operations as tools, integrate OpenAI Agents SDK for conversational interface"

## Context

This is Phase III of the Todo application. Phase II delivered a full-stack web application with:
- Next.js frontend with authentication
- FastAPI backend with RESTful API
- SQLModel ORM with Neon Serverless PostgreSQL
- Better Auth for JWT-based authentication
- User-isolated task management

Phase III adds a conversational AI layer by introducing an MCP (Model Context Protocol) server that exposes task operations as tools, enabling natural language interaction with the todo system.

## User Scenarios & Testing

### User Story 1 - Natural Language Task Creation (Priority: P1)

Users can create tasks by typing natural language commands in a chat interface instead of filling out forms.

**Why this priority**: This is the core value proposition of Phase III - transforming the todo app from a traditional CRUD interface to a conversational one. Without this, the MCP server has no purpose.

**Independent Test**: Can be fully tested by sending a chat message like "Add a task to buy groceries" and verifying a new task appears in the database with correct user isolation.

**Acceptance Scenarios**:

1. **Given** a user is authenticated, **When** they send a chat message "Create a task to finish the report by Friday", **Then** a new task is created with title "finish the report by Friday" and associated with their user_id
2. **Given** a user sends "Add buy milk to my todo list", **When** the system processes the message, **Then** a task with title "buy milk" is created and the chat responds with confirmation
3. **Given** a user sends "Remind me to call John tomorrow", **When** the system interprets this as a task creation, **Then** a task "call John tomorrow" is created and visible in their task list

---

### User Story 2 - Conversational Task Querying (Priority: P1)

Users can ask questions about their tasks in natural language and receive contextual responses.

**Why this priority**: Equally critical as task creation - users need to retrieve and understand their tasks through conversation. This validates the stateless architecture and database-backed conversation history.

**Independent Test**: Can be tested by asking "What tasks do I have?" or "Show me my incomplete tasks" and verifying the response includes accurate task data from the database.

**Acceptance Scenarios**:

1. **Given** a user has 5 tasks (3 incomplete, 2 completed), **When** they ask "What do I need to do today?", **Then** the system returns the 3 incomplete tasks in a conversational format
2. **Given** a user asks "Do I have any tasks about groceries?", **When** the system searches their tasks, **Then** it returns matching tasks or indicates none were found
3. **Given** a user asks "How many tasks have I completed?", **When** the system queries the database, **Then** it responds with the accurate count

---

### User Story 3 - Task Status Management via Chat (Priority: P2)

Users can mark tasks as complete or update them through natural language commands.

**Why this priority**: Essential for task lifecycle management but depends on P1 stories (creation and querying) being functional first.

**Independent Test**: Can be tested by saying "Mark 'buy milk' as done" and verifying the task's completed status changes in the database.

**Acceptance Scenarios**:

1. **Given** a user has an incomplete task "buy milk", **When** they say "I finished buying milk", **Then** the task is marked as completed
2. **Given** a user says "Complete task #5", **When** the system processes this, **Then** task with id=5 is marked completed (if it belongs to the user)
3. **Given** a user says "Change 'buy milk' to 'buy almond milk'", **When** the system processes the update, **Then** the task title is updated accordingly

---

### User Story 4 - Task Deletion via Conversation (Priority: P3)

Users can delete tasks through natural language commands.

**Why this priority**: Useful but not critical for MVP - users can work around this by marking tasks complete. Lower priority than creation, querying, and completion.

**Independent Test**: Can be tested by saying "Delete the task about groceries" and verifying the task is removed from the database.

**Acceptance Scenarios**:

1. **Given** a user has a task "old reminder", **When** they say "Delete the old reminder task", **Then** the task is removed from their task list
2. **Given** a user says "Remove task #3", **When** the system processes this, **Then** task with id=3 is deleted (if it belongs to the user)
3. **Given** a user says "Clear all my completed tasks", **When** the system processes this, **Then** all completed tasks for that user are deleted

---

### User Story 5 - Persistent Conversation Context (Priority: P2)

The system maintains conversation history across sessions, allowing users to reference previous messages.

**Why this priority**: Critical for validating the stateless architecture requirement - the server must restart without losing context. This is a key architectural constraint.

**Independent Test**: Can be tested by having a conversation, restarting the server, and continuing the conversation with references to earlier messages (e.g., "What was that task I mentioned earlier?").

**Acceptance Scenarios**:

1. **Given** a user had a conversation about creating tasks, **When** they return later and ask "What did we discuss?", **Then** the system retrieves conversation history from the database and provides context
2. **Given** the server restarts mid-conversation, **When** the user sends their next message, **Then** the conversation continues seamlessly with full history preserved
3. **Given** a user says "Add another one like the last task", **When** the system looks up conversation history, **Then** it creates a task similar to the previously mentioned task

---

### Edge Cases

- What happens when a user sends ambiguous commands like "Do that thing I mentioned"? (System should ask for clarification)
- How does the system handle commands that reference non-existent tasks? (Return friendly error message)
- What if a user tries to complete/delete another user's task? (Enforce user isolation, return permission error)
- How does the system handle very long conversation histories? (Implement pagination or summarization strategy)
- What happens when the natural language intent is unclear? (System should ask clarifying questions)
- How does the system handle concurrent requests from the same user? (Database transactions ensure consistency)

## Requirements

### Functional Requirements

- **FR-001**: System MUST expose exactly 5 tools for task operations: add_task, list_tasks, complete_task, delete_task, update_task
- **FR-002**: System MUST provide a stateless chat endpoint that accepts natural language messages and returns conversational responses
- **FR-003**: System MUST store all conversation messages in persistent storage with conversation and message entities
- **FR-004**: System MUST interpret natural language user intents and map them to appropriate tool calls
- **FR-005**: System MUST enforce user isolation - users can only access their own tasks through any interface
- **FR-006**: System MUST authenticate users using the existing authentication mechanism
- **FR-007**: System MUST work with existing task data structure including title, description, completion status, user association, and timestamps
- **FR-008**: System MUST persist conversation history to enable context across server restarts
- **FR-009**: Task operation tools MUST be independently testable without requiring the chat interface
- **FR-010**: System MUST NOT disrupt existing REST API functionality
- **FR-011**: System MUST run alongside the existing backend without requiring separate deployment
- **FR-012**: System MUST use the existing database connection and data access layer
- **FR-013**: Chat endpoint MUST retrieve conversation history from persistent storage before processing new messages
- **FR-014**: System MUST return conversational responses that confirm actions taken (e.g., "I've added 'buy milk' to your tasks")
- **FR-015**: System MUST handle errors gracefully with user-friendly conversational error messages

### Key Entities

- **Conversation**: Represents a conversation thread between a user and the AI assistant
  - Attributes: conversation_id, user_id, created_at, updated_at
  - Relationships: Has many Messages, belongs to one User

- **Message**: Represents a single message in a conversation
  - Attributes: message_id, conversation_id, role (user/assistant), content, created_at
  - Relationships: Belongs to one Conversation

- **Task** (existing): Represents a todo item
  - Attributes: id, title, description, completed, user_id, created_at, updated_at
  - Relationships: Belongs to one User

- **User** (existing): Represents an authenticated user
  - Attributes: id, email, name, hashed_password, created_at, updated_at, is_active
  - Relationships: Has many Tasks, has many Conversations

## Success Criteria

### Measurable Outcomes

- **SC-001**: Users can create tasks through natural language in under 10 seconds from message send to task creation
- **SC-002**: System correctly interprets and executes at least 90% of common task management commands (add, list, complete, delete, update)
- **SC-003**: All 5 MCP tools can be tested independently and pass validation via MCP inspector
- **SC-004**: Server can restart at any point without losing conversation context - all history is retrievable from database
- **SC-005**: Chat endpoint responds within 3 seconds for typical queries (list tasks, add task)
- **SC-006**: User isolation is enforced 100% - no cross-user data access through MCP tools or chat endpoint
- **SC-007**: Existing Phase II REST API continues to function without any regression
- **SC-008**: System handles at least 50 concurrent chat requests without degradation
- **SC-009**: Conversation history is accurately maintained across multiple sessions for each user
- **SC-010**: Natural language commands are correctly mapped to MCP tool calls with 95% accuracy for standard task operations

## Assumptions

- The existing database has sufficient capacity for storing conversation history
- User authentication tokens contain user identification information
- The conversational interface will run as part of the existing backend application (not a separate deployment)
- Natural language processing will be handled by an AI service with tool-calling capabilities
- Conversation history will be loaded in full for each request (no summarization in MVP)
- The frontend will be updated in a separate specification to use the chat interface
- Users have basic familiarity with conversational interfaces (chat-style interaction)
- The system will support English language commands initially

## Dependencies

- Existing Phase II backend application with REST API
- Existing authentication system with JWT token support
- Existing Task and User data models
- AI service with natural language understanding and tool-calling capabilities
- Tool protocol implementation library
- Conversational AI framework

## Out of Scope

- Frontend modifications (will be addressed in a separate specification)
- New authentication mechanisms (reusing existing authentication)
- New database setup (extending existing database)
- Replacing existing REST API (conversational interface runs alongside it)
- Advanced conversation features (summarization, multi-turn reasoning beyond basic context)
- Voice input/output
- Task scheduling or reminders
- Task sharing or collaboration features
- Mobile app integration
