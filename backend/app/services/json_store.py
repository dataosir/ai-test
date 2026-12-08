from __future__ import annotations

import json
import threading
from pathlib import Path
from typing import Any


class JsonDirStore:
    """Generic JSON file store under a directory."""

    def __init__(self, root: Path) -> None:
        self.root = root
        self.root.mkdir(parents=True, exist_ok=True)
        self._lock = threading.RLock()

    def _path(self, key: str) -> Path:
        safe = key.replace("/", "_")
        return self.root / f"{safe}.json"

    def _atomic_write(self, path: Path, text: str) -> None:
        tmp = path.with_suffix(path.suffix + ".tmp")
        tmp.write_text(text, encoding="utf-8")
        tmp.replace(path)

    def save(self, key: str, payload: dict[str, Any]) -> dict[str, Any]:
        with self._lock:
            path = self._path(key)
            self._atomic_write(path, json.dumps(payload, ensure_ascii=False, indent=2))
            return payload

    def get(self, key: str) -> dict[str, Any] | None:
        with self._lock:
            path = self._path(key)
            if not path.exists():
                return None
            return json.loads(path.read_text(encoding="utf-8"))

    def list(self) -> list[dict[str, Any]]:
        with self._lock:
            items: list[dict[str, Any]] = []
            for path in self.root.glob("*.json"):
                try:
                    items.append(json.loads(path.read_text(encoding="utf-8")))
                except Exception:  # noqa: BLE001
                    continue
            return items

    def delete(self, key: str) -> bool:
        with self._lock:
            path = self._path(key)
            if not path.exists():
                return False
            path.unlink()
            return True
