from __future__ import annotations

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

from app.models.run import RunCreate

router = APIRouter(prefix="/api/agent", tags=["agent"])


@router.get("/runs")
async def list_runs(request: Request) -> dict:
    orch = request.app.state.orchestrator
    items = [r.summary().model_dump() for r in orch.list_runs()]
    return {"ok": True, "items": items}


@router.post("/runs")
async def create_run(body: RunCreate, request: Request) -> dict:
    if not body.url.strip():
        return JSONResponse({"ok": False, "error": "请填写飞书 PRD 或云效链接"}, status_code=400)
    orch = request.app.state.orchestrator
    run = orch.create(body)
    orch.resume(run.id)
    return {"ok": True, "run": run.model_dump()}


@router.get("/runs/{run_id}")
async def get_run(run_id: str, request: Request) -> dict:
    orch = request.app.state.orchestrator
    run = orch.get(run_id)
    if run is None:
        return JSONResponse({"ok": False, "error": "run not found"}, status_code=404)
    return {"ok": True, "run": run.model_dump()}


@router.post("/runs/{run_id}/review")
async def review_run(run_id: str, request: Request) -> dict:
    orch = request.app.state.orchestrator
    try:
        run = orch.review(run_id)
    except KeyError:
        return JSONResponse({"ok": False, "error": "run not found"}, status_code=404)
    except ValueError as exc:
        return JSONResponse({"ok": False, "error": str(exc)}, status_code=409)
    orch.resume(run.id)
    return {"ok": True, "run": run.model_dump()}
