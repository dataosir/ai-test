from __future__ import annotations

"""Phase 5 scaffold: MySQL-backed RunStore.

Wire by implementing RunStoreProtocol and swapping in app lifespan:

    store: RunStoreProtocol = MySqlRunStore(dsn) if settings.database_url else RunStore(...)

Schema sketch:

    CREATE TABLE runs (
      id VARCHAR(64) PRIMARY KEY,
      payload JSON NOT NULL,
      created_at DATETIME(3) NOT NULL,
      updated_at DATETIME(3) NOT NULL
    );
"""

from app.models.run import Run
from app.services.store_protocol import RunStoreProtocol


class MySqlRunStore(RunStoreProtocol):
    def __init__(self, dsn: str) -> None:
        self.dsn = dsn
        raise NotImplementedError("MySQL RunStore not wired; use JSON RunStore until Phase 5 cutover")

    def save(self, run: Run) -> Run:
        raise NotImplementedError

    def get(self, run_id: str) -> Run | None:
        raise NotImplementedError

    def list(self) -> list[Run]:
        raise NotImplementedError
