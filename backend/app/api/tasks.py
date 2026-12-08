from __future__ import annotations

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from app.models.run import RunCreate
from app.models.task import Scene, TaskCreate

router = APIRouter(prefix="/api/agent/tasks", tags=["tasks"])


class LinkQaBody(BaseModel):
    url: str | None = None
    sourceType: str = "auto"


@router.get("")
async def list_tasks(request: Request, scene: Scene | None = None) -> dict:
    svc = request.app.state.tasks
    items = [t.summary().model_dump() for t in svc.list(scene)]
    return {"ok": True, "items": items}


@router.post("")
async def create_task(body: TaskCreate, request: Request) -> dict:
    svc = request.app.state.tasks
    task = svc.create(body)
    if body.scene == "prd_analysis":
        task = svc.analyze_prd(task)
    return {"ok": True, "task": task.model_dump()}


@router.get("/{task_id}")
async def get_task(task_id: str, request: Request) -> dict:
    task = request.app.state.tasks.get(task_id)
    if task is None:
        return JSONResponse({"ok": False, "error": "task not found"}, status_code=404)
    return {"ok": True, "task": task.model_dump()}


@router.post("/{task_id}/analyze")
async def reanalyze(task_id: str, request: Request) -> dict:
    svc = request.app.state.tasks
    task = svc.get(task_id)
    if task is None:
        return JSONResponse({"ok": False, "error": "task not found"}, status_code=404)
    if task.scene != "prd_analysis":
        return JSONResponse({"ok": False, "error": "only prd_analysis supports analyze"}, status_code=400)
    task = svc.analyze_prd(task)
    return {"ok": True, "task": task.model_dump()}


@router.post("/{task_id}/to-qa")
async def to_qa_pipeline(task_id: str, body: LinkQaBody, request: Request) -> dict:
    """Create a quality-scene run from a completed PRD / assistant task."""
    svc = request.app.state.tasks
    orch = request.app.state.orchestrator
    task = svc.get(task_id)
    if task is None:
        return JSONResponse({"ok": False, "error": "task not found"}, status_code=404)
    url = (body.url or task.input.splitlines()[0] or task.title).strip()
    if not url:
        return JSONResponse({"ok": False, "error": "缺少可用于流水线的链接或标题"}, status_code=400)
    source = body.sourceType if body.sourceType in ("auto", "feishu", "yunxiao") else "auto"
    run = orch.create(RunCreate(url=url, sourceType=source))  # type: ignore[arg-type]
    orch.resume(run.id)
    task.linkedRunId = run.id
    task.meta["linkedQaAt"] = task.updatedAt
    svc.save(task)
    return {"ok": True, "task": task.model_dump(), "run": run.model_dump()}
