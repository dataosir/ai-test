from __future__ import annotations

import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/env-profiles", tags=["env-profiles"])


def _now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


class EnvProfileBody(BaseModel):
    id: str | None = None
    name: str = Field(min_length=1)
    baseUrl: str = ""
    description: str = ""
    branch: str = "main"


@router.get("")
def list_profiles(request: Request) -> dict:
    store = request.app.state.env_profiles
    items = store.list()
    items.sort(key=lambda x: x.get("updatedAt", ""), reverse=True)
    return {"ok": True, "items": items}


@router.post("")
def upsert_profile(body: EnvProfileBody, request: Request) -> dict:
    store = request.app.state.env_profiles
    pid = body.id or f"env-{uuid.uuid4().hex[:8]}"
    item = {
        "id": pid,
        "name": body.name,
        "baseUrl": body.baseUrl,
        "description": body.description,
        "branch": body.branch,
        "updatedAt": _now(),
    }
    store.save(pid, item)
    request.app.state.audit.log("env_profile.upsert", {"id": pid})
    return {"ok": True, "item": item}


@router.delete("/{pid}")
def delete_profile(pid: str, request: Request) -> dict:
    ok = request.app.state.env_profiles.delete(pid)
    if not ok:
        return JSONResponse({"ok": False, "error": "not found"}, status_code=404)
    request.app.state.audit.log("env_profile.delete", {"id": pid})
    return {"ok": True}
