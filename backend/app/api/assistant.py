from __future__ import annotations

import asyncio
import json
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.models.task import TaskCreate

router = APIRouter(prefix="/api/agent/assistant", tags=["assistant"])


class ChatBody(BaseModel):
    message: str = Field(min_length=1)
    sessionId: str | None = None


def _now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _sse(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


@router.post("/chat/stream")
async def chat_stream(body: ChatBody, request: Request) -> StreamingResponse:
    cfg = request.app.state.ai_config
    prompts = {p["id"]: p for p in cfg.list_prompts()}
    system = prompts.get("dev_assistant", {}).get("content") or (
        "你是研发助手，帮助查仓、改动建议与提交说明草稿。"
    )
    session_id = body.sessionId or f"as-{uuid.uuid4().hex[:12]}"

    async def gen():
        yield _sse("session", {"id": session_id})
        await asyncio.sleep(0.1)
        suggestions = [
            {"action": "draft_commit", "label": "生成提交说明"},
            {"action": "to_qa", "label": "发起质量场景流水线"},
            {"action": "to_prd", "label": "转 PRD 分析"},
        ]
        for s in suggestions:
            yield _sse("suggestion", s)

        reply = (
            f"{system}\n\n收到：「{body.message}」\n"
            "（Mock）可继续描述目标文件或接口；也可点下方建议发起质量场景或 PRD 分析。"
        )
        buf = ""
        for ch in reply:
            buf += ch
            if len(buf) >= 10 or ch in "。！？\n":
                yield _sse("message", {"role": "assistant", "delta": buf})
                buf = ""
                await asyncio.sleep(0.015)
        if buf:
            yield _sse("message", {"role": "assistant", "delta": buf})

        tasks = request.app.state.tasks
        task = tasks.create(
            TaskCreate(
                scene="dev_assistant",
                title=body.message[:48],
                input=body.message,
                meta={"sessionId": session_id},
            )
        )
        task.status = "completed"
        task.conclusion = "助手已回复（Mock）"
        task.result = {"suggestions": suggestions}
        task.messages = [
            {"role": "user", "content": body.message, "at": _now()},
            {"role": "assistant", "content": reply, "at": _now()},
        ]
        tasks.save(task)
        yield _sse("done", {"sessionId": session_id, "taskId": task.id})

    return StreamingResponse(gen(), media_type="text/event-stream")
