# Data Model: Todo Backend & Database

## Overview
Data model definition for the secure, multi-user todo backend system with user-isolated task storage.

## Entity Definitions

### Task Entity
**Description**: Represents a todo item owned by a specific user

**Fields**:
- `id`: Integer | Primary Key | Auto-generated | Unique identifier for the task
- `user_id`: UUID/String | Foreign Key | Required | Links task to owning user
- `title`: String(255) | Required | Task title/summary text
- `description`: Text | Optional | Detailed task description
- `completed`: Boolean | Default: False | Task completion status
- `created_at`: DateTime | Auto-generated | Timestamp when task was created
- `updated_at`: DateTime | Auto-generated | Timestamp when task was last modified

**Validation Rules**:
- `title` must not be empty (length > 0)
- `title` must be no more than 255 characters
- `user_id` must be a valid user identifier
- `completed` must be boolean value (true/false)

**State Transitions**:
- `completed` field can transition from `false` to `true` (complete) or `true` to `false` (incomplete)

**Relationships**:
- One-to-many relationship with User (one user owns many tasks)
- All queries must be filtered by `user_id` for data isolation

## Indexes
- Primary index on `id` field
- Index on `user_id` field for efficient user-specific queries
- Composite index on `(user_id, created_at)` for efficient chronological queries per user
- Index on `completed` field for efficient status-based queries

## Constraints
- Foreign key constraint linking `user_id` to Users table
- Non-null constraints on required fields (`user_id`, `title`)
- Check constraint to ensure `title` length > 0

## Data Isolation Strategy
All queries must include WHERE clause filtering by `user_id` to ensure users can only access their own tasks. This isolation must be implemented at the application layer and reinforced at the database layer if possible (Row Level Security).