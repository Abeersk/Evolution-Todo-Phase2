# Data Model: Todo Frontend Authentication

## Overview
This document defines the data structures and entities for the Todo Frontend Authentication, based on the feature specification and research findings.

## Core Entities

### User
**Description**: Represents a registered user in the system with authentication credentials

**Fields**:
- `id`: Unique identifier for the user (string/UUID)
- `email`: User's email address for identification (string, required, unique)
- `createdAt`: Timestamp when the user account was created (ISO date string)
- `updatedAt`: Timestamp when the user account was last updated (ISO date string)
- `isActive`: Boolean indicating if the user account is active (boolean, default: true)

**Validation Rules**:
- Email must be a valid email format (using Zod validation)
- Email must be unique across all users
- Email length between 3-255 characters
- All fields except `isActive` are required for creation

**State Transitions**:
- Active → Inactive (account deactivation)
- Inactive → Active (account reactivation)

### Task
**Description**: Represents a todo item owned by a specific user

**Fields**:
- `id`: Unique identifier for the task (string/UUID)
- `title`: Title of the task (string, required)
- `description`: Detailed description of the task (string, optional)
- `completed`: Boolean indicating completion status (boolean, default: false)
- `userId`: Reference to the owning user (string/UUID, required)
- `createdAt`: Timestamp when the task was created (ISO date string)
- `updatedAt`: Timestamp when the task was last updated (ISO date string)

**Validation Rules**:
- Title must be between 1-255 characters
- Description length limit of 1000 characters
- userId must reference an existing user
- All required fields must be present for creation

**State Transitions**:
- Pending → Completed (toggle completion status)
- Completed → Pending (toggle completion status)

## Frontend-Specific Data Structures

### AuthState
**Description**: Represents the authentication state managed by the frontend

**Fields**:
- `user`: User object if authenticated, null otherwise (User | null)
- `isLoading`: Boolean indicating if auth state is being determined (boolean)
- `isAuthenticated`: Boolean indicating current authentication status (boolean)
- `token`: JWT token for API authentication (string | null)

### TaskFormData
**Description**: Form data structure for task creation/editing

**Fields**:
- `title`: Task title (string, required)
- `description`: Task description (string, optional)
- `completed`: Completion status (boolean, default: false)

**Validation Rules**:
- Title must be between 1-255 characters
- Description length limit of 1000 characters
- Title is required

### ApiResponse<T>
**Description**: Generic structure for API responses

**Fields**:
- `success`: Boolean indicating if the request was successful (boolean)
- `data`: The response data if successful (T, optional)
- `error`: Error information if unsuccessful (object with message and code, optional)
- `statusCode`: HTTP status code (number)

## Relationships

### User ↔ Task
- **Relationship Type**: One-to-Many (One user can have many tasks)
- **Cardinality**: 1:N
- **Ownership**: Tasks are owned by a single user
- **Access Control**: Users can only access their own tasks
- **Deletion Rule**: When a user is deleted, their tasks should also be deleted (cascading delete)

## Data Transfer Objects (DTOs)

### UserRegistrationRequest
**Description**: Data structure for user registration requests

**Fields**:
- `email`: User's email address (string, required)
- `password`: User's password (string, required, min length 8)

**Validation**:
- Email format validation
- Password strength requirements (min 8 characters)

### UserLoginRequest
**Description**: Data structure for user login requests

**Fields**:
- `email`: User's email address (string, required)
- `password`: User's password (string, required)

**Validation**:
- Email format validation
- Non-empty password

### UserLoginResponse
**Description**: Data structure for successful login responses

**Fields**:
- `user`: User object (User)
- `token`: JWT token for subsequent requests (string)
- `expiresAt`: Token expiration timestamp (ISO date string)

### TaskCreateRequest
**Description**: Data structure for creating new tasks

**Fields**:
- `title`: Task title (string, required)
- `description`: Task description (string, optional)
- `completed`: Initial completion status (boolean, optional, default: false)

**Validation**:
- Title required and 1-255 characters
- Description max 1000 characters

### TaskUpdateRequest
**Description**: Data structure for updating existing tasks

**Fields**:
- `title`: Task title (string, optional)
- `description`: Task description (string, optional)
- `completed`: Completion status (boolean, optional)

**Validation**:
- If provided, title must be 1-255 characters
- If provided, description must be max 1000 characters

## Frontend State Management

### TaskFilterOptions
**Description**: Options for filtering tasks on the frontend

**Fields**:
- `status`: Filter by completion status ('all' | 'active' | 'completed', default: 'all')
- `searchQuery`: Text to search for in titles/descriptions (string, optional)

### TaskSortOptions
**Description**: Options for sorting tasks on the frontend

**Fields**:
- `by`: Field to sort by ('createdAt' | 'updatedAt' | 'title', default: 'createdAt')
- `order`: Sort order ('asc' | 'desc', default: 'desc')

## Error Types

### ValidationError
**Description**: Errors related to data validation

**Fields**:
- `type`: 'validation_error' (string)
- `fieldErrors`: Object mapping field names to error messages (Record<string, string[]>)

### AuthenticationError
**Description**: Errors related to authentication failures

**Fields**:
- `type`: 'authentication_error' (string)
- `message`: Descriptive error message (string)
- `code`: Specific error code ('UNAUTHORIZED' | 'TOKEN_EXPIRED' | 'INVALID_CREDENTIALS')

### NetworkError
**Description**: Errors related to network connectivity or server issues

**Fields**:
- `type`: 'network_error' (string)
- `message`: Descriptive error message (string)
- `status`: HTTP status code if available (number | null)

## Type Definitions (TypeScript)

```typescript
// User entity
interface User {
  id: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

// Task entity
interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// Authentication state
interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  token: string | null;
}

// API response wrapper
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
  };
  statusCode: number;
}

// Task form data
interface TaskFormData {
  title: string;
  description?: string;
  completed?: boolean;
}
```