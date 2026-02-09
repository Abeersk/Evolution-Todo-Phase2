"""MCP tools for task management using OpenAI Agents SDK function_tool decorator.

Provides 5 tools for conversational task management:
- add_task: Create a new task
- list_tasks: Retrieve tasks with optional filtering
- complete_task: Mark a task as completed
- delete_task: Remove a task
- update_task: Modify task details
"""

from typing import Optional, Dict, List, Any
from agents import function_tool
from sqlmodel import Session
from ..models.task import Task, TaskCreate, TaskUpdate
from ..services.task_service import TaskService
from ..core.database import get_session
from .context import get_user_context


@function_tool
def add_task(title: str, description: Optional[str] = None) -> Dict[str, Any]:
    """Create a new task for the authenticated user.

    Args:
        title: The task title (required, max 255 characters)
        description: Optional task description (max 1000 characters)

    Returns:
        Dictionary containing the created task details
    """
    user_id = get_user_context()

    # Validate input
    if not title or not title.strip():
        raise ValueError("Task title cannot be empty")
    if len(title) > 255:
        raise ValueError("Task title must be 255 characters or less")
    if description and len(description) > 1000:
        raise ValueError("Task description must be 1000 characters or less")

    # Create task using existing service
    session = next(get_session())
    try:
        task_data = TaskCreate(title=title.strip(), description=description)
        task = TaskService.create_task(session, task_data, user_id)

        return {
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "completed": task.completed,
            "user_id": task.user_id,
            "created_at": task.created_at.isoformat(),
            "updated_at": task.updated_at.isoformat()
        }
    finally:
        session.close()


@function_tool
def list_tasks(completed: Optional[bool] = None, limit: int = 50) -> Dict[str, Any]:
    """Retrieve tasks for the authenticated user with optional filtering.

    Args:
        completed: Filter by completion status (None = all tasks)
        limit: Maximum number of tasks to return (1-100, default 50)

    Returns:
        Dictionary containing tasks list and total count
    """
    user_id = get_user_context()

    # Validate input
    if limit < 1 or limit > 100:
        raise ValueError("Limit must be between 1 and 100")

    # Get tasks using existing service
    session = next(get_session())
    try:
        tasks = TaskService.get_user_tasks(session, user_id, limit, 0, completed)

        return {
            "tasks": [
                {
                    "id": task.id,
                    "title": task.title,
                    "description": task.description,
                    "completed": task.completed,
                    "user_id": task.user_id,
                    "created_at": task.created_at.isoformat(),
                    "updated_at": task.updated_at.isoformat()
                }
                for task in tasks
            ],
            "total_count": len(tasks)
        }
    finally:
        session.close()


@function_tool
def complete_task(task_id: int) -> Dict[str, Any]:
    """Mark a task as completed.

    Args:
        task_id: ID of the task to complete

    Returns:
        Dictionary containing the updated task details
    """
    user_id = get_user_context()

    # Complete task using existing service
    session = next(get_session())
    try:
        task = TaskService.toggle_task_completion(session, task_id, user_id)

        if not task:
            raise ValueError("Task not found")

        # Ensure it's marked as completed
        if not task.completed:
            task = TaskService.toggle_task_completion(session, task_id, user_id)

        return {
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "completed": task.completed,
            "user_id": task.user_id,
            "created_at": task.created_at.isoformat(),
            "updated_at": task.updated_at.isoformat()
        }
    finally:
        session.close()


@function_tool
def delete_task(task_id: int) -> Dict[str, Any]:
    """Delete a task permanently.

    Args:
        task_id: ID of the task to delete

    Returns:
        Dictionary with success status and message
    """
    user_id = get_user_context()

    # Delete task using existing service
    session = next(get_session())
    try:
        success = TaskService.delete_task(session, task_id, user_id)

        if not success:
            raise ValueError("Task not found")

        return {
            "success": True,
            "message": "Task deleted successfully"
        }
    finally:
        session.close()


@function_tool
def update_task(task_id: int, title: Optional[str] = None, description: Optional[str] = None) -> Dict[str, Any]:
    """Update task title and/or description.

    Args:
        task_id: ID of the task to update
        title: New task title (optional)
        description: New task description (optional)

    Returns:
        Dictionary containing the updated task details
    """
    user_id = get_user_context()

    # Validate input
    if title is None and description is None:
        raise ValueError("At least one field (title or description) must be provided")

    if title is not None:
        if not title.strip():
            raise ValueError("Task title cannot be empty")
        if len(title) > 255:
            raise ValueError("Task title must be 255 characters or less")

    if description is not None and len(description) > 1000:
        raise ValueError("Task description must be 1000 characters or less")

    # Update task using existing service
    session = next(get_session())
    try:
        task_data = TaskUpdate(
            title=title.strip() if title else None,
            description=description
        )
        task = TaskService.update_task(session, task_id, task_data, user_id)

        if not task:
            raise ValueError("Task not found")

        return {
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "completed": task.completed,
            "user_id": task.user_id,
            "created_at": task.created_at.isoformat(),
            "updated_at": task.updated_at.isoformat()
        }
    finally:
        session.close()
