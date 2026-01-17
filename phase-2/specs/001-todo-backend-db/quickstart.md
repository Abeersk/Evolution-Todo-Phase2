# Quickstart Guide: Todo Backend & Database

## Overview
Quick setup guide for the secure, multi-user todo backend system using FastAPI, SQLModel, and Neon PostgreSQL.

## Prerequisites
- Python 3.11+
- Poetry or pip for dependency management
- Neon PostgreSQL account and connection string
- Environment where you can run FastAPI applications

## Setup Steps

### 1. Clone and Navigate
```bash
git clone <repository-url>
cd <repository-directory>
```

### 2. Install Dependencies
Using Poetry:
```bash
poetry install
poetry shell
```

Or using pip:
```bash
pip install -r requirements.txt
```

### 3. Environment Configuration
Copy the example environment file:
```bash
cp .env.example .env
```

Update the `.env` file with your configuration:
```bash
DATABASE_URL="postgresql://username:password@neon-host.region.neon.tech/dbname"
SECRET_KEY="your-secret-key-for-jwt-signing"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### 4. Database Setup
Initialize the database:
```bash
# If using Alembic for migrations
alembic upgrade head
```

Or run the application to initialize the database schema:
```bash
python -m backend.src.main
```

### 5. Run the Application
```bash
# Using uvicorn directly
uvicorn backend.src.main:app --reload --port 8000

# Or using the main module
python -m backend.src.main
```

The API will be available at `http://localhost:8000`

## API Usage Example

### Authentication
First, obtain a JWT token (through your authentication system), then use it in API calls:

```bash
curl -X GET "http://localhost:8000/api/v1/tasks" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### Create a Task
```bash
curl -X POST "http://localhost:8000/api/v1/tasks" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Sample Task",
    "description": "This is a sample task",
    "completed": false
  }'
```

## Testing
Run the unit tests:
```bash
pytest tests/unit/
```

Run the integration tests:
```bash
pytest tests/integration/
```

Run the contract tests:
```bash
pytest tests/contract/
```

## Project Structure
```
backend/
├── src/
│   ├── models/           # SQLModel definitions
│   ├── services/         # Business logic
│   ├── api/              # API routes and controllers
│   └── core/             # Configuration and utilities
├── tests/                # Test files
├── alembic/              # Database migrations
├── requirements.txt      # Python dependencies
└── .env.example         # Environment variables template
```

## Troubleshooting

### Common Issues
- **Database Connection**: Verify your Neon PostgreSQL connection string in `.env`
- **JWT Authentication**: Ensure your token is valid and properly formatted
- **Migration Issues**: Run `alembic upgrade head` to ensure database schema is up to date

### Development Mode
Run with auto-reload for development:
```bash
uvicorn backend.src.main:app --reload --host 0.0.0.0 --port 8000
```