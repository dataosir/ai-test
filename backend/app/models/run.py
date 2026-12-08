from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


SourceType = Literal["auto", "feishu", "yunxiao"]
RunStatus = Literal["running", "completed", "failed"]
StepStatus = Literal["success", "failed", "skipped", "running"]


class Step(BaseModel):
    node: str
    title: str
    status: StepStatus
    summary: str = ""
    at: str
    durationMs: int = 0
    mock: bool = True


class RunCreate(BaseModel):
    url: str = Field(min_length=1)
    sourceType: SourceType = "auto"
    prototypeImages: list[str] = Field(default_factory=list)


class RunSummary(BaseModel):
    id: str
    status: RunStatus
    url: str
    sourceType: str
    currentNode: str
    error: str | None = None
    createdAt: str
    updatedAt: str
    title: str = ""
    conclusion: str = ""


class Run(BaseModel):
    id: str
    status: RunStatus = "running"
    url: str
    sourceType: str = "auto"
    currentNode: str = "parse_input"
    error: str | None = None
    createdAt: str
    updatedAt: str
    title: str = ""
    conclusion: str = ""
    steps: list[Step] = Field(default_factory=list)
    requirement: dict[str, Any] | None = None
    cases: list[dict[str, Any]] = Field(default_factory=list)
    apiCases: list[dict[str, Any]] = Field(default_factory=list)
    uiCases: list[dict[str, Any]] = Field(default_factory=list)
    uiAutomation: dict[str, Any] | None = None
    apiAutomation: dict[str, Any] | None = None
    bugs: dict[str, Any] | None = None
    report: dict[str, Any] | None = None
    dialogues: list[dict[str, Any]] = Field(default_factory=list)
    review: dict[str, Any] | None = None
    codeReview: dict[str, Any] | None = None
    prototypeImages: list[str] = Field(default_factory=list)

    def summary(self) -> RunSummary:
        return RunSummary(
            id=self.id,
            status=self.status,
            url=self.url,
            sourceType=self.sourceType,
            currentNode=self.currentNode,
            error=self.error,
            createdAt=self.createdAt,
            updatedAt=self.updatedAt,
            title=self.title,
            conclusion=self.conclusion,
        )
