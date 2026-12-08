from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api import agent, data_factory, prototypes
from app.core.config import get_settings
from app.services.orchestrator import Orchestrator
from app.services.store import RunStore


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    store = RunStore(settings.data_path)
    orch = Orchestrator(store, settings)
    app.state.settings = settings
    app.state.store = store
    app.state.orchestrator = orch
    await orch.start()
    try:
        yield
    finally:
        await orch.stop()


app = FastAPI(title="EFLab API", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(agent.router)
app.include_router(data_factory.router)
app.include_router(prototypes.router)


@app.get("/api/health")
def health() -> dict:
    return {"ok": True, "service": "eflab"}


# Serve uploaded prototypes for preview (avoid clashing with POST /api/prototypes)
settings = get_settings()
settings.data_path.mkdir(parents=True, exist_ok=True)
(settings.data_path / "prototypes").mkdir(parents=True, exist_ok=True)
app.mount(
    "/files/prototypes",
    StaticFiles(directory=str(settings.data_path / "prototypes")),
    name="prototypes",
)
