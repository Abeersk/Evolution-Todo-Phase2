"""User context manager for MCP tools.

Provides thread-safe user context management to ensure user isolation
across MCP tool calls.
"""

from contextvars import ContextVar
from typing import Optional


# Thread-safe context variable for storing current user_id
_user_context: ContextVar[Optional[str]] = ContextVar('user_context', default=None)


def set_user_context(user_id: str) -> None:
    """Set the current user context for MCP tool calls.

    Args:
        user_id: The user ID to set in context
    """
    _user_context.set(user_id)


def get_user_context() -> str:
    """Get the current user context.

    Returns:
        The current user_id from context

    Raises:
        RuntimeError: If no user context is set
    """
    user_id = _user_context.get()
    if user_id is None:
        raise RuntimeError("No user context set. Call set_user_context() first.")
    return user_id


def clear_user_context() -> None:
    """Clear the current user context."""
    _user_context.set(None)
