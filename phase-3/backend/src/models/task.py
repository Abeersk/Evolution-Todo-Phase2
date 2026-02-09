from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime
import uuid


class TaskWithoutUserId(SQLModel):
    title: str = Field(min_length=1, max_length=255)
    description: Optional[str] = Field(default=None, max_length=1000)
    completed: bool = Field(default=False)


class TaskBase(TaskWithoutUserId):
    user_id: str  # Using string to represent user ID, could be UUID


class Task(TaskBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow, sa_column_kwargs={"onupdate": datetime.utcnow})


class TaskCreate(TaskWithoutUserId):
    pass


class TaskUpdate(SQLModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = Field(default=None, max_length=1000)
    completed: Optional[bool] = Field(default=None)


class TaskPublic(TaskBase):
    id: int
    created_at: datetime
    updated_at: datetime


class TaskToggleStatus(SQLModel):
    completed: bool