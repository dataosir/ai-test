from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api import agent, ai_config, assistant, auth, data_factory, env_profiles, kb, prototypes, tasks
from app.core.config import get_settings
from app.services.ai_config_service import AiConfigService
from app.services.audit import AuditLog
from app.services.json_store import JsonDirStore
from app.services.orchestrator import Orchestrator
from app.services.store import RunStore
from app.services.task_service import TaskService


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    store = RunStore(settings.data_path)
    orch = Orchestrator(store, settings)
    tasks_svc = TaskService(JsonDirStore(settings.data_path / "tasks"))
    ai_cfg = AiConfigService(settings.data_path)
    audit = AuditLog(settings.data_path / "audit" / "events.jsonl")
    env_store = JsonDirStore(settings.data_path / "env_profiles")
    if not env_store.list():
        env_store.save(
            "env-default",
            {
                "id": "env-default",
                "name": "默认业务环境",
                "baseUrl": "",
                "description": "通用造数环境档案，可按项目配置 baseUrl / 分支",
                "branch": "main",
                "updatedAt": "2026-12-08T00:00:00Z",
            },
        )
    app.state.settings = settings
    app.state.store = store
    app.state.orchestrator = orch
    app.state.tasks = tasks_svc
    app.state.ai_config = ai_cfg
    app.state.audit = audit
    app.state.env_profiles = env_store
    await orch.start()
    try:
        yield
    finally:
        await orch.stop()


app = FastAPI(title="AILab API", version="0.2.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(agent.router)
app.include_router(tasks.router)
app.include_router(kb.router)
app.include_router(assistant.router)
app.include_router(ai_config.router)
app.include_router(auth.router)
app.include_router(env_profiles.router)
app.include_router(data_factory.router)
app.include_router(prototypes.router)


@app.get("/api/health")
def health() -> dict:
    return {"ok": True, "service": "ailab"}


settings = get_settings()
settings.data_path.mkdir(parents=True, exist_ok=True)
(settings.data_path / "prototypes").mkdir(parents=True, exist_ok=True)
app.mount(
    "/files/prototypes",
    StaticFiles(directory=str(settings.data_path / "prototypes")),
    name="prototypes",
)
