from __future__ import annotations

import json
import threading
from pathlib import Path

from app.models.run import Run


class RunStore:
    """JSON RunStore. Swap for MySQL via RunStoreProtocol without changing Orchestrator."""

    def __init__(self, root: Path) -> None:
        self.root = root
        self.runs_dir = root / "runs"
        self.prototypes_dir = root / "prototypes"
        self.sessions_dir = root / "sessions"
        self.runs_dir.mkdir(parents=True, exist_ok=True)
        self.prototypes_dir.mkdir(parents=True, exist_ok=True)
        self.sessions_dir.mkdir(parents=True, exist_ok=True)
        self._lock = threading.RLock()

    def _path(self, run_id: str) -> Path:
        return self.runs_dir / f"{run_id}.json"

    def _atomic_write(self, path: Path, text: str) -> None:
        tmp = path.with_suffix(path.suffix + ".tmp")
        tmp.write_text(text, encoding="utf-8")
        tmp.replace(path)

    def save(self, run: Run) -> Run:
        with self._lock:
            path = self._path(run.id)
            self._atomic_write(path, run.model_dump_json(indent=2))
            return run

    def get(self, run_id: str) -> Run | None:
        with self._lock:
            path = self._path(run_id)
            if not path.exists():
                return None
            return Run.model_validate_json(path.read_text(encoding="utf-8"))

    def list(self) -> list[Run]:
        with self._lock:
            items: list[Run] = []
            for path in self.runs_dir.glob("*.json"):
                try:
                    items.append(Run.model_validate_json(path.read_text(encoding="utf-8")))
                except Exception:  # noqa: BLE001
                    continue
            items.sort(key=lambda r: r.createdAt, reverse=True)
            return items

    def save_session(self, session_id: str, payload: dict) -> None:
        path = self.sessions_dir / f"{session_id}.json"
        self._atomic_write(path, json.dumps(payload, ensure_ascii=False, indent=2))

    def get_session(self, session_id: str) -> dict | None:
        path = self.sessions_dir / f"{session_id}.json"
        if not path.exists():
            return None
        return json.loads(path.read_text(encoding="utf-8"))
