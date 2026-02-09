---
id: 2
title: Update constitution for Phase III MCP architecture
stage: constitution
date: 2026-02-08
surface: agent
model: claude-sonnet-4-5
feature: none
branch: 001-mcp-todo-server
user: NAD
command: /sp.constitution
labels: ["constitution", "phase-3", "mcp", "architecture"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
tests:
  - none
---

## Prompt

/sp.constitution
Project: Phase III - Todo AI Chatbot with MCP Server Architecture
Core Principles:

Stateless architecture: Server holds no state; all persistence in database
MCP-first design: All task operations exposed as MCP tools
Natural language focus: Conversational interface over traditional CRUD
Separation of concerns: MCP server, Chat API, and Frontend as distinct layers

Key Standards:

Use Official OpenAI Agents SDK (https://openai.github.io/openai-agents-python/)
Use Official MCP SDK for Python
Database: Neon Serverless PostgreSQL with SQLModel ORM
Authentication: Better Auth
Frontend: OpenAI ChatKit
No manual coding: All code generated via Claude Code + Spec-Kit Plus workflow
No GitHub pushes during development: Local development only

Technology Stack (Fixed):
Frontend:  OpenAI ChatKit
Backend:   Python FastAPI
AI:        OpenAI Agents SDK
MCP:       Official MCP SDK (Python)
ORM:       SQLModel
Database:  Neon Serverless PostgreSQL
Auth:      Better Auth

Architecture Constraints:

MCP server exposes exactly 5 tools: add_task, list_tasks, complete_task, delete_task, update_task
Chat endpoint is stateless: POST /api/{user_id}/chat
All conversation history stored in database
Agent behavior follows natural language command patterns specified in requirements

Development Process:

Write spec → Generate plan → Break into tasks → Implement via Claude Code
Review process, prompts, and iterations (for judging)
No direct code writing; only spec-driven generation

Success Criteria:

Working MCP server with all 5 tools tested independently
Stateless chat API that maintains conversation via database
ChatKit UI successfully communicating with backend
Natural language commands correctly mapped to MCP tool calls
Server can restart without losing conversation context
All components documented in /specs directory

Deliverables Structure:
/frontend     - ChatKit UI
/backend      - FastAPI + Agents + MCP
/specs        - All specification files
/migrations   - Database scripts
README.md     - Setup instructions

## Response snapshot

Updated the project constitution from Phase I/II (traditional full-stack web app) to Phase III (AI Chatbot with MCP Server Architecture).

Key changes:
1. Core Principles: Shifted from RESTful API + JWT auth to Stateless MCP-first architecture with natural language interface
2. Technology Stack: Changed from Next.js frontend to OpenAI ChatKit, added OpenAI Agents SDK and MCP SDK
3. Architecture: Defined 5 MCP tools contract, stateless chat API endpoint, database-backed conversation history
4. Development: Maintained spec-driven approach, added local-only development constraint
5. Success Criteria: Focused on MCP tool testing, stateless operation, and natural language command mapping

Constitution file updated at: .specify/memory/constitution.md
Version: 2.0.0 | Phase: III - AI Chatbot with MCP

## Outcome

- ✅ Impact: Constitution updated to reflect Phase III MCP architecture requirements
- 🧪 Tests: No tests required for constitution documents
- 📁 Files: Updated .specify/memory/constitution.md
- 🔁 Next prompts: Create feature specifications for MCP server, Chat API, and Frontend components
- 🧠 Reflection: Successfully transitioned from traditional web app architecture to AI-native MCP-based chatbot architecture while maintaining spec-driven development principles

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): N/A - Constitution update
- Prompt variant (if applicable): Standard /sp.constitution command
- Next experiment (smallest change to try): Begin Phase III implementation with /sp.specify for MCP server component
