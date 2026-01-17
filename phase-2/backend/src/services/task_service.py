from sqlmodel import Session, select, update
from typing import List, Optional
from ..models.task import Task, TaskCreate, TaskUpdate, TaskPublic
from datetime import datetime


class TaskService:
    @staticmethod
    def create_task(session: Session, task_data: TaskCreate, user_id: str) -> TaskPublic:
        """Create a new task for a user"""
        # Convert TaskCreate to dict and add user_id
        task_dict = task_data.dict()
        task_dict['user_id'] = user_id
        task = Task(**task_dict)

        session.add(task)
        session.commit()
        session.refresh(task)

        # For SQLModel, convert to dict and create TaskPublic from it
        task_data_dict = task.dict()
        return TaskPublic(**task_data_dict) if hasattr(TaskPublic, 'from_orm') else TaskPublic(**task.dict())

    @staticmethod
    def get_user_tasks(session: Session, user_id: str, limit: int = 50, offset: int = 0, completed: Optional[bool] = None) -> List[TaskPublic]:
        """Get all tasks for a specific user"""
        query = select(Task).where(Task.user_id == user_id)

        if completed is not None:
            query = query.where(Task.completed == completed)

        query = query.offset(offset).limit(limit)

        tasks = session.exec(query).all()
        return [TaskPublic.from_orm(task) if hasattr(TaskPublic, 'from_orm') else TaskPublic(**task.dict()) for task in tasks]

    @staticmethod
    def get_task_by_id(session: Session, task_id: int, user_id: str) -> Optional[TaskPublic]:
        """Get a specific task by ID for a user"""
        task = session.get(Task, task_id)
        if task and task.user_id == user_id:
            return TaskPublic(**task.dict()) if hasattr(TaskPublic, 'from_orm') else TaskPublic(**task.dict())
        return None

    @staticmethod
    def update_task(session: Session, task_id: int, task_data: TaskUpdate, user_id: str) -> Optional[TaskPublic]:
        """Update a specific task for a user"""
        task = session.get(Task, task_id)
        if not task or task.user_id != user_id:
            return None

        update_data = task_data.dict(exclude_unset=True)
        for field, value in update_data.items():
            if hasattr(task, field):
                setattr(task, field, value)

        task.updated_at = datetime.utcnow()
        session.add(task)
        session.commit()
        session.refresh(task)

        return TaskPublic(**task.dict())

    @staticmethod
    def delete_task(session: Session, task_id: int, user_id: str) -> bool:
        """Delete a specific task for a user"""
        task = session.get(Task, task_id)
        if not task or task.user_id != user_id:
            return False

        session.delete(task)
        session.commit()
        return True

    @staticmethod
    def toggle_task_completion(session: Session, task_id: int, user_id: str) -> Optional[TaskPublic]:
        """Toggle the completion status of a task"""
        task = session.get(Task, task_id)
        if not task or task.user_id != user_id:
            return None

        task.completed = not task.completed
        task.updated_at = datetime.utcnow()
        session.add(task)
        session.commit()
        session.refresh(task)

        return TaskPublic(**task.dict())