# API Contract: Todo Authentication & Security

## Overview
Authentication API contract for the secure, multi-user todo backend system. Defines authentication endpoints and how JWT tokens are used to secure existing task endpoints.

## Authentication Endpoints

### Register User
- **Method**: POST
- **Path**: `/auth/register`
- **Description**: Register a new user account

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response Codes**:
- 201 Created: User registered successfully
- 400 Bad Request: Invalid request body or validation errors
- 409 Conflict: Email already registered

**Success Response (201)**:
```json
{
  "message": "User registered successfully"
}
```

### Login User
- **Method**: POST
- **Path**: `/auth/login`
- **Description**: Authenticate user and return JWT token

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response Codes**:
- 200 OK: Login successful
- 400 Bad Request: Invalid request body
- 401 Unauthorized: Invalid credentials

**Success Response (200)**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

### Refresh Token
- **Method**: POST
- **Path**: `/auth/refresh`
- **Description**: Refresh the authentication token

**Request Headers**:
```
Authorization: Bearer <valid_refresh_token>
```

**Response Codes**:
- 200 OK: Token refreshed successfully
- 401 Unauthorized: Invalid or expired token

**Success Response (200)**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

## Secured Task Endpoints (Updated from Spec 1)

### Create Task
- **Method**: POST
- **Path**: `/api/v1/tasks`
- **Description**: Create a new task for the authenticated user
- **Authentication Required**: Yes

**Request Headers**:
```
Authorization: Bearer <jwt_token>
```

**Request Body**:
```json
{
  "title": "string (required, max 255 chars)",
  "description": "string (optional)",
  "completed": "boolean (optional, default: false)"
}
```

**Response Codes**:
- 201 Created: Task successfully created
- 400 Bad Request: Invalid request body
- 401 Unauthorized: Invalid or missing JWT token
- 422 Unprocessable Entity: Validation errors

**Success Response (201)**:
```json
{
  "id": 123,
  "user_id": "authenticated_user_id",
  "title": "Task title",
  "description": "Task description",
  "completed": false,
  "created_at": "2026-01-13T10:00:00Z",
  "updated_at": "2026-01-13T10:00:00Z"
}
```

### List User Tasks
- **Method**: GET
- **Path**: `/api/v1/tasks`
- **Description**: Retrieve all tasks for the authenticated user
- **Authentication Required**: Yes

**Request Headers**:
```
Authorization: Bearer <jwt_token>
```

**Query Parameters**:
- `limit`: integer (optional, default: 50, max: 100)
- `offset`: integer (optional, default: 0)
- `completed`: boolean (optional, filter by completion status)

**Response Codes**:
- 200 OK: Tasks retrieved successfully
- 401 Unauthorized: Invalid or missing JWT token

**Success Response (200)**:
```json
{
  "tasks": [
    {
      "id": 123,
      "user_id": "authenticated_user_id",
      "title": "Task title",
      "description": "Task description",
      "completed": false,
      "created_at": "2026-01-13T10:00:00Z",
      "updated_at": "2026-01-13T10:00:00Z"
    }
  ],
  "total_count": 1,
  "limit": 50,
  "offset": 0
}
```

### Get Specific Task
- **Method**: GET
- **Path**: `/api/v1/tasks/{task_id}`
- **Description**: Retrieve a specific task by ID for the authenticated user
- **Authentication Required**: Yes

**Request Headers**:
```
Authorization: Bearer <jwt_token>
```

**Path Parameter**:
- `task_id`: integer (required)

**Response Codes**:
- 200 OK: Task retrieved successfully
- 401 Unauthorized: Invalid or missing JWT token
- 403 Forbidden: Task does not belong to the authenticated user
- 404 Not Found: Task with given ID does not exist

**Success Response (200)**:
```json
{
  "id": 123,
  "user_id": "authenticated_user_id",
  "title": "Task title",
  "description": "Task description",
  "completed": false,
  "created_at": "2026-01-13T10:00:00Z",
  "updated_at": "2026-01-13T10:00:00Z"
}
```

### Update Task
- **Method**: PUT
- **Path**: `/api/v1/tasks/{task_id}`
- **Description**: Update all fields of a specific task for the authenticated user
- **Authentication Required**: Yes

**Request Headers**:
```
Authorization: Bearer <jwt_token>
```

**Path Parameter**:
- `task_id`: integer (required)

**Request Body**:
```json
{
  "title": "string (required, max 255 chars)",
  "description": "string (optional)",
  "completed": "boolean (required)"
}
```

**Response Codes**:
- 200 OK: Task updated successfully
- 400 Bad Request: Invalid request body
- 401 Unauthorized: Invalid or missing JWT token
- 403 Forbidden: Task does not belong to the authenticated user
- 404 Not Found: Task with given ID does not exist
- 422 Unprocessable Entity: Validation errors

**Success Response (200)**:
```json
{
  "id": 123,
  "user_id": "authenticated_user_id",
  "title": "Updated task title",
  "description": "Updated task description",
  "completed": true,
  "created_at": "2026-01-13T10:00:00Z",
  "updated_at": "2026-01-13T11:00:00Z"
}
```

### Delete Task
- **Method**: DELETE
- **Path**: `/api/v1/tasks/{task_id}`
- **Description**: Delete a specific task for the authenticated user
- **Authentication Required**: Yes

**Request Headers**:
```
Authorization: Bearer <jwt_token>
```

**Path Parameter**:
- `task_id`: integer (required)

**Response Codes**:
- 204 No Content: Task deleted successfully
- 401 Unauthorized: Invalid or missing JWT token
- 403 Forbidden: Task does not belong to the authenticated user
- 404 Not Found: Task with given ID does not exist

### Toggle Task Status
- **Method**: PATCH
- **Path**: `/api/v1/tasks/{task_id}/toggle-status`
- **Description**: Toggle the completion status of a specific task
- **Authentication Required**: Yes

**Request Headers**:
```
Authorization: Bearer <jwt_token>
```

**Path Parameter**:
- `task_id`: integer (required)

**Response Codes**:
- 200 OK: Task status toggled successfully
- 401 Unauthorized: Invalid or missing JWT token
- 403 Forbidden: Task does not belong to the authenticated user
- 404 Not Found: Task with given ID does not exist

**Success Response (200)**:
```json
{
  "id": 123,
  "user_id": "authenticated_user_id",
  "title": "Task title",
  "description": "Task description",
  "completed": true,
  "created_at": "2026-01-13T10:00:00Z",
  "updated_at": "2026-01-13T11:00:00Z"
}
```

## Authentication Requirements

### Token Format
All authenticated requests must include a valid JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

### Token Validation
- All existing task endpoints now require valid JWT authentication
- Tokens must be signed with the shared secret
- Tokens must not be expired
- User ID in JWT must match the requested resource owner
- Invalid tokens return 401 Unauthorized

## Error Response Format
All error responses follow this format:
```json
{
  "detail": "Human-readable error message"
}
```

### Authentication-Specific Errors
- 401 Unauthorized: Invalid, expired, or missing JWT token
- 403 Forbidden: Valid token but user doesn't have access to the requested resource

## Security Requirements
- All endpoints require valid JWT authentication (except auth endpoints)
- Users can only access, modify, or delete their own tasks
- Invalid task IDs return 404, not 403, to avoid revealing existence of other users' tasks
- Passwords are never exposed in API responses
- JWT tokens should have a maximum lifetime of 30 minutes as specified