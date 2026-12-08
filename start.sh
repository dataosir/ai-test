#!/usr/bin/env bash
# AILab 一键启动前后端
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_PID=""
FRONTEND_PID=""

log() { printf '[eflab] %s\n' "$*"; }

cleanup() {
  log "正在停止..."
  if [[ -n "$FRONTEND_PID" ]] && kill -0 "$FRONTEND_PID" 2>/dev/null; then
    kill "$FRONTEND_PID" 2>/dev/null || true
  fi
  if [[ -n "$BACKEND_PID" ]] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    kill "$BACKEND_PID" 2>/dev/null || true
  fi
  wait 2>/dev/null || true
}
trap cleanup EXIT INT TERM

chmod +x "$ROOT/backend/start.sh" "$ROOT/frontend/start.sh" 2>/dev/null || true

log "启动后端..."
("$ROOT/backend/start.sh") &
BACKEND_PID=$!

BACKEND_PORT="${PORT:-8000}"
for _ in $(seq 1 60); do
  if curl -sf "http://127.0.0.1:${BACKEND_PORT}/api/health" >/dev/null 2>&1 \
    || curl -sf "http://127.0.0.1:${BACKEND_PORT}/docs" >/dev/null 2>&1; then
    break
  fi
  if ! kill -0 "$BACKEND_PID" 2>/dev/null; then
    log "后端进程已退出"
    wait "$BACKEND_PID" || true
    exit 1
  fi
  sleep 0.5
done

log "启动前端..."
("$ROOT/frontend/start.sh") &
FRONTEND_PID=$!

log "就绪："
log "  UI  → http://localhost:5173/efficiency/pipeline"
log "  API → http://127.0.0.1:8000/docs"
log "按 Ctrl+C 停止"

wait -n "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || wait
