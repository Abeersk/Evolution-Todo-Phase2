# API Contracts: Todo Frontend Authentication

## Overview
This document defines the API contracts between the frontend and backend for the Todo Frontend Authentication. These contracts ensure proper integration between the Next.js frontend and the FastAPI backend with JWT-based authentication.

## Authentication API Contracts

### Register User
- **Endpoint**: `POST /api/v1/auth/register`
- **Description**: Registers a new user account
- **Request**:
  - Headers: None required
  - Body:
    ```json
    {
      "email": "string (required, valid email)",
      "password": "string (required, min 8 chars)"
    }
    ```
- **Responses**:
  - `201 Created`: User successfully registered
    ```json
    {
      "message": "User registered successfully",
      "user_id": "string (user UUID)"
    }
    ```
  - `400 Bad Request`: Invalid request data
  - `409 Conflict`: User already exists
  - `500 Internal Server Error`: Registration failed

### Login User
- **Endpoint**: `POST /api/v1/auth/login`
- **Description**: Authenticates user and returns JWT token
- **Request**:
  - Headers: None required
  - Body:
    ```json
    {
      "email": "string (required)",
      "password": "string (required)"
    }
    ```
- **Responses**:
  - `200 OK`: Authentication successful
    ```json
    {
      "access_token": "string (JWT token)",
      "token_type": "string (bearer)",
      "expires_at": "string (ISO datetime)"
    }
    ```
  - `400 Bad Request`: Invalid request data
  - `401 Unauthorized`: Incorrect email or password

### Refresh Token
- **Endpoint**: `POST /api/v1/auth/refresh`
- **Description**: Refreshes the authentication token
- **Request**:
  - Headers:
    - `Authorization: Bearer {valid_refresh_token}`
  - Body: None
- **Responses**:
  - `200 OK`: Token successfully refreshed
    ```json
    {
      "access_token": "string (new JWT token)",
      "token_type": "string (bearer)",
      "expires_at": "string (ISO datetime)"
    }
    ```
  - `401 Unauthorized`: Invalid or expired refresh token

## Task Management API Contracts

### Get User's Tasks
- **Endpoint**: `GET /api/v1/tasks`
- **Description**: Retrieves all tasks belonging to the authenticated user
- **Request**:
  - Headers:
    - `Authorization: Bearer {valid_jwt_token}`
- **Responses**:
  - `200 OK`: Tasks retrieved successfully
    ```json
    [
      {
        "id": "string (task UUID)",
        "title": "string",
        "description": "string (optional)",
        "completed": "boolean",
        "user_id": "string (user UUID)",
        "created_at": "string (ISO datetime)",
        "updated_at": "string (ISO datetime)"
      }
    ]
    ```
  - `401 Unauthorized`: Invalid or expired token
  - `404 Not Found`: User not found

### Create Task
- **Endpoint**: `POST /api/v1/tasks`
- **Description**: Creates a new task for the authenticated user
- **Request**:
  - Headers:
    - `Authorization: Bearer {valid_jwt_token}`
  - Body:
    ```json
    {
      "title": "string (required, 1-255 chars)",
      "description": "string (optional, max 1000 chars)",
      "completed": "boolean (optional, default false)"
    }
    ```
- **Responses**:
  - `201 Created`: Task created successfully
    ```json
    {
      "id": "string (task UUID)",
      "title": "string",
      "description": "string (optional)",
      "completed": "boolean",
      "user_id": "string (user UUID)",
      "created_at": "string (ISO datetime)",
      "updated_at": "string (ISO datetime)"
    }
    ```
  - `400 Bad Request`: Invalid request data
  - `401 Unauthorized`: Invalid or expired token
  - `422 Unprocessable Entity`: Validation error

### Update Task
- **Endpoint**: `PUT /api/v1/tasks/{task_id}`
- **Description**: Updates an existing task for the authenticated user
- **Request**:
  - Path Parameter: `task_id` - UUID of the task to update
  - Headers:
    - `Authorization: Bearer {valid_jwt_token}`
  - Body:
    ```json
    {
      "title": "string (optional, 1-255 chars)",
      "description": "string (optional, max 1000 chars)",
      "completed": "boolean (optional)"
    }
    ```
- **Responses**:
  - `200 OK`: Task updated successfully
    ```json
    {
      "id": "string (task UUID)",
      "title": "string",
      "description": "string (optional)",
      "completed": "boolean",
      "user_id": "string (user UUID)",
      "created_at": "string (ISO datetime)",
      "updated_at": "string (ISO datetime)"
    }
    ```
  - `400 Bad Request`: Invalid request data
  - `401 Unauthorized`: Invalid or expired token
  - `404 Not Found`: Task not found or doesn't belong to user
  - `422 Unprocessable Entity`: Validation error

### Delete Task
- **Endpoint**: `DELETE /api/v1/tasks/{task_id}`
- **Description**: Deletes a task belonging to the authenticated user
- **Request**:
  - Path Parameter: `task_id` - UUID of the task to delete
  - Headers:
    - `Authorization: Bearer {valid_jwt_token}`
- **Responses**:
  - `204 No Content`: Task deleted successfully
  - `401 Unauthorized`: Invalid or expired token
  - `404 Not Found`: Task not found or doesn't belong to user

### Toggle Task Completion
- **Endpoint**: `PATCH /api/v1/tasks/{task_id}/toggle-complete`
- **Description**: Toggles the completion status of a task
- **Request**:
  - Path Parameter: `task_id` - UUID of the task to update
  - Headers:
    - `Authorization: Bearer {valid_jwt_token}`
  - Body: None
- **Responses**:
  - `200 OK`: Task completion toggled successfully
    ```json
    {
      "id": "string (task UUID)",
      "title": "string",
      "description": "string (optional)",
      "completed": "boolean",
      "user_id": "string (user UUID)",
      "created_at": "string (ISO datetime)",
      "updated_at": "string (ISO datetime)"
    }
    ```
  - `401 Unauthorized`: Invalid or expired token
  - `404 Not Found`: Task not found or doesn't belong to user

## Error Response Format

All error responses follow this standard format:

```json
{
  "detail": "string (descriptive error message)"
}
```

## Authentication Requirements

- All endpoints except `/auth/register` and `/auth/login` require authentication
- JWT tokens must be passed in the `Authorization` header as `Bearer {token}`
- Expired tokens will result in `401 Unauthorized` responses
- Invalid tokens will result in `401 Unauthorized` responses

## Rate Limiting

- Authentication endpoints may have rate limiting (TBD)
- API endpoints may have rate limiting for unauthenticated requests

## CORS Policy

- Frontend origin must be whitelisted for API access
- Credentials allowed for authenticated requests

## Data Validation

### User Registration
- Email: Must be valid email format
- Password: Minimum 8 characters

### Task Creation/Update
- Title: 1-255 characters
- Description: 0-1000 characters (optional)
- Completed: Boolean value only