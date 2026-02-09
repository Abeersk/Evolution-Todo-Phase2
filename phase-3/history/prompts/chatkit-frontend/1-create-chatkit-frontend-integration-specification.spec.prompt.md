---
id: 1
title: Create ChatKit Frontend Integration specification
stage: spec
date: 2026-02-08
surface: agent
model: claude-sonnet-4-5
feature: chatkit-frontend
branch: 001-chatkit-frontend
user: NAD
command: /sp.specify
labels: ["specification", "chatkit", "frontend", "phase-3"]
links:
  spec: specs/001-chatkit-frontend/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-chatkit-frontend/spec.md
  - specs/001-chatkit-frontend/checklists/requirements.md
tests:
  - Specification quality validation - PASS
---

## Prompt

/sp.specify ChatKit Frontend Integration for Conversational Todo Management (Phase III)

Context: Phase II completed Next.js frontend with Better Auth. Spec 4 completed MCP server + chat endpoint (POST /api/v1/chat). Now integrate OpenAI ChatKit UI for conversational task management. Review existing /frontend structure before starting.

Target audience: Claude Code for implementation
Focus: Replace or extend existing todo UI with ChatKit conversational interface while maintaining Better Auth integration

Success criteria:
- ChatKit UI renders and connects to backend chat endpoint
- User can manage tasks through natural language conversation
- JWT token from Better Auth passed to chat endpoint
- Conversation history persists across page refreshes
- User sees task confirmations and responses from agent
- Existing Phase II authentication flow unchanged
- NO GITHUB PUSHES during development

Constraints:
- Technology: OpenAI ChatKit (official library), Next.js 15+ App Router
- Reuse existing: Better Auth setup, JWT token management, layout structure
- New route: /chat or integrate into existing dashboard
- Authentication: Pass JWT token in Authorization header to chat API
- Conversation state: Fetch from backend (stateless frontend)
- Must work with existing backend at http://localhost:8001/api/v1/chat

Must include:
- Analysis of existing /frontend structure (App Router, Better Auth integration)
- ChatKit installation and configuration
- Chat UI component with message display
- API client for POST /api/v1/chat with JWT headers
- Conversation ID management (localStorage or query params)
- Message sending and receiving logic
- Loading states and error handling
- Integration with existing Better Auth session
- Responsive design consistent with Phase II UI

Natural language examples user should be able to say:
- "Add a task to buy groceries"
- "Show me all my tasks"
- "Mark task 3 as complete"
- "Delete the meeting task"
- "Change task 1 to 'Call mom tonight'"

Not building:
- New authentication system (reuse Better Auth)
- Backend modifications (Spec 4 complete)
- Voice input or advanced features
- Real-time WebSocket updates
- Mobile app (web only)

## Response snapshot

**Specification Created**: ChatKit Frontend Integration (Feature 001)

**Branch**: `001-chatkit-frontend` (created and checked out)

**Specification Structure**:

1. **5 User Stories** (Prioritized P1-P5):
   - P1: Conversational Task Creation (core value)
   - P2: View and Query Tasks (essential awareness)
   - P3: Update Task Status (CRUD completion)
   - P4: Delete Tasks (cleanup)
   - P5: Persistent Conversation History (enhanced UX)

2. **15 Functional Requirements** (FR-001 to FR-015):
   - Chat interface rendering
   - API integration with JWT authentication
   - Message display and formatting
   - Conversation persistence (localStorage)
   - Loading states and error handling
   - Tool call visualization
   - Responsive design
   - Better Auth integration

3. **10 Success Criteria** (SC-001 to SC-010):
   - All technology-agnostic and measurable
   - Response time: <5 seconds
   - History load: <2 seconds
   - Full CRUD via natural language
   - 100% message retention
   - Responsive 320px-2560px
   - 90% error message clarity

4. **8 Edge Cases** identified and documented

5. **Additional Sections**:
   - Assumptions (9 items)
   - Dependencies (5 items)
   - Out of Scope (12 items)
   - Technical Constraints (10 items)
   - Security Considerations (7 items)
   - Future Enhancements (13 items)

**Validation Results**: ✅ All checklist items passed
- No implementation details in spec
- All requirements testable and unambiguous
- Success criteria are measurable and technology-agnostic
- No [NEEDS CLARIFICATION] markers
- Scope clearly bounded

**Frontend Analysis**:
- Existing structure: Next.js 16.1.1 with App Router
- Auth: Better Auth with JWT in localStorage
- API Client: Axios-based with automatic token injection
- Styling: Tailwind CSS v4
- Current routes: /, /login, /signup, /dashboard/tasks

## Outcome

- ✅ Impact: Complete specification for ChatKit frontend integration with 5 prioritized user stories
- 🧪 Tests: Specification quality validation passed all items
- 📁 Files: 2 files created (spec.md, requirements.md checklist)
- 🔁 Next prompts: `/sp.plan` to create implementation plan
- 🧠 Reflection: Spec is comprehensive, technology-agnostic, and ready for planning phase. All user stories are independently testable with clear priorities.

## Evaluation notes (flywheel)

- Failure modes observed: None - specification completed successfully
- Graders run and results (PASS/FAIL): Specification quality checklist - PASS (all 14 items)
- Prompt variant (if applicable): Standard /sp.specify workflow
- Next experiment (smallest change to try): Proceed to /sp.plan for implementation planning
