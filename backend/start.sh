#!/usr/bin/env bash
# EFLab 后端一键启动
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

PORT="${PORT:-8000}"
HOST="${HOST:-127.0.0.1}"
RELOAD="${RELOAD:-1}"

log() { printf '[backend] %s\n' "$*"; }
die() { printf '[backend] ERROR: %s\n' "$*" >&2; exit 1; }

if command -v uv >/dev/null 2>&1; then
  if [[ ! -d .venv ]]; then
    log "创建虚拟环境 .venv ..."
    uv venv
  fi
  # shellcheck disable=SC1091
  source .venv/bin/activate
  if [[ ! -x .venv/bin/uvicorn ]] || ! .venv/bin/python -c "import fastapi, uvicorn" >/dev/null 2>&1; then
    log "安装依赖..."
    uv pip install -e ".[dev]"
  else
    log "依赖已就绪"
  fi
else
  command -v python3 >/dev/null 2>&1 || die "未找到 python3 或 uv"
  if [[ ! -d .venv ]]; then
    log "创建虚拟环境 .venv ..."
    python3 -m venv .venv
  fi
  # shellcheck disable=SC1091
  source .venv/bin/activate
  if [[ ! -x .venv/bin/uvicorn ]] || ! python -c "import fastapi, uvicorn" >/dev/null 2>&1; then
    log "安装依赖..."
    pip install -e ".[dev]"
  else
    log "依赖已就绪"
  fi
fi

if [[ ! -f .env ]] && [[ -f .env.example ]]; then
  cp .env.example .env
  log "已从 .env.example 生成 .env"
fi

mkdir -p var

UVICORN_ARGS=(app.main:app --host "$HOST" --port "$PORT")
if [[ "$RELOAD" == "1" || "$RELOAD" == "true" ]]; then
  UVICORN_ARGS+=(--reload)
fi

log "启动 API → http://${HOST}:${PORT}/docs"
exec uvicorn "${UVICORN_ARGS[@]}"
