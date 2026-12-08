from __future__ import annotations

import asyncio
import json
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/agent/data-factory", tags=["data-factory"])


class ChatBody(BaseModel):
    sessionId: str | None = None
    message: str = Field(min_length=1)
    baseUrl: str = ""
    envProfileId: str | None = None


def _now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _sse(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


@router.get("/sessions/{session_id}")
def get_session(session_id: str, request: Request) -> dict:
    store = request.app.state.store
    session = store.get_session(session_id)
    if session is None:
        return JSONResponse({"ok": False, "error": "session not found"}, status_code=404)
    return {"ok": True, "session": session}


@router.post("/chat/stream")
async def chat_stream(body: ChatBody, request: Request) -> StreamingResponse:
    store = request.app.state.store
    env_store = request.app.state.env_profiles
    profile = None
    if body.envProfileId:
        profile = env_store.get(body.envProfileId)
    if profile is None:
        profiles = env_store.list()
        profile = profiles[0] if profiles else {
            "id": "env-default",
            "name": "默认业务环境",
            "branch": "main",
            "baseUrl": body.baseUrl,
        }

    session_id = body.sessionId or f"df-{uuid.uuid4().hex[:12]}"
    session = store.get_session(session_id) or {
        "id": session_id,
        "branch": profile.get("branch", "main"),
        "envProfileId": profile.get("id"),
        "envName": profile.get("name"),
        "createdAt": _now(),
        "messages": [],
        "steps": [],
    }

    async def gen():
        session["messages"].append({"role": "user", "content": body.message, "at": _now()})
        yield _sse(
            "session",
            {
                "id": session_id,
                "branch": session.get("branch"),
                "envProfileId": session.get("envProfileId"),
                "envName": session.get("envName"),
            },
        )
        await asyncio.sleep(0.15)

        step = {
            "id": f"step-{uuid.uuid4().hex[:8]}",
            "title": f"登录环境 · {profile.get('name', '业务环境')}",
            "status": "running",
            "apis": [],
        }
        yield _sse("step", step)
        await asyncio.sleep(0.25)
        step["apis"] = [
            {
                "name": "POST /auth/login",
                "request": {"username": "demo", "baseUrl": body.baseUrl or profile.get("baseUrl") or ""},
                "response": {"code": 0, "token": "mock-token"},
            }
        ]
        step["status"] = "success"
        session["steps"].append(step)
        yield _sse("step", step)

        await asyncio.sleep(0.2)
        reply = (
            f"已按环境档案「{profile.get('name')}」理解你的需求：「{body.message}」。\n"
            "（Mock）下一步可说明要创建的业务对象；环境可在「数据构造」侧栏切换档案。"
        )
        session["messages"].append({"role": "assistant", "content": reply, "at": _now()})
        buf = ""
        for ch in reply:
            buf += ch
            if len(buf) >= 8 or ch in "。！？\n":
                yield _sse("message", {"role": "assistant", "delta": buf})
                buf = ""
                await asyncio.sleep(0.02)
        if buf:
            yield _sse("message", {"role": "assistant", "delta": buf})

        store.save_session(session_id, session)
        yield _sse("done", {"sessionId": session_id})

    return StreamingResponse(gen(), media_type="text/event-stream")
