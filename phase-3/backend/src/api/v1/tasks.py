from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional
from sqlmodel import Session
from ...models.task import TaskCreate, TaskUpdate, TaskPublic, TaskToggleStatus
from ...services.task_service import TaskService
from ..deps import get_db_session, get_current_user_id


router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.post("/", response_model=TaskPublic, status_code=status.HTTP_201_CREATED)
def create_task(
    task_data: TaskCreate,
    db_session: Session = Depends(get_db_session),
    current_user_id: str = Depends(get_current_user_id)
):
    """Create a new task for the authenticated user"""
    try:
        return TaskService.create_task(db_session, task_data, current_user_id)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Error creating task: {str(e)}"
        )


@router.get("/", response_model=dict)
def list_user_tasks(
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    completed: Optional[bool] = Query(None),
    db_session: Session = Depends(get_db_session),
    current_user_id: str = Depends(get_current_user_id)
):
    """Get all tasks for the authenticated user"""
    try:
        tasks = TaskService.get_user_tasks(db_session, current_user_id, limit, offset, completed)
        total_count = len(tasks)  # This is a simplification; in practice, you'd want a separate count query

        return {
            "tasks": tasks,
            "total_count": total_count,
            "limit": limit,
            "offset": offset
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving tasks: {str(e)}"
        )


@router.get("/{task_id}", response_model=TaskPublic)
def get_specific_task(
    task_id: int,
    db_session: Session = Depends(get_db_session),
    current_user_id: str = Depends(get_current_user_id)
):
    """Get a specific task by ID for the authenticated user"""
    try:
        task = TaskService.get_task_by_id(db_session, task_id, current_user_id)
        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found"
            )
        return task
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving task: {str(e)}"
        )


@router.put("/{task_id}", response_model=TaskPublic)
def update_task(
    task_id: int,
    task_data: TaskUpdate,
    db_session: Session = Depends(get_db_session),
    current_user_id: str = Depends(get_current_user_id)
):
    """Update a specific task for the authenticated user"""
    try:
        updated_task = TaskService.update_task(db_session, task_id, task_data, current_user_id)
        if not updated_task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found or access denied"
            )
        return updated_task
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Error updating task: {str(e)}"
        )


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: int,
    db_session: Session = Depends(get_db_session),
    current_user_id: str = Depends(get_current_user_id)
):
    """Delete a specific task for the authenticated user"""
    try:
        success = TaskService.delete_task(db_session, task_id, current_user_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found or access denied"
            )
        return
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error deleting task: {str(e)}"
        )


@router.patch("/{task_id}/toggle-status", response_model=TaskPublic)
def toggle_task_status(
    task_id: int,
    db_session: Session = Depends(get_db_session),
    current_user_id: str = Depends(get_current_user_id)
):
    """Toggle the completion status of a specific task"""
    try:
        toggled_task = TaskService.toggle_task_completion(db_session, task_id, current_user_id)
        if not toggled_task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found or access denied"
            )
        return toggled_task
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error toggling task status: {str(e)}"
        )