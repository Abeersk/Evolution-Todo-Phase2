---
id: 1
title: Create MCP server specification
stage: spec
date: 2026-02-08
surface: agent
model: claude-sonnet-4-5
feature: mcp-todo-server
branch: 001-mcp-todo-server
user: NAD
command: /sp.specify
labels: ["spec", "mcp", "phase-3", "conversational-ai", "tools"]
links:
  spec: specs/001-mcp-todo-server/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-mcp-todo-server/spec.md
  - specs/001-mcp-todo-server/checklists/requirements.md
tests:
  - Specification quality validation (all checks passed)
---

## Prompt

/sp.specify MCP Server & Tools for Todo Management (Phase III)

Context: This is Phase III of the Todo application. Phase II (completed across 3 specs) built a full-stack web app with Next.js frontend, FastAPI backend, SQLModel ORM, Neon PostgreSQL, and Better Auth. Review existing project structure in /frontend, /backend, /specs before starting.

Target audience: Claude Code for implementation via Official MCP SDK
Focus: Add MCP server layer that exposes existing task operations as tools, integrate OpenAI Agents SDK for conversational interface

Success criteria:
- MCP server runs alongside existing FastAPI backend
- All 5 MCP tools work with existing database models (Task, Conversation, Message)
- Tools integrate with current Neon PostgreSQL + SQLModel setup
- Server is stateless (reads/writes only to existing database)
- Each tool tested independently via MCP inspector
- No disruption to existing Phase II functionality

Constraints:
- Technology: Official MCP SDK (Python), OpenAI Agents SDK (https://openai.github.io/openai-agents-python/)
- Reuse existing: SQLModel models, Neon connection, Better Auth setup
- New endpoint: POST /api/{user_id}/chat (stateless, stores messages in DB)
- Tool count: Exactly 5 tools (add_task, list_tasks, complete_task, delete_task, update_task)
- Authentication: Integrate with existing Better Auth JWT verification
- NO GITHUB PUSHES: Local development only, judge will review process/prompts
- Must understand Phase II structure before making changes

Must include:
- Analysis of existing /backend structure and database models
- MCP server as separate module within /backend
- Complete tool schemas matching Phase III requirements
- OpenAI Agents SDK configuration for agent behavior
- Chat endpoint that fetches/stores conversation history from existing DB
- Integration points with existing FastAPI routes
- Error handling consistent with existing patterns

Not building:
- New frontend (will modify existing Next.js app in Spec 5)
- New authentication (reuse Better Auth)
- New database (extend existing Neon setup)
- Replacement for existing REST API (runs alongside it)

## Response snapshot

Created comprehensive specification for MCP Server & Tools for Todo Management (Phase III).

**Specification Structure:**
- 5 prioritized user stories (P1: Natural language task creation and querying, P2: Status management and persistent context, P3: Task deletion)
- 15 functional requirements (FR-001 through FR-015) - all technology-agnostic
- 10 measurable success criteria (SC-001 through SC-010)
- 4 key entities: Conversation, Message, Task (existing), User (existing)
- Edge cases, assumptions, dependencies, and out-of-scope items clearly defined

**Key Design Decisions:**
1. Stateless architecture: All conversation history stored in database, enabling server restarts without context loss
2. 5 tool interface: add_task, list_tasks, complete_task, delete_task, update_task
3. User isolation enforced at all levels
4. Conversational responses for all actions
5. Independent tool testability without chat interface

**Validation Results:**
- All specification quality checklist items passed
- No [NEEDS CLARIFICATION] markers
- All requirements testable and unambiguous
- Success criteria measurable and technology-agnostic
- Removed implementation details from requirements (kept only in Context for background)

**Files Created:**
- specs/001-mcp-todo-server/spec.md (comprehensive specification)
- specs/001-mcp-todo-server/checklists/requirements.md (validation checklist)

## Outcome

- ✅ Impact: Complete, validated specification ready for planning phase
- 🧪 Tests: Specification quality validation passed all checks
- 📁 Files: Created spec.md and requirements.md checklist
- 🔁 Next prompts: Run `/sp.plan` to create architectural plan, or `/sp.clarify` if any requirements need refinement
- 🧠 Reflection: Successfully created technology-agnostic specification while maintaining context about Phase II implementation. Balanced business requirements with technical constraints from constitution.

## Evaluation notes (flywheel)

- Failure modes observed: Initial spec included implementation details in functional requirements; corrected by removing specific technology references (OpenAI Agents SDK, Better Auth, FastAPI, etc.) and making requirements technology-agnostic
- Graders run and results (PASS/FAIL): Specification quality checklist - PASS (all 14 items validated)
- Prompt variant (if applicable): Standard /sp.specify workflow with validation loop
- Next experiment (smallest change to try): Proceed to planning phase with `/sp.plan` to design MCP server architecture
