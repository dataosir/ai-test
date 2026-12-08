# 技术方案

## 1. 总体架构

```
浏览器 (React)
  │  /efficiency/pipeline|records|data-factory
  │  Vite 代理 /api → :8000
  ▼
FastAPI
  ├─ /api/agent/runs*          流水线 CRUD + 评审
  ├─ /api/agent/data-factory/* 造数会话 / SSE
  ├─ /api/prototypes           原型上传
  └─ /api/*                    后续 CaseForge / LLM / 部署
        │
        ▼
  Orchestrator（进程内）
  ├─ Mock adapters（默认）
  └─ Real adapters（后续：Feishu / CaseForge MCP / UI / Apifox / Yunxiao）
        │
        ▼
  RunStore（var/runs/*.json）  → 后续 MySQL
```

## 2. 设计原则

1. **契约优先**：对外 JSON 字段名与参考站对齐（`currentNode`、`uiAutomation`、`ok` 包装），降低前端迁移成本。
2. **编排唯一写入口**：只有 Orchestrator 推进 `currentNode` / `steps` / 产物字段。
3. **适配器可替换**：每个节点一个 adapter protocol；Mock 与 Real 共享同一 run 模型。
4. **人工门禁显式**：`case_review` 进入 `review.status=waiting`，必须 `POST /review` 才继续。
5. **本地可跑**：无 MySQL / Redis 依赖即可演示主路径。

## 3. 模块划分

| 层 | 路径 | 职责 |
|----|------|------|
| API | `backend/app/api/` | HTTP 契约、校验、错误包装 |
| 模型 | `backend/app/models/` | Run / Step / Case / Session pydantic |
| 编排 | `backend/app/services/orchestrator.py` | 状态机推进、并发 run 调度 |
| 存储 | `backend/app/services/store.py` | JSON 持久化 |
| 适配 | `backend/app/services/adapters/` | Mock / Real |
| 前端页 | `frontend/src/pages/` | Pipeline / Records / DataFactory / Placeholder |
| 前端 API | `frontend/src/api/` | fetch 封装 |

## 4. 流水线节点

见 [02-pipeline-state-machine.md](../technical/02-pipeline-state-machine.md)。

## 5. 存储

MVP 使用 `backend/var/runs/{id}.json` 与 `backend/var/prototypes/`。  
后续迁移 MySQL 时保持 run schema 不变，仅替换 Store 实现。

## 6. 前端路由

与参考站路径对齐，便于对照验收：

- `/efficiency/pipeline`
- `/efficiency/records`
- `/efficiency/records/:id`
- `/efficiency/data-factory`

## 7. 安全（后续）

- 飞书 OAuth / 内网 SSO
- 部署口令头 `X-Deploy-Token`
- 上传类型/大小校验（已有雏形）
- 生产关闭匿名调试身份
