#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

HOST="${HOST:-127.0.0.1}"
PORT="${PORT:-5173}"

log() { printf '[frontend] %s\n' "$*"; }
die() { printf '[frontend] ERROR: %s\n' "$*" >&2; exit 1; }

command -v npm >/dev/null 2>&1 || die "未找到 npm，请先安装 Node.js"

if [[ ! -d node_modules ]]; then
  log "安装 npm 依赖..."
  npm install --no-audit --no-fund
else
  log "依赖已就绪"
fi

log "启动 UI → http://${HOST}:${PORT}/efficiency/pipeline"
exec npm run dev -- --host "$HOST" --port "$PORT"
