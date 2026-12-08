from __future__ import annotations

from typing import Any, Protocol


class Adapter(Protocol):
    """Quality-scene node adapter. Mock and Real share this contract."""

    name: str

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        """Execute one pipeline node; return artifact payload."""
        ...


class MockAdapter:
    name = "mock"

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        node = context.get("node", "unknown")
        return {"ok": True, "adapter": self.name, "node": node, "mock": True}


class RealAdapterStub:
    """Placeholder for Feishu / CaseForge / UI / Apifox / Yunxiao adapters."""

    name = "real_stub"

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        return {
            "ok": False,
            "adapter": self.name,
            "node": context.get("node"),
            "error": "Real adapter not wired yet; use MockAdapter",
        }
