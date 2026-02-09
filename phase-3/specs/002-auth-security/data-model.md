# Data Model: Todo Authentication & Security

## Overview
Data model extension for the secure, multi-user todo backend system with JWT-based authentication and user-isolated task storage.

## Entity Definitions

### User Entity (Extended)
**Description**: Represents a system user with authentication credentials

**Fields**:
- `id`: UUID/String | Primary Key | Auto-generated | Unique identifier for the user
- `email`: String(255) | Unique, Required | User's email address for login
- `hashed_password`: String | Required | Bcrypt-hashed password
- `created_at`: DateTime | Auto-generated | Timestamp when user was created
- `updated_at`: DateTime | Auto-generated | Timestamp when user was last modified
- `is_active`: Boolean | Default: True | Whether the account is active

**Validation Rules**:
- `email` must be a valid email format
- `email` must be unique across all users
- `hashed_password` must be properly formatted bcrypt hash

**Relationships**:
- One-to-many relationship with Task (one user owns many tasks)

### JWT Token Structure
**Description**: JWT token structure for authentication

**Claims**:
- `sub`: String | Subject (user ID) | Identifies the principal (user) that is the subject of the JWT
- `exp`: Integer | Expiration time | Expiration time after which the JWT must not be accepted
- `iat`: Integer | Issued at time | Time at which the JWT was issued
- `iss`: String | Issuer | Identifies the principal that issued the JWT (optional)
- `aud`: String | Audience | Identifies the recipients that the JWT is intended for (optional)

**Token Properties**:
- Algorithm: HS256 (HMAC with SHA-256)
- Expiration: 30 minutes from issue time (as specified in requirements)
- Secret: Stored in environment variables

### Task Entity (Unchanged from Spec 1)
**Description**: Represents a todo item owned by a specific user (extends existing model)

**Fields** (unchanged):
- `id`: Integer | Primary Key | Auto-generated | Unique identifier for the task
- `user_id`: UUID/String | Foreign Key | Required | Links task to owning user
- `title`: String(255) | Required | Task title/summary text
- `description`: Text | Optional | Detailed task description
- `completed`: Boolean | Default: False | Task completion status
- `created_at`: DateTime | Auto-generated | Timestamp when task was created
- `updated_at`: DateTime | Auto-generated | Timestamp when task was last modified

**Security Constraints**:
- All queries must filter by `user_id` extracted from JWT claims
- Access control: Only the user who owns the task can modify/delete it
- No cross-user access allowed

## Authentication Flow Data Requirements

### Login Request
- `email`: String | Required | User's email address
- `password`: String | Required | User's plaintext password

### Login Response
- `access_token`: String | Required | JWT token for authentication
- `token_type`: String | Required | Type of token (usually "bearer")

### Registration Request
- `email`: String | Required | User's email address
- `password`: String | Required | User's desired password (plaintext, will be hashed)

## Security Measures

### Password Hashing
- Algorithm: bcrypt
- Rounds: 12 (recommended for security vs performance balance)
- Salt: Automatically generated per password

### Token Validation
- Signature verification using shared secret
- Expiration time check
- User existence verification in database
- Account status check (active/inactive)

## Indexes (Extended)
- Primary index on `id` field for User
- Unique index on `email` field for User
- Index on `user_id` field for Task (existing from Spec 1)
- Composite index on `(user_id, created_at)` for Task (existing from Spec 1)