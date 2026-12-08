from __future__ import annotations

from typing import Annotated

from fastapi import Request

from app.services.orchestrator import Orchestrator
from app.services.store import RunStore


def get_store(request: Request) -> RunStore:
    return request.app.state.store


def get_orchestrator(request: Request) -> Orchestrator:
    return request.app.state.orchestrator


StoreDep = Annotated[RunStore, ...]
OrchDep = Annotated[Orchestrator, ...]
