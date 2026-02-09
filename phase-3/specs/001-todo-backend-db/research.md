# Research: Todo Backend & Database

## Overview
Research and analysis for implementing the secure, multi-user todo backend system using FastAPI, SQLModel, and Neon Serverless PostgreSQL.

## Technology Decisions

### Decision: FastAPI for Backend Framework
**Rationale**: FastAPI provides automatic API documentation (Swagger/OpenAPI), built-in validation with Pydantic, excellent performance due to Starlette ASGI, and strong type hints support. It aligns with the constitution's requirement for RESTful API design and provides excellent integration with SQLModel.

**Alternatives considered**: Flask (more boilerplate required), Django (heavier framework than needed for API), Falcon (less community support)

### Decision: SQLModel for Database Modeling
**Rationale**: SQLModel is specifically designed by the same author as FastAPI and Pydantic. It combines the power of SQLAlchemy with Pydantic validation, providing type safety, autocompletion, and validation. It supports async operations and integrates seamlessly with FastAPI. It's explicitly mentioned in the constitution as the required ORM.

**Alternatives considered**: Pure SQLAlchemy (more verbose), Tortoise ORM (async-only), Peewee (less feature-rich)

### Decision: Neon Serverless PostgreSQL for Database
**Rationale**: Neon provides serverless PostgreSQL with auto-scaling, branching, and improved developer experience. It's explicitly mentioned in the constitution as the required database service. It offers automatic pause, pay-per-use pricing, and Postgres compatibility.

**Alternatives considered**: Traditional PostgreSQL, Supabase (PostgreSQL-based but more opinionated), SQLite (not suitable for multi-user production app)

### Decision: JWT-based Authentication
**Rationale**: JWT tokens are stateless (aligns with constitution's "stateless backend" requirement), self-contained, and widely adopted. They can be validated server-side without session storage. Better Auth is specified in the constitution as the authentication provider.

**Alternatives considered**: Session-based authentication (violates stateless requirement), OAuth2 password flow (still requires server-side storage)

## Security Considerations

### User Data Isolation
- All database queries must filter by `user_id` extracted from JWT claims
- Row Level Security (RLS) in PostgreSQL can be implemented as an additional safeguard
- Input validation on all endpoints to prevent injection attacks

### API Protection
- JWT token validation on all endpoints requiring authentication
- Rate limiting to prevent abuse
- Proper HTTP status codes (401, 403, 404, 500) as required by constitution

## Database Schema Design

### Task Model Fields
- `id`: Primary key, UUID or auto-incrementing integer
- `user_id`: Foreign key linking to user, required for data isolation
- `title`: String, required, maximum length validation
- `description`: Text, optional
- `completed`: Boolean, default False
- `created_at`: DateTime, auto-populated
- `updated_at`: DateTime, auto-populated and updated on changes

## API Design Patterns

### RESTful Endpoints
- `POST /api/v1/tasks/` - Create a new task
- `GET /api/v1/tasks/` - List all tasks for authenticated user
- `GET /api/v1/tasks/{task_id}` - Get a specific task
- `PUT /api/v1/tasks/{task_id}` - Update a specific task
- `DELETE /api/v1/tasks/{task_id}` - Delete a specific task
- `PATCH /api/v1/tasks/{task_id}/toggle-status` - Toggle task completion status

### Error Handling
- Consistent error response format
- Proper HTTP status codes
- Descriptive error messages without exposing internal details

## Performance Considerations
- Connection pooling for database connections
- Async operations throughout to handle concurrent requests
- Proper indexing on `user_id` and `id` fields
- Pagination for task lists when supporting large numbers of tasks