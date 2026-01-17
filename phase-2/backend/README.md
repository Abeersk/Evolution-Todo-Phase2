# Todo Backend & Database Service

A secure, multi-user todo backend system using FastAPI, SQLModel, and Neon Serverless PostgreSQL.

## Features

- RESTful API for todo management
- User-isolated task storage
- JWT-based authentication
- Secure access controls
- CRUD operations for tasks

## Tech Stack

- Python 3.11
- FastAPI
- SQLModel
- Neon Serverless PostgreSQL
- JWT authentication

## Setup

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Copy the environment file:
   ```bash
   cp .env.example .env
   ```

3. Update the `.env` file with your configuration:
   ```bash
   DATABASE_URL=postgresql://username:password@neon-host.region.neon.tech/dbname
   SECRET_KEY=your-secret-key-for-jwt-signing
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   ```

4. Run the application:
   ```bash
   python -m backend.main
   ```

## API Endpoints

- `POST /api/v1/tasks` - Create a new task
- `GET /api/v1/tasks` - List user's tasks
- `GET /api/v1/tasks/{task_id}` - Get specific task
- `PUT /api/v1/tasks/{task_id}` - Update a task
- `DELETE /api/v1/tasks/{task_id}` - Delete a task
- `PATCH /api/v1/tasks/{task_id}/toggle-status` - Toggle task completion status

## Testing

Run the contract tests:
```bash
pytest backend/tests/contract/
```