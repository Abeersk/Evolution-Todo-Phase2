# Phase III - Todo AI Chatbot with MCP Server Architecture Constitution

## Core Principles

### I. Stateless Architecture
Server holds no state; all persistence in database. The MCP server and Chat API must be completely stateless, with all conversation history and task state stored in the database. Server restarts must not lose any context.

### II. MCP-First Design
All task operations exposed as MCP tools. The system must expose exactly 5 MCP tools: add_task, list_tasks, complete_task, delete_task, update_task. All functionality must be accessible through these tools.

### III. Natural Language Focus
Conversational interface over traditional CRUD. The system must understand natural language commands and map them to appropriate MCP tool calls. Users should interact through chat, not direct API calls.

### IV. Separation of Concerns
MCP server, Chat API, and Frontend as distinct layers. Each component must have clear boundaries and responsibilities. The MCP server handles task operations, the Chat API manages conversations, and the Frontend provides the user interface.

### V. Spec-Driven Development
No manual coding - all code generated via Claude Code + Spec-Kit Plus workflow. Every feature must trace back to an explicit requirement in the specification. All implementation must be reproducible from specifications alone.

### VI. Local Development Only
No GitHub pushes during development. All work remains local until explicitly ready for deployment. This ensures clean, tested code before any remote commits.

## Technology Stack (Fixed)

### Frontend
- Framework: OpenAI ChatKit
- Purpose: Conversational UI for natural language task management

### Backend
- Framework: Python FastAPI
- AI: OpenAI Agents SDK (https://openai.github.io/openai-agents-python/)
- MCP: Official MCP SDK for Python
- ORM: SQLModel
- Authentication: Better Auth

### Database
- Service: Neon Serverless PostgreSQL
- ORM: SQLModel for schema definition and queries
- Purpose: Store conversation history and task state

### Key Standards
- Use Official OpenAI Agents SDK for all AI agent functionality
- Use Official MCP SDK for Python for all MCP server implementation
- Database persistence for all state (no in-memory state)
- Natural language command patterns as specified in requirements

## Architecture Constraints

### MCP Server Requirements
- Must expose exactly 5 tools: add_task, list_tasks, complete_task, delete_task, update_task
- Must be stateless - no in-memory state
- Must be independently testable
- All operations must persist to database

### Chat API Requirements
- Endpoint: POST /api/{user_id}/chat
- Must be stateless - no session storage
- All conversation history stored in database
- Agent behavior follows natural language command patterns
- Must correctly map user intent to MCP tool calls

### Frontend Requirements
- Built with OpenAI ChatKit
- Communicates with backend via chat endpoint
- Provides conversational interface for task management
- No direct MCP tool access - all through chat

## Development Workflow

### Feature Implementation Process
1. Write specification in `specs/<feature>/spec.md`
2. Generate architectural plan in `specs/<feature>/plan.md`
3. Break into testable tasks in `specs/<feature>/tasks.md`
4. Implement via Claude Code (no manual coding)
5. Create Prompt History Records (PHR) for all interactions
6. Document Architectural Decision Records (ADR) for significant decisions

### Quality Gates
- MCP server tools tested independently
- Chat API maintains conversation via database
- ChatKit UI successfully communicates with backend
- Natural language commands correctly mapped to MCP tools
- Server can restart without losing conversation context
- All components documented in /specs directory

### Review Process
- Process documentation for judging
- Prompt history records complete
- Iteration tracking maintained
- No direct code writing - only spec-driven generation

## Project Structure

```
/frontend     - ChatKit UI
/backend      - FastAPI + Agents + MCP
/specs        - All specification files
/migrations   - Database scripts
README.md     - Setup instructions
```

## Success Criteria

1. Working MCP server with all 5 tools tested independently
2. Stateless chat API that maintains conversation via database
3. ChatKit UI successfully communicating with backend
4. Natural language commands correctly mapped to MCP tool calls
5. Server can restart without losing conversation context
6. All components documented in /specs directory

## Governance

### Constitution Compliance
This constitution supersedes all other development practices. All implementation must follow the MCP-first, stateless architecture. Any deviation must be documented and justified.

### Amendment Process
- Amendments require documentation of rationale
- Must maintain stateless architecture principle
- Must preserve MCP tool interface contract
- Require migration plan for existing code

### Versioning
**Version**: 2.0.0 | **Ratified**: 2026-02-08 | **Last Amended**: 2026-02-08 | **Phase**: III - AI Chatbot with MCP
