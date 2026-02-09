---
id: 1
title: Create Custom Chat UI specification
stage: spec
date: 2026-02-08
surface: agent
model: claude-sonnet-4-5
feature: custom-chat-ui
branch: 002-custom-chat-ui
user: NAD
command: /sp.specify
labels: ["specification", "custom-chat-ui", "react-components", "phase-3"]
links:
  spec: specs/002-custom-chat-ui/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/002-custom-chat-ui/spec.md
  - specs/002-custom-chat-ui/checklists/requirements.md
tests:
  - Specification quality validation - PASS
---

## Prompt

/sp.specify Custom Chat UI for Conversational Todo Management (Phase III)

Context: Phase II completed Next.js frontend with Better Auth. Spec 4 completed MCP server + chat endpoint (POST /api/v1/chat). Now build a custom chat interface for conversational task management with full control over UI/UX. Review existing /frontend structure before starting.

Target audience: Claude Code for implementation
Focus: Create custom React chat components for natural language task management while maintaining Better Auth integration and Phase II design consistency

Success criteria:
- Custom chat UI renders with message list and input field
- User can manage tasks through natural language conversation
- JWT token from Better Auth passed to chat endpoint
- Conversation history persists across page refreshes
- Messages display with proper formatting (user vs agent)
- Loading states show while agent processes
- Error handling for network, auth, and API failures
- Responsive design matches existing Phase II UI (Tailwind CSS v4)
- NO GITHUB PUSHES during development

Constraints:
- Technology: Custom React components (no external chat libraries)
- Styling: Tailwind CSS v4 (already in Phase II)
- Reuse existing: Better Auth setup, JWT token management, apiClient service
- New route: /app/chat/page.tsx (App Router)
- Authentication: Pass JWT token in Authorization header to chat API
- Conversation state: Store conversation_id in localStorage, fetch messages from backend
- Must work with existing backend at http://localhost:8001/api/v1/chat

Must include:
- Custom chat UI components (MessageList, MessageBubble, ChatInput, LoadingIndicator, WelcomeMessage)
- API client extension for chat endpoint
- Conversation ID management (localStorage)
- Message state management (React useState/useEffect)
- JWT integration with Better Auth session
- Error boundary and error message display
- Auto-scroll to latest message
- Responsive layout (mobile + desktop)

Component Structure:
/app/chat/page.tsx              # Main chat page
/components/chat/
├── ChatContainer.tsx         # Main chat container
├── MessageList.tsx           # Scrollable message list
├── MessageBubble.tsx         # Individual message
├── ChatInput.tsx             # Input field + send button
├── LoadingIndicator.tsx      # Typing dots
└── WelcomeMessage.tsx        # Empty state
/lib/api/chat.ts                # Chat API client functions
/types/chat.ts                  # TypeScript types for messages

Not building:
- External chat library integration
- Voice input or speech-to-text
- File upload or image support
- Real-time WebSocket updates
- Markdown rendering (plain text only for MVP)
- Message editing or deletion
- Multi-user chat (single user only)

## Response snapshot

**Specification Created**: Custom Chat UI for Conversational Todo Management (Feature 002)

**Branch**: `002-custom-chat-ui` (created and checked out)

**Specification Structure**:

1. **5 User Stories** (Prioritized P1-P5):
   - P1: Basic Chat Interface Interaction (foundation)
   - P2: Conversational Task Management (core value)
   - P3: Conversation History Persistence (enhanced UX)
   - P4: Message Formatting and Timestamps (visual clarity)
   - P5: Error Handling and Recovery (robustness)

2. **18 Functional Requirements** (FR-001 to FR-018):
   - Chat page rendering at /app/chat/page.tsx
   - Message display with user/AI styling (right/left, blue/gray)
   - Timestamp display for each message
   - Multi-line textarea with auto-resize (up to 5 lines)
   - Send button state management (disabled when empty/processing)
   - Loading indicator (typing dots)
   - Auto-scroll to latest message
   - Conversation ID persistence in localStorage
   - History loading from backend
   - API integration with JWT authentication
   - Error banner with retry button
   - New conversation button
   - Message length validation (max 2000 chars)
   - Better Auth integration
   - Responsive design (320px+)
   - Welcome message for empty state
   - Token expiration handling

3. **10 Success Criteria** (SC-001 to SC-010):
   - All technology-agnostic and measurable
   - Message appears within 100ms
   - AI response within 5 seconds
   - History loads in <2 seconds
   - Full CRUD via natural language
   - Responsive 320px-2560px
   - Clear visual distinction (user vs AI)
   - 90% error message clarity
   - 100% message retention
   - Smooth auto-resize without layout shifts

4. **8 Edge Cases** identified and documented

5. **Additional Sections**:
   - Assumptions (10 items)
   - Dependencies (5 items)
   - Out of Scope (13 items)
   - Technical Constraints (12 items)
   - Security Considerations (7 items)
   - Future Enhancements (15 items)

**Key Differences from Spec 001 (ChatKit)**:
- Custom React components instead of external library
- Full control over UI/UX implementation
- Component structure explicitly defined
- No external dependencies beyond existing stack
- More granular functional requirements for UI behavior

**Validation Results**: ✅ All checklist items passed
- No implementation details in spec
- All requirements testable and unambiguous
- Success criteria are measurable and technology-agnostic
- No [NEEDS CLARIFICATION] markers
- Scope clearly bounded

## Outcome

- ✅ Impact: Complete specification for custom chat UI with 5 prioritized user stories and detailed component structure
- 🧪 Tests: Specification quality validation passed all items
- 📁 Files: 2 files created (spec.md, requirements.md checklist)
- 🔁 Next prompts: `/sp.plan` to create implementation plan
- 🧠 Reflection: Spec is comprehensive, technology-agnostic, and ready for planning phase. Custom component approach provides full control over UI/UX while maintaining consistency with Phase II design.

## Evaluation notes (flywheel)

- Failure modes observed: None - specification completed successfully
- Graders run and results (PASS/FAIL): Specification quality checklist - PASS (all 14 items)
- Prompt variant (if applicable): Standard /sp.specify workflow with custom component focus
- Next experiment (smallest change to try): Proceed to /sp.plan for implementation planning
