from __future__ import annotations

import asyncio
import json
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/agent/kb", tags=["kb"])


class AskBody(BaseModel):
    question: str = Field(min_length=1)
    sessionId: str | None = None


def _now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def _sse(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


@router.post("/ask/stream")
async def ask_stream(body: AskBody, request: Request) -> StreamingResponse:
    cfg = request.app.state.ai_config
    kb_docs = cfg.list_kb()
    prompts = {p["id"]: p for p in cfg.list_prompts()}
    system = prompts.get("kb_qa", {}).get("content") or "你是知识库助手，基于已配置知识作答并给出引用。"

    session_id = body.sessionId or f"kb-{uuid.uuid4().hex[:12]}"
    citations = []
    for doc in kb_docs[:3]:
        citations.append(
            {
                "id": doc.get("id"),
                "title": doc.get("title", "未命名"),
                "snippet": (doc.get("content") or "")[:120],
            }
        )
    if not citations:
        citations = [
            {
                "id": "builtin",
                "title": "平台内置说明",
                "snippet": "可在 AI 配置 → 知识库 中添加文档后用于引用。",
            }
        ]

    async def gen():
        yield _sse("session", {"id": session_id, "promptId": "kb_qa"})
        await asyncio.sleep(0.1)
        for c in citations:
            yield _sse("citation", c)
            await asyncio.sleep(0.05)

        reply = (
            f"{system}\n\n针对「{body.question}」：\n"
            f"依据知识库中的 {len(citations)} 条材料（Mock），建议先核对引用片段，再落到具体模块操作。"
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
        from app.models.task import TaskCreate

        task = tasks.create(
            TaskCreate(scene="kb_qa", title=body.question[:48], input=body.question, meta={"sessionId": session_id})
        )
        task.status = "completed"
        task.conclusion = "已回答（Mock）"
        task.result = {"citations": citations, "answer": reply}
        task.messages = [
            {"role": "user", "content": body.question, "at": _now()},
            {"role": "assistant", "content": reply, "at": _now()},
        ]
        tasks.save(task)
        yield _sse("done", {"sessionId": session_id, "taskId": task.id})

    return StreamingResponse(gen(), media_type="text/event-stream")
