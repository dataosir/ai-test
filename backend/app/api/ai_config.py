from __future__ import annotations

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/ai-config", tags=["ai-config"])


class PromptBody(BaseModel):
    id: str | None = None
    title: str = ""
    scene: str = ""
    content: str = Field(min_length=1)


class SkillBody(BaseModel):
    id: str | None = None
    title: str = Field(min_length=1)
    description: str = ""


class ModelBody(BaseModel):
    id: str | None = None
    name: str = Field(min_length=1)
    provider: str = "local"
    enabled: bool = True


class KbBody(BaseModel):
    id: str | None = None
    title: str = Field(min_length=1)
    content: str = Field(min_length=1)


@router.get("/prompts")
def list_prompts(request: Request) -> dict:
    return {"ok": True, "items": request.app.state.ai_config.list_prompts()}


@router.post("/prompts")
def upsert_prompt(body: PromptBody, request: Request) -> dict:
    item = request.app.state.ai_config.upsert_prompt(body.model_dump())
    request.app.state.audit.log("ai_config.prompt.upsert", {"id": item["id"]})
    return {"ok": True, "item": item}


@router.get("/skills")
def list_skills(request: Request) -> dict:
    return {"ok": True, "items": request.app.state.ai_config.list_skills()}


@router.post("/skills")
def upsert_skill(body: SkillBody, request: Request) -> dict:
    item = request.app.state.ai_config.upsert_skill(body.model_dump())
    request.app.state.audit.log("ai_config.skill.upsert", {"id": item["id"]})
    return {"ok": True, "item": item}


@router.get("/llm-models")
def list_models(request: Request) -> dict:
    return {"ok": True, "items": request.app.state.ai_config.list_models()}


@router.post("/llm-models")
def upsert_model(body: ModelBody, request: Request) -> dict:
    item = request.app.state.ai_config.upsert_model(body.model_dump())
    request.app.state.audit.log("ai_config.model.upsert", {"id": item["id"]})
    return {"ok": True, "item": item}


@router.get("/kb")
def list_kb(request: Request) -> dict:
    return {"ok": True, "items": request.app.state.ai_config.list_kb()}


@router.post("/kb")
def upsert_kb(body: KbBody, request: Request) -> dict:
    item = request.app.state.ai_config.upsert_kb(body.model_dump())
    request.app.state.audit.log("ai_config.kb.upsert", {"id": item["id"]})
    return {"ok": True, "item": item}


@router.delete("/kb/{kid}")
def delete_kb(kid: str, request: Request) -> dict:
    ok = request.app.state.ai_config.delete_kb(kid)
    if not ok:
        return JSONResponse({"ok": False, "error": "not found"}, status_code=404)
    request.app.state.audit.log("ai_config.kb.delete", {"id": kid})
    return {"ok": True}
