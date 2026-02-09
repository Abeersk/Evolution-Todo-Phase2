# MCP Tools Contract

**Feature**: MCP Server & Tools for Todo Management
**Version**: 1.0.0
**Date**: 2026-02-08

## Overview

This document defines the contract for the 5 MCP tools that enable conversational task management. Each tool is independently callable and enforces user isolation.

## Tool Definitions

### 1. add_task

**Purpose**: Create a new task for the authenticated user.

**Input Schema**:
```json
{
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "description": "The task title",
      "minLength": 1,
      "maxLength": 255
    },
    "description": {
      "type": "string",
      "description": "Optional task description",
      "maxLength": 1000
    }
  },
  "required": ["title"]
}
```

**Output Schema**:
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "description": "Unique task identifier"
    },
    "title": {
      "type": "string"
    },
    "description": {
      "type": "string",
      "nullable": true
    },
    "completed": {
      "type": "boolean"
    },
    "user_id": {
      "type": "string"
    },
    "created_at": {
      "type": "string",
      "format": "date-time"
    },
    "updated_at": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**Example Call**:
```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread"
}
```

**Example Response**:
```json
{
  "id": 42,
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": false,
  "user_id": "123e4567-e89b-12d3-a456-426614174000",
  "created_at": "2026-02-08T10:00:00Z",
  "updated_at": "2026-02-08T10:00:00Z"
}
```

**Error Cases**:
- Empty title: "Task title cannot be empty"
- Title too long: "Task title must be 255 characters or less"
- User not authenticated: "Authentication required"

---

### 2. list_tasks

**Purpose**: Retrieve tasks for the authenticated user with optional filtering.

**Input Schema**:
```json
{
  "type": "object",
  "properties": {
    "completed": {
      "type": "boolean",
      "description": "Filter by completion status (optional)",
      "nullable": true
    },
    "limit": {
      "type": "integer",
      "description": "Maximum number of tasks to return",
      "default": 50,
      "minimum": 1,
      "maximum": 100
    }
  },
  "required": []
}
```

**Output Schema**:
```json
{
  "type": "object",
  "properties": {
    "tasks": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {"type": "integer"},
          "title": {"type": "string"},
          "description": {"type": "string", "nullable": true},
          "completed": {"type": "boolean"},
          "user_id": {"type": "string"},
          "created_at": {"type": "string", "format": "date-time"},
          "updated_at": {"type": "string", "format": "date-time"}
        }
      }
    },
    "total_count": {
      "type": "integer",
      "description": "Total number of tasks matching filter"
    }
  }
}
```

**Example Call**:
```json
{
  "completed": false,
  "limit": 10
}
```

**Example Response**:
```json
{
  "tasks": [
    {
      "id": 42,
      "title": "Buy groceries",
      "description": "Milk, eggs, bread",
      "completed": false,
      "user_id": "123e4567-e89b-12d3-a456-426614174000",
      "created_at": "2026-02-08T10:00:00Z",
      "updated_at": "2026-02-08T10:00:00Z"
    }
  ],
  "total_count": 1
}
```

**Error Cases**:
- Invalid limit: "Limit must be between 1 and 100"
- User not authenticated: "Authentication required"

---

### 3. complete_task

**Purpose**: Mark a task as completed.

**Input Schema**:
```json
{
  "type": "object",
  "properties": {
    "task_id": {
      "type": "integer",
      "description": "ID of the task to complete"
    }
  },
  "required": ["task_id"]
}
```

**Output Schema**:
```json
{
  "type": "object",
  "properties": {
    "id": {"type": "integer"},
    "title": {"type": "string"},
    "description": {"type": "string", "nullable": true},
    "completed": {"type": "boolean"},
    "user_id": {"type": "string"},
    "created_at": {"type": "string", "format": "date-time"},
    "updated_at": {"type": "string", "format": "date-time"}
  }
}
```

**Example Call**:
```json
{
  "task_id": 42
}
```

