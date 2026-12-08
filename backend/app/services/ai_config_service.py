from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Any

from app.services.json_store import JsonDirStore


def _now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


DEFAULT_PROMPTS = [
    {
        "id": "prd_analysis",
        "title": "PRD 分析",
        "scene": "prd_analysis",
        "content": "从需求文本提取目标、范围、风险与验收点，输出结构化 JSON。",
    },
    {
        "id": "kb_qa",
        "title": "知识问答",
        "scene": "kb_qa",
        "content": "基于知识库作答，必须附带引用片段，不臆造未收录事实。",
    },
    {
        "id": "dev_assistant",
        "title": "研发助手",
        "scene": "dev_assistant",
        "content": "协助研发：解释代码、改动建议、MR/提交说明；可建议联动质量场景。",
    },
    {
        "id": "qa_pipeline",
        "title": "质量场景编排",
        "scene": "qa_pipeline",
        "content": "按节点推进：识别需求 → 用例 → 评审 → 自动化 → 缺陷 → 报告。",
    },
]

DEFAULT_SKILLS = [
    {"id": "caseforge", "title": "用例生成 Skill", "description": "从 PRD 生成用例（待接真实 MCP）"},
    {"id": "bug_submit", "title": "缺陷提交 Skill", "description": "汇总失败并提交缺陷（待接）"},
    {"id": "report_write", "title": "报告 Skill", "description": "生成测试报告（待接）"},
]

DEFAULT_MODELS = [
    {"id": "mock-llm", "name": "Mock LLM", "provider": "local", "enabled": True},
    {"id": "openai-compatible", "name": "OpenAI Compatible", "provider": "openai", "enabled": False},
]

DEFAULT_KB = [
    {
        "id": "kb-ailab-overview",
        "title": "AILab 产品说明",
        "content": "AILab 是 AI 提效平台，覆盖 PRD 分析、知识问答、研发助手与质量保障场景。",
    }
]


class AiConfigService:
    def __init__(self, root) -> None:
        self.prompts = JsonDirStore(root / "ai_config" / "prompts")
        self.skills = JsonDirStore(root / "ai_config" / "skills")
        self.models = JsonDirStore(root / "ai_config" / "models")
        self.kb = JsonDirStore(root / "ai_config" / "kb")
        self._ensure_defaults()

    def _ensure_defaults(self) -> None:
        if not self.prompts.list():
            for p in DEFAULT_PROMPTS:
                item = {**p, "updatedAt": _now()}
                self.prompts.save(p["id"], item)
        if not self.skills.list():
            for s in DEFAULT_SKILLS:
                self.skills.save(s["id"], {**s, "updatedAt": _now()})
        if not self.models.list():
            for m in DEFAULT_MODELS:
                self.models.save(m["id"], {**m, "updatedAt": _now()})
        if not self.kb.list():
            for d in DEFAULT_KB:
                self.kb.save(d["id"], {**d, "updatedAt": _now()})

    def list_prompts(self) -> list[dict[str, Any]]:
        return sorted(self.prompts.list(), key=lambda x: x.get("id", ""))

    def upsert_prompt(self, payload: dict[str, Any]) -> dict[str, Any]:
        pid = payload.get("id") or f"prompt-{uuid.uuid4().hex[:8]}"
        item = {**payload, "id": pid, "updatedAt": _now()}
        return self.prompts.save(pid, item)

    def list_skills(self) -> list[dict[str, Any]]:
        return sorted(self.skills.list(), key=lambda x: x.get("id", ""))

    def upsert_skill(self, payload: dict[str, Any]) -> dict[str, Any]:
        sid = payload.get("id") or f"skill-{uuid.uuid4().hex[:8]}"
        item = {**payload, "id": sid, "updatedAt": _now()}
        return self.skills.save(sid, item)

    def list_models(self) -> list[dict[str, Any]]:
        return sorted(self.models.list(), key=lambda x: x.get("id", ""))

    def upsert_model(self, payload: dict[str, Any]) -> dict[str, Any]:
        mid = payload.get("id") or f"model-{uuid.uuid4().hex[:8]}"
        item = {**payload, "id": mid, "updatedAt": _now()}
        return self.models.save(mid, item)

    def list_kb(self) -> list[dict[str, Any]]:
        return sorted(self.kb.list(), key=lambda x: x.get("id", ""))

    def upsert_kb(self, payload: dict[str, Any]) -> dict[str, Any]:
        kid = payload.get("id") or f"kb-{uuid.uuid4().hex[:8]}"
        item = {**payload, "id": kid, "updatedAt": _now()}
        return self.kb.save(kid, item)

    def delete_kb(self, kid: str) -> bool:
        return self.kb.delete(kid)
