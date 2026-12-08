from __future__ import annotations

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel

router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginBody(BaseModel):
    provider: str = "debug"
    token: str = ""


@router.get("/me")
def me(request: Request) -> dict:
    user = getattr(request.state, "user", None) or {
        "id": "debug-user",
        "name": "调试用户",
        "roles": ["admin"],
        "provider": "debug",
    }
    return {"ok": True, "user": user}


@router.post("/login")
def login(body: LoginBody, request: Request) -> dict:
    """SSO scaffold: debug provider always succeeds; others return not configured."""
    audit = request.app.state.audit
    if body.provider == "debug":
        user = {"id": "debug-user", "name": "调试用户", "roles": ["admin"], "provider": "debug"}
        audit.log("auth.login", {"provider": "debug"}, actor=user["id"])
        return {"ok": True, "user": user, "token": "debug-token"}
    if body.provider in ("feishu", "sso"):
        audit.log("auth.login.denied", {"provider": body.provider, "reason": "not_configured"})
        return JSONResponse(
            {"ok": False, "error": f"{body.provider} SSO 尚未配置，请使用 debug 或联系管理员"},
            status_code=501,
        )
    return JSONResponse({"ok": False, "error": "unknown provider"}, status_code=400)


@router.get("/audit")
def audit_tail(request: Request, limit: int = 50) -> dict:
    return {"ok": True, "items": request.app.state.audit.tail(limit)}
