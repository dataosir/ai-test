# 技术方案

## 1. 总体架构

```
浏览器 (React)
  │  /workspace /prd /kb /assistant
  │  /efficiency/pipeline|records|data-factory
  │  Vite 代理 /api → :8000
  ▼
FastAPI · AILab API
  ├─ /api/agent/tasks*         跨场景 Task
  ├─ /api/agent/kb/*           知识问答 SSE
  ├─ /api/agent/assistant/*    研发助手 SSE
  ├─ /api/agent/runs*          质量流水线
  ├─ /api/agent/data-factory/* 造数 SSE
  ├─ /api/ai-config/*          Prompt/Skill/KB/LLM
  ├─ /api/env-profiles         环境档案
  └─ /api/auth/*               登录 / 审计
        │
        ▼
  TaskService + Orchestrator
  ├─ Mock adapters（默认）
  └─ Real adapters（后续）
        │
        ▼
  JSON stores（tasks / runs / ai_config / env_profiles）
  → 后续 MySQL（RunStoreProtocol）
```

## 2. 设计原则

1. **Scene 优先**：`prd_analysis` / `kb_qa` / `dev_assistant` / `qa_pipeline` 共用 Task 模型。
2. **编排唯一写入口**：质量场景仅 Orchestrator 推进节点。
3. **适配器可替换**：`Adapter` 协议；Mock 与 Real 同契约。
4. **人工门禁显式**：`case_review` 等待 `POST /review`。
5. **本地可跑**：无 MySQL / Redis 即可演示主路径。

## 3. 模块划分

| 层 | 路径 | 职责 |
|----|------|------|
| API | `backend/app/api/` | HTTP 契约 |
| 模型 | `backend/app/models/` | Run / Task |
| 编排 | `services/orchestrator.py` / `task_service.py` | 状态推进 |
| 适配 | `services/adapters/` | Mock / Real stub |
| 配置 | `services/ai_config_service.py` | Prompt/KB 等 |
| 前端 | `frontend/src/pages/` | 各场景页 |

## 4. 存储

- 默认：`backend/var/**/*.json` + `audit/events.jsonl`
- Phase 5：实现 `MySqlRunStore`，经 `RunStoreProtocol` 替换

## 5. 前端路由

- `/workspace` `/prd` `/kb` `/assistant`
- `/efficiency/pipeline|records|data-factory`（质量场景，路径暂留）
- `/ai-config/*`

## 6. 安全

- `auth_mode=debug` 默认开放调试身份
- SSO（飞书等）返回 501 直至配置
- 审计：`AuditLog` 记录配置与登录事件
