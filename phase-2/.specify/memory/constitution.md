# Todo Full-Stack Web Application Constitution

## Core Principles

### I. Spec-Driven Development
Every feature must trace back to an explicit requirement in the specification. All API behavior, authentication rules, and data models must be defined before implementation. No manual coding - all implementation must be done through Claude Code and Spec-Kit Plus.

### II. Security-First Design
JWT-based authentication is mandatory for all API endpoints. User-level data isolation must be enforced at the database query level. No hardcoded secrets are allowed in source code. All requests without valid JWT tokens must return 401 Unauthorized.

### III. Clear Separation of Concerns
The application must maintain strict separation between frontend (Next.js), backend (FastAPI), authentication (Better Auth), and database (Neon PostgreSQL) layers. Each service must operate independently and communicate only through well-defined interfaces.

### IV. Test-First Development (NON-NEGOTIABLE)
TDD mandatory: Tests written → User approved → Tests fail → Then implement. Red-Green-Refactor cycle strictly enforced. All features must have explicit acceptance criteria and error handling defined before implementation.

### V. Deterministic and Reproducible Outputs
All implementation must be reproducible from specifications alone. Every change must be small, testable, and reference existing code precisely. The project must be able to be rebuilt entirely from the spec documents.

### VI. RESTful API Design
All backend endpoints must follow RESTful principles. Stateless backend architecture with no session storage. Environment variables must be used for all secrets and configuration.

## Technology Stack Requirements

### Frontend
- Framework: Next.js 16+ (App Router)
- State Management: React Context or similar
- Styling: CSS Modules or TailwindCSS
- API Client: Must attach JWT to every request

### Backend
- Framework: Python FastAPI
- ORM: SQLModel
- Authentication: Better Auth (JWT-based)
- API Design: RESTful endpoints only
- Error Handling: Standard HTTP status codes (401, 403, 404, 500)

### Database
- Service: Neon Serverless PostgreSQL
- Schema: Must support multi-user isolation
- ORM: SQLModel for schema definition and queries
- Data Isolation: User identity derived from JWT, enforced at query level

### Development Tools
- Specification System: Claude Code + Spec-Kit Plus
- Version Control: Git
- Environment Management: .env files for secrets

## Development Workflow

### Feature Implementation Process
1. Create specification document in `specs/<feature>/spec.md`
2. Create architectural plan in `specs/<feature>/plan.md`
3. Generate testable tasks in `specs/<feature>/tasks.md`
4. Implement features through Claude Code commands
5. Create Prompt History Records (PHR) for all user interactions
6. Document Architectural Decision Records (ADR) for significant decisions

### Quality Gates
- All code must pass linting and type checking
- All tests must pass before merging
- All API endpoints must be documented
- All error cases must be handled explicitly
- All assumptions must be validated in specs

### Code Review Requirements
- Verify compliance with constitution principles
- Check for proper separation of concerns
- Validate security implementation
- Confirm test coverage for all acceptance criteria
- Ensure deterministic and reproducible changes

## Governance

### Constitution Compliance
This constitution supersedes all other development practices. All pull requests and code reviews must verify compliance with these principles. Any complexity must be justified and documented.

### Amendment Process
- Amendments require documentation of rationale
- Must be approved by project architect
- Require migration plan for existing code
- Must maintain backward compatibility where possible

### Versioning
**Version**: 1.0.0 | **Ratified**: 2026-01-13 | **Last Amended**: 2026-01-13