**Example Response**:
```json
{
  "id": 42,
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "completed": true,
  "user_id": "123e4567-e89b-12d3-a456-426614174000",
  "created_at": "2026-02-08T10:00:00Z",
  "updated_at": "2026-02-08T10:05:00Z"
}
```

**Error Cases**:
- Task not found: "Task not found"
- Task belongs to different user: "Task not found" (security: don't reveal existence)
- User not authenticated: "Authentication required"

---

### 4. delete_task

**Purpose**: Delete a task permanently.

**Input Schema**:
```json
{
  "type": "object",
  "properties": {
    "task_id": {
      "type": "integer",
      "description": "ID of the task to delete"
    }
  },
  "required": ["task_id"]
}
```

**Output Schema**:
```json
{
  "type": "object",
  "properties": {
    "success": {
      "type": "boolean",
      "description": "Whether deletion was successful"
    },
    "message": {
      "type": "string",
      "description": "Confirmation message"
    }
  }
}
```

**Example Call**:
```json
{
  "task_id": 42
}
```

**Example Response**:
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

**Error Cases**:
- Task not found: "Task not found"
- Task belongs to different user: "Task not found" (security: don't reveal existence)
- User not authenticated: "Authentication required"

---

### 5. update_task

**Purpose**: Update task title and/or description.

**Input Schema**:
```json
{
  "type": "object",
  "properties": {
    "task_id": {
      "type": "integer",
      "description": "ID of the task to update"
    },
    "title": {
      "type": "string",
      "description": "New task title (optional)",
      "minLength": 1,
      "maxLength": 255
    },
    "description": {
      "type": "string",
      "description": "New task description (optional)",
      "maxLength": 1000,
      "nullable": true
    }
  },
  "required": ["task_id"]
}
```

**Output Schema**:
```json
{
  "type": "object",
  "properties": {
    "id": {"type": "integer"},
    "title": {"type": "string"},
    "description": {"type": "string", "nullable": true},
    "completed": {"type": "boolean"},
    "user_id": {"type": "string"},
    "created_at": {"type": "string", "format": "date-time"},
    "updated_at": {"type": "string", "format": "date-time"}
  }
}
```

**Example Call**:
```json
{
  "task_id": 42,
  "title": "Buy organic groceries",
  "description": "Organic milk, free-range eggs, whole grain bread"
}
```

**Example Response**:
```json
{
  "id": 42,
  "title": "Buy organic groceries",
  "description": "Organic milk, free-range eggs, whole grain bread",
  "completed": false,
  "user_id": "123e4567-e89b-12d3-a456-426614174000",
  "created_at": "2026-02-08T10:00:00Z",
  "updated_at": "2026-02-08T10:10:00Z"
}
```

**Error Cases**:
- Task not found: "Task not found"
- Task belongs to different user: "Task not found" (security: don't reveal existence)
- No fields to update: "At least one field (title or description) must be provided"
- Title too long: "Task title must be 255 characters or less"
- User not authenticated: "Authentication required"

---

## Security & User Isolation

### Authentication
- All tools require valid JWT token in request context
- User ID extracted from JWT token payload
- Tools automatically filter operations by user_id

### Authorization
- Users can only access their own tasks
- Cross-user access attempts return "Task not found" (don't reveal existence)
- No admin/superuser bypass in MVP

### Rate Limiting (Future)
- Consider per-user rate limits for tool calls
- Prevent abuse through excessive API calls

## Testing Contract

### Independent Tool Testing
Each tool must be testable via MCP inspector:
```bash
# Example: Test add_task tool
mcp-inspector call add_task '{"title": "Test task"}'
```

### Integration Testing
Tools must work correctly when called by OpenAI agent:
```python
# Agent calls tool based on user message
user_message = "Add a task to buy milk"
# Agent should call: add_task(title="buy milk")
```

### User Isolation Testing
```python
# User A creates task
task = add_task(title="User A task")  # user_id from JWT

# User B tries to access User A's task
result = complete_task(task_id=task.id)  # Different user_id from JWT
# Expected: "Task not found" error
```
