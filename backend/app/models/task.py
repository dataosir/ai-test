from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


Scene = Literal["prd_analysis", "kb_qa", "dev_assistant", "qa_pipeline"]
TaskStatus = Literal["pending", "running", "waiting", "completed", "failed"]


class TaskCreate(BaseModel):
    scene: Scene
    title: str = ""
    input: str = Field(min_length=1)
    meta: dict[str, Any] = Field(default_factory=dict)


class TaskSummary(BaseModel):
    id: str
    scene: Scene
    status: TaskStatus
    title: str = ""
    createdAt: str
    updatedAt: str
    conclusion: str = ""


class Task(BaseModel):
    id: str
    scene: Scene
    status: TaskStatus = "pending"
    title: str = ""
    input: str = ""
    meta: dict[str, Any] = Field(default_factory=dict)
    result: dict[str, Any] = Field(default_factory=dict)
    steps: list[dict[str, Any]] = Field(default_factory=list)
    messages: list[dict[str, Any]] = Field(default_factory=list)
    linkedRunId: str | None = None
    conclusion: str = ""
    error: str | None = None
    createdAt: str
    updatedAt: str

    def summary(self) -> TaskSummary:
        return TaskSummary(
            id=self.id,
            scene=self.scene,
            status=self.status,
            title=self.title or self.input[:48],
            createdAt=self.createdAt,
            updatedAt=self.updatedAt,
            conclusion=self.conclusion,
        )
