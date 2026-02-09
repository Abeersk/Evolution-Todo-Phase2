# Quickstart Guide: Todo Authentication & Security

## Overview
Quick setup guide for implementing JWT-based authentication in the Todo Backend & Database system using Better Auth for frontend and server-side validation for backend.

## Prerequisites
- Python 3.11+
- Node.js 18+ for frontend
- Poetry or pip for backend dependency management
- Neon PostgreSQL account and connection string
- Environment where you can run FastAPI and Next.js applications

## Backend Setup

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Install Backend Dependencies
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
Update the `.env` file with your configuration:
```bash
DATABASE_URL="postgresql://username:password@neon-host.region.neon.tech/dbname"
SECRET_KEY="your-secret-key-for-jwt-signing"
BETTER_AUTH_SECRET="your-better-auth-secret"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### 4. Run Backend Application
```bash
# Using uvicorn directly
uvicorn src.main:app --reload --port 8000

# Or using the main module
python -m src.main
```

## Frontend Setup

### 1. Navigate to Frontend Directory
```bash
cd frontend  # If frontend directory exists
```

### 2. Install Frontend Dependencies
```bash
npm install
# or
yarn install
```

### 3. Frontend Environment Configuration
Create a `.env.local` file with your configuration:
```bash
NEXT_PUBLIC_API_BASE_URL="http://localhost:8000"
NEXT_PUBLIC_BETTER_AUTH_URL="http://localhost:8000/auth"
```

### 4. Run Frontend Application
```bash
npm run dev
# or
yarn dev
```

## Authentication Flow

### User Registration
1. User visits `/signup` page
2. User fills in email and password
3. Better Auth processes registration
4. JWT token is returned upon successful registration

### User Login
1. User visits `/signin` page
2. User enters email and password
3. Better Auth validates credentials
4. JWT token is returned upon successful authentication

### Using the API with JWT
Once authenticated, include the JWT token in the Authorization header for all API requests:

```javascript
const response = await fetch('http://localhost:8000/api/v1/tasks', {
  method: 'GET',
  headers: {
    'Authorization': 'Bearer YOUR_JWT_TOKEN',
    'Content-Type': 'application/json'
  }
});
```

## API Usage Examples

### Register a New User
```bash
curl -X POST "http://localhost:8000/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123"
  }'
```

### Login and Get Token
```bash
curl -X POST "http://localhost:8000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123"
  }'
```

### Create a Task with Authentication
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
Run the backend unit tests:
```bash
pytest tests/unit/
```

Run the authentication-specific tests:
```bash
pytest tests/unit/test_auth/
```

Run the contract tests:
```bash
pytest tests/contract/
```

## Project Structure
```
backend/
├── src/
│   ├── models/           # SQLModel definitions (including User model)
│   ├── services/         # Business logic (auth and task services)
│   ├── api/              # API routes and controllers (auth and task endpoints)
│   └── core/             # Configuration and utilities (auth handler, security)
├── tests/                # Test files
├── alembic/              # Database migrations
├── requirements.txt      # Python dependencies
└── .env.example         # Environment variables template

frontend/
├── src/
│   ├── components/       # Reusable UI components (Auth, Tasks)
│   ├── pages/            # Page components (Signup, Signin, Dashboard)
│   ├── services/         # API and authentication services
│   ├── hooks/            # Custom React hooks (useAuth)
│   └── contexts/         # React contexts (AuthContext)
├── package.json          # Node.js dependencies
└── .env.local           # Environment variables for frontend
```

## Troubleshooting

### Common Issues
- **Invalid Token**: Verify your JWT is valid and properly formatted
- **Expired Token**: Request a new token or implement automatic refresh
- **Database Connection**: Verify your Neon PostgreSQL connection string in `.env`
- **Authentication Failure**: Check that credentials are correct and user exists

### Token Validation
Ensure the shared secret matches between frontend and backend for proper JWT validation.
```