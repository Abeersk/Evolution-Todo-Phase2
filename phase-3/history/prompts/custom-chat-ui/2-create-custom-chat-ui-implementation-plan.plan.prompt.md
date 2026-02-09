---
id: 2
title: Create Custom Chat UI implementation plan
stage: plan
date: 2026-02-08
surface: agent
model: claude-sonnet-4-5
feature: custom-chat-ui
branch: 002-custom-chat-ui
user: NAD
command: /sp.plan
labels: ["planning", "custom-chat-ui", "react-components", "phase-3"]
links:
  spec: specs/002-custom-chat-ui/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/002-custom-chat-ui/plan.md
  - specs/002-custom-chat-ui/research.md
  - specs/002-custom-chat-ui/data-model.md
  - specs/002-custom-chat-ui/contracts/api-contracts.md
  - specs/002-custom-chat-ui/contracts/component-contracts.md
  - specs/002-custom-chat-ui/quickstart.md
tests:
  - Constitution check - PASS
---

## Prompt

/sp.plan Custom Chat UI Implementation (Phase III)

Based on: sp.specify for Custom Chat UI
Constitution: /sp.constitution
Context: Phase II Next.js + Better Auth complete, Spec 4 backend chat endpoint ready at /api/v1/chat

CRITICAL: Before generating plan, analyze existing project structure:
- Review /frontend/app directory and App Router structure
- Examine existing Better Auth session hooks and JWT handling
- Review existing apiClient service patterns in /lib/api
- Check existing Tailwind CSS v4 configuration
- Identify existing component patterns and styling
- NO GITHUB COMMITS during development

Generate implementation plan with:
1. Structure Analysis & Planning
2. Type Definitions
3. API Client Extension
4. Core Chat Components
5. State & Conversation Management
6. Error Handling & Edge Cases
7. UI/UX Polish
8. Testing Checklist

Break into sequential tasks with clear acceptance criteria.
Priority: Types → API Client → Core Components → State Management → Error Handling → Polish → Testing

## Response snapshot

**Implementation Plan Created**: Custom Chat UI for Conversational Todo Management

**Documents Generated**:

1. **plan.md** - Master implementation plan with 18 tasks across 8 phases
2. **research.md** - Analysis of existing frontend structure and integration points
3. **data-model.md** - TypeScript interfaces and data structures
4. **contracts/api-contracts.md** - API integration contracts and error handling
5. **contracts/component-contracts.md** - Component specifications and responsibilities
6. **quickstart.md** - Setup and testing guide

**Plan Structure**:

**Phase 0: Research & Analysis** (5 research tasks)
- Existing frontend structure analysis
- Better Auth integration patterns
- API client patterns review
- Tailwind CSS configuration
- Backend endpoint analysis

**Phase 1: Design & Contracts** (4 design documents)
- Data model with TypeScript interfaces
- API contracts with error handling
- Component contracts with responsibilities
- Quickstart guide for development

**Phase 2: Implementation** (18 tasks)
- **Phase 2.1**: Type Definitions (1 task)
  - Create chat.ts with all TypeScript interfaces

- **Phase 2.2**: API Client Extension (2 tasks)
  - Create chat API client module
  - Implement comprehensive error handling

- **Phase 2.3**: Core Chat Components (6 tasks)
  - MessageBubble (user/agent styling)
  - LoadingIndicator (typing animation)
  - WelcomeMessage (empty state)
  - MessageList (scrollable container with auto-scroll)
  - ChatInput (textarea with validation)
  - ChatContainer (main orchestrator)

- **Phase 2.4**: Chat Page (1 task)
  - Create /app/chat/page.tsx with ProtectedRoute

- **Phase 2.5**: State & Conversation Management (2 tasks)
  - Conversation ID persistence in localStorage
  - Message state management with optimistic updates

- **Phase 2.6**: Error Handling (2 tasks)
  - Auth error handling with token refresh
  - Network and API error handling with retry

- **Phase 2.7**: UI/UX Polish (3 tasks)
  - Auto-scroll behavior
  - Navigation link in header
  - Responsive layout for all screen sizes

- **Phase 2.8**: Testing & Validation (1 task)
  - Comprehensive manual testing checklist

**Technical Context**:
- Language: TypeScript 5.0+, React 18.2.0, Next.js 16.1.1
- Dependencies: Existing stack only (no new dependencies)
- Storage: localStorage for conversation_id, backend for messages
- Platform: Web browsers (desktop + mobile responsive)
- Performance: <100ms message display, <5s API response, <2s history load

**Key Integration Points**:
- useAuth hook for Better Auth session
- apiClient service for HTTP requests (automatic JWT injection)
- Existing Button component from ui/
- Tailwind CSS v4 for styling (bg-blue-600 for user, bg-gray-200 for agent)
- Backend: POST /api/v1/chat at http://localhost:8001

**Component Architecture**:
```
ChatContainer (State Management)
├── MessageList (Display)
│   ├── WelcomeMessage (Empty State)
│   ├── MessageBubble[] (Messages)
│   ├── LoadingIndicator (Loading State)
│   └── ErrorBanner (Error State)
├── ChatInput (User Input)
│   └── Button (Send)
└── Button (New Conversation)
```

**Success Metrics**:
- 18 tasks with clear acceptance criteria
- All components follow Phase II patterns
- No external dependencies added
- Comprehensive error handling
- Responsive design (320px-2560px)
- Natural language task management working

## Outcome

- ✅ Impact: Complete implementation plan with 18 tasks, research analysis, data models, API/component contracts, and quickstart guide
- 🧪 Tests: Constitution check passed - no violations
- 📁 Files: 6 planning documents created
- 🔁 Next prompts: `/sp.tasks` to generate task list for implementation
- 🧠 Reflection: Plan is comprehensive with clear phases, detailed contracts, and thorough research. Ready for task generation and implementation.

## Evaluation notes (flywheel)

- Failure modes observed: None - planning completed successfully
- Graders run and results (PASS/FAIL): Constitution check - PASS (no external libraries, reuses existing patterns)
- Prompt variant (if applicable): Standard /sp.plan workflow with detailed user requirements
- Next experiment (smallest change to try): Proceed to /sp.tasks for task generation
