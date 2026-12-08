from __future__ import annotations

from typing import Protocol

from app.models.run import Run


class RunStoreProtocol(Protocol):
    """Storage port for runs. JSON impl today; MySQL impl later (Phase 5)."""

    def save(self, run: Run) -> Run: ...

    def get(self, run_id: str) -> Run | None: ...

    def list(self) -> list[Run]: ...
