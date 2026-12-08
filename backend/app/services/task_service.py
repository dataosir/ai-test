from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Any

from app.models.task import Scene, Task, TaskCreate
from app.services.json_store import JsonDirStore


def _now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


class TaskService:
    def __init__(self, store: JsonDirStore) -> None:
        self.store = store

    def list(self, scene: Scene | None = None) -> list[Task]:
        items = [Task.model_validate(x) for x in self.store.list()]
        if scene:
            items = [t for t in items if t.scene == scene]
        items.sort(key=lambda t: t.createdAt, reverse=True)
        return items

    def get(self, task_id: str) -> Task | None:
        raw = self.store.get(task_id)
        return Task.model_validate(raw) if raw else None

    def create(self, body: TaskCreate) -> Task:
        now = _now()
        task = Task(
            id=f"task-{uuid.uuid4().hex[:12]}",
            scene=body.scene,
            status="pending",
            title=body.title or body.input.strip().splitlines()[0][:64],
            input=body.input.strip(),
            meta=body.meta,
            createdAt=now,
            updatedAt=now,
        )
        self.store.save(task.id, task.model_dump())
        return task

    def save(self, task: Task) -> Task:
        task.updatedAt = _now()
        self.store.save(task.id, task.model_dump())
        return task

    def analyze_prd(self, task: Task) -> Task:
        """Mock PRD analysis → structured summary."""
        task.status = "running"
        task.steps.append({"node": "parse", "title": "解析输入", "status": "success"})
        text = task.input
        lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
        goals = [ln.lstrip("-• ").strip() for ln in lines if "目标" in ln or ln.startswith("-")]
        if not goals:
            goals = ["理解需求并产出可执行摘要", "识别风险与验收点"]
        result: dict[str, Any] = {
            "goals": goals[:5],
            "scope": lines[1:4] if len(lines) > 1 else ["待补充范围边界"],
            "risks": ["需求描述可能不完整", "验收标准需产品确认"],
            "acceptance": [
                "核心流程可演示通过",
                "关键路径与权限符合预期",
                "异常与边界有对应用例",
            ],
            "suggestedQaTitle": task.title or "来自 PRD 的质量场景",
            "sourceExcerpt": text[:400],
        }
        task.result = result
        task.conclusion = "已生成 PRD 结构化摘要（Mock）"
        task.status = "completed"
        task.steps.append({"node": "summarize", "title": "结构化摘要", "status": "success"})
        return self.save(task)
