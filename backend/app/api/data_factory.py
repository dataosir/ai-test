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
    session_id = body.sessionId or f"df-{uuid.uuid4().hex[:12]}"
    session = store.get_session(session_id) or {
        "id": session_id,
        "branch": "local/csp-staffing",
        "createdAt": _now(),
        "messages": [],
        "steps": [],
    }

    async def gen():
        session["messages"].append({"role": "user", "content": body.message, "at": _now()})
        yield _sse("session", {"id": session_id, "branch": session.get("branch")})
        await asyncio.sleep(0.15)

        step = {
            "id": f"step-{uuid.uuid4().hex[:8]}",
            "title": "登录测试环境",
            "status": "running",
            "apis": [],
        }
        yield _sse("step", step)
        await asyncio.sleep(0.25)
        step["apis"] = [
            {
                "name": "POST /auth/login",
                "request": {"username": "demo", "tenant": "default"},
                "response": {"code": 0, "token": "mock-token"},
            }
        ]
        step["status"] = "success"
        session["steps"].append(step)
        yield _sse("step", step)

        await asyncio.sleep(0.2)
        reply = (
            f"已按本地 csp-staffing 代码理解你的需求：「{body.message}」。\n"
            "（Mock）下一步可说明要创建的业务对象，例如：发布一个需求并走完审核。"
        )
        session["messages"].append({"role": "assistant", "content": reply, "at": _now()})
        # stream tokens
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
