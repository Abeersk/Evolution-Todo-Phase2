# Chat Endpoint Contract

**Feature**: MCP Server & Tools for Todo Management
**Version**: 1.0.0
**Date**: 2026-02-08

## Overview

The chat endpoint provides a stateless conversational interface for task management. It accepts natural language messages, processes them using the OpenAI agent with MCP tools, and returns conversational responses.

## Endpoint Definition

### POST /api/v1/chat

**Purpose**: Process a user message and return an AI-generated response with task operations.

**Authentication**: Required (JWT Bearer token)

**Request Headers**:
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Request Body Schema**:
```json
{
  "type": "object",
  "properties": {
    "message": {
      "type": "string",
      "description": "User's natural language message",
      "minLength": 1,
      "maxLength": 2000
    },
    "conversation_id": {
      "type": "string",
      "format": "uuid",
      "description": "Optional conversation ID to continue existing conversation",
      "nullable": true
    }
  },
  "required": ["message"]
}
```

**Response Schema**:
```json
{
  "type": "object",
  "properties": {
    "conversation_id": {
      "type": "string",
      "format": "uuid",
      "description": "Conversation ID (new or existing)"
    },
    "message": {
      "type": "string",
      "description": "AI assistant's response"
    },
    "tool_calls": {
      "type": "array",
      "description": "Tools called during processing (for debugging)",
      "items": {
        "type": "object",
        "properties": {
          "tool": {"type": "string"},
          "arguments": {"type": "object"}
        }
      }
    },
    "created_at": {
      "type": "string",
      "format": "date-time",
      "description": "Timestamp of response"
    }
  }
}
```

## Example Interactions

### Example 1: Create Task (New Conversation)

**Request**:
```http
POST /api/v1/chat
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "message": "Add a task to buy groceries"
}
```

**Response**:
```json
{
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
  "message": "I've added 'buy groceries' to your tasks.",
  "tool_calls": [
    {
      "tool": "add_task",
      "arguments": {
        "title": "buy groceries"
      }
    }
  ],
  "created_at": "2026-02-08T10:00:00Z"
}
```

### Example 2: List Tasks (Continue Conversation)

**Request**:
```http
POST /api/v1/chat
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "message": "What tasks do I have?",
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response**:
```json
{
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
  "message": "You have 3 tasks:\n1. Buy groceries (incomplete)\n2. Finish report (incomplete)\n3. Call dentist (completed)",
  "tool_calls": [
    {
      "tool": "list_tasks",
      "arguments": {}
    }
  ],
  "created_at": "2026-02-08T10:01:00Z"
}
```

### Example 3: Complete Task

**Request**:
```http
POST /api/v1/chat
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "message": "Mark the groceries task as done",
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response**:
```json
{
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Great! I've marked 'buy groceries' as completed.",
  "tool_calls": [
    {
      "tool": "complete_task",
      "arguments": {
        "task_id": 42
      }
    }
  ],
  "created_at": "2026-02-08T10:02:00Z"
}
```

### Example 4: Ambiguous Request

**Request**:
```http
POST /api/v1/chat
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "message": "Delete that task",
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response**:
```json
{
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Which task would you like me to delete? You have:\n1. Buy groceries\n2. Finish report\n\nPlease specify the task name or number.",
  "tool_calls": [
    {
      "tool": "list_tasks",
      "arguments": {
        "completed": false
      }
    }
  ],
  "created_at": "2026-02-08T10:03:00Z"
}
```

## Error Responses

### 401 Unauthorized
```json
{
  "detail": "Could not validate credentials"
}
```

### 400 Bad Request
```json
{
  "detail": "Message cannot be empty"
}
```

### 404 Not Found (Invalid Conversation)
```json
{
  "detail": "Conversation not found or access denied"
}
```

### 500 Internal Server Error
```json
{
  "detail": "An error occurred processing your request. Please try again."
}
```

## Implementation Flow

### 1. Request Processing
```
1. Validate JWT token → Extract user_id
2. Validate request body (message not empty)
3. If conversation_id provided:
   - Verify conversation exists and belongs to user
   - Load conversation history from database
4. If no conversation_id:
   - Create new conversation in database
```

### 2. Agent Processing
```
1. Build context from conversation history
2. Add user message to context
3. Call OpenAI agent with:
   - System instructions
   - Conversation history
   - User message
   - Available MCP tools
   - User context (user_id)
4. Agent processes message and calls tools as needed
5. Agent generates conversational response
```

### 3. Response Storage
```
1. Store user message in database (role: "user")
2. Store assistant response in database (role: "assistant")
3. Update conversation.updated_at timestamp
4. Return response to client
```

## Stateless Architecture

### Key Principles
- **No in-memory state**: All conversation data in database
- **Server restarts**: No impact on conversations
- **Horizontal scaling**: Any server can handle any request
- **Session independence**: Each request is self-contained

### State Management
```
Request → Load from DB → Process → Save to DB → Response
```

### Conversation History Loading
```python
# Pseudo-code
if conversation_id:
    messages = db.query(Message)
        .filter(conversation_id=conversation_id)
        .order_by(created_at.asc())
        .all()

    context = [
        {"role": msg.role, "content": msg.content}
        for msg in messages
    ]
else:
    context = []  # New conversation
```

## Performance Considerations

### Response Time Targets
- Simple queries (list tasks): < 2 seconds
- Task operations (add/complete): < 3 seconds
- Complex multi-tool operations: < 5 seconds

### Optimization Strategies
- Limit conversation history to last 50 messages (configurable)
- Use database connection pooling
- Cache user authentication results (short TTL)
- Async tool execution where possible

### Rate Limiting (Future)
- Per-user: 60 requests/minute
- Per-IP: 100 requests/minute
- Burst allowance: 10 requests

## Security

### Authentication
- JWT token required in Authorization header
- Token validated on every request
- User ID extracted from token payload

### Authorization
- Users can only access their own conversations
- Conversation ownership verified before loading history
- Tool calls automatically scoped to user_id

### Input Validation
- Message length: 1-2000 characters
- Conversation ID: Valid UUID format
- SQL injection prevention: Parameterized queries
- XSS prevention: Content sanitization (if rendered in HTML)

## Testing

### Unit Tests
- Test JWT validation
- Test conversation creation
- Test conversation history loading
- Test message storage
- Test error handling

### Integration Tests
- Test complete chat flow (new conversation)
- Test conversation continuation
- Test tool call execution
- Test user isolation
- Test server restart scenario

### Load Tests
- 100 concurrent users
- 1000 requests/minute sustained
- Response time < 3 seconds (p95)
