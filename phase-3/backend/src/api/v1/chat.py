"""Chat endpoint for conversational task management using Official OpenAI Agents SDK.

Provides a stateless chat interface that processes natural language messages
using the OpenAI Agent with proper MCP server integration.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid
import json
import asyncio

from sqlmodel import Session, select
from ..deps import get_db_session, get_current_user_id
from ...models.conversation import Conversation
from ...models.message import Message
from ...mcp_server.agent import run_agent
from ...mcp_server.context import set_user_context, clear_user_context


router = APIRouter(prefix="/chat", tags=["chat"])


class ChatRequest(BaseModel):
    """Request model for chat endpoint."""
    message: str = Field(..., min_length=1, max_length=2000, description="User's natural language message")
    conversation_id: Optional[str] = Field(None, description="Optional conversation ID to continue existing conversation")


class ChatResponse(BaseModel):
    """Response model for chat endpoint."""
    conversation_id: str = Field(..., description="Conversation ID (new or existing)")
    message: str = Field(..., description="AI assistant's response")
    tool_calls: List[Dict[str, Any]] = Field(default_factory=list, description="Tools called during processing")
    created_at: str = Field(..., description="Timestamp of response")


@router.post("/", response_model=ChatResponse, status_code=status.HTTP_200_OK)
async def chat(
    request: ChatRequest,
    db_session: Session = Depends(get_db_session),
    current_user_id: str = Depends(get_current_user_id)
):
    """Process a user message and return an AI-generated response using Official OpenAI Agents SDK.

    This endpoint:
    1. Authenticates the user via JWT
    2. Creates or retrieves a conversation
    3. Loads conversation history from database
    4. Processes the message using OpenAI Agent with MCP server
    5. Stores user message and assistant response
    6. Returns the assistant's response

    Args:
        request: Chat request with message and optional conversation_id
        db_session: Database session
        current_user_id: Authenticated user ID from JWT

    Returns:
        ChatResponse with assistant's message and metadata

    Raises:
        HTTPException 400: If message is invalid
        HTTPException 404: If conversation_id provided but not found
        HTTPException 500: If processing fails
    """
    try:
        # Validate message
        if not request.message.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Message cannot be empty"
            )

        # Get or create conversation
        conversation = None
        if request.conversation_id:
            # Retrieve existing conversation
            try:
                conv_uuid = uuid.UUID(request.conversation_id)
                statement = select(Conversation).where(
                    Conversation.id == conv_uuid,
                    Conversation.user_id == uuid.UUID(current_user_id)
                )
                conversation = db_session.exec(statement).first()

                if not conversation:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail="Conversation not found or access denied"
                    )
            except ValueError:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid conversation_id format"
                )
        else:
            # Create new conversation
            conversation = Conversation(
                user_id=uuid.UUID(current_user_id),
                title=f"Task management on {datetime.utcnow().strftime('%Y-%m-%d')}"
            )
            db_session.add(conversation)
            db_session.commit()
            db_session.refresh(conversation)

        # Load conversation history
        history_statement = select(Message).where(
            Message.conversation_id == conversation.id
        ).order_by(Message.created_at.asc())
        history_messages = db_session.exec(history_statement).all()

        # Build message list for agent
        messages = []
        for msg in history_messages:
            messages.append({
                "role": msg.role,
                "content": msg.content
            })

        # Add current user message
        messages.append({
            "role": "user",
            "content": request.message.strip()
        })

        # Set user context for MCP tools
        set_user_context(current_user_id)

        try:
            # Get JWT token from request (passed via Authorization header)
            # Note: In production, extract from request.headers["Authorization"]
            # For now, we'll construct it from current_user_id
            auth_token = current_user_id  # Simplified - should be actual JWT token

            # Run agent with Official SDK pattern
            result = await run_agent(
                messages=messages,
                auth_token=auth_token
            )

            assistant_response = result["response"]
            tool_calls = result["tool_calls"]

        finally:
            # Clear user context
            clear_user_context()

        # Store user message
        user_message = Message(
            conversation_id=conversation.id,
            role="user",
            content=request.message.strip(),
            tool_calls=None
        )
        db_session.add(user_message)

        # Store assistant response
        assistant_message = Message(
            conversation_id=conversation.id,
            role="assistant",
            content=assistant_response,
            tool_calls=json.dumps(tool_calls) if tool_calls else None
        )
        db_session.add(assistant_message)

        # Update conversation timestamp
        conversation.updated_at = datetime.utcnow()
        db_session.add(conversation)

        db_session.commit()

        # Return response
        return ChatResponse(
            conversation_id=str(conversation.id),
            message=assistant_response,
            tool_calls=tool_calls,
            created_at=assistant_message.created_at.isoformat()
        )

    except HTTPException:
        raise
    except Exception as e:
        db_session.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred processing your request: {str(e)}"
        )
