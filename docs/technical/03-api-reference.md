# API 参考（AILab）

> 响应统一：`{ "ok": true, ... }`；失败：`{ "ok": false, "error": "..." }` 或 HTTP 4xx。

## 跨场景 Task

### GET `/api/agent/tasks?scene=`

返回 `{ ok, items: TaskSummary[] }`。

### POST `/api/agent/tasks`

Body：`{ scene, title?, input, meta? }`  
`scene`: `prd_analysis` | `kb_qa` | `dev_assistant` | `qa_pipeline`  
创建 `prd_analysis` 时自动跑 Mock 分析。

### POST `/api/agent/tasks/{id}/to-qa`

从任务创建质量流水线 run，返回 `{ ok, task, run }`。

## 知识问答 / 研发助手

### POST `/api/agent/kb/ask/stream`

Body：`{ question, sessionId? }` → SSE：`session` / `citation` / `message` / `done`

### POST `/api/agent/assistant/chat/stream`

Body：`{ message, sessionId? }` → SSE：`session` / `suggestion` / `message` / `done`

## 质量场景流水线

### GET `/api/agent/runs`

返回 `{ ok, items: RunSummary[] }`。

### POST `/api/agent/runs`

Body：

```json
{
  "url": "需求文档：https://...",
  "sourceType": "auto|feishu|yunxiao",
  "prototypeImages": ["proto_xxx"]
}
```

### GET `/api/agent/runs/{id}`

### POST `/api/agent/runs/{id}/review`

仅当 `currentNode=case_review` 且 `review.status=waiting`。

## AI 配置

- `GET/POST /api/ai-config/prompts`
- `GET/POST /api/ai-config/skills`
- `GET/POST /api/ai-config/kb` · `DELETE /api/ai-config/kb/{id}`
- `GET/POST /api/ai-config/llm-models`

## 环境档案 / 造数

- `GET/POST /api/env-profiles` · `DELETE /api/env-profiles/{id}`
- `POST /api/agent/data-factory/chat/stream` Body：`{ sessionId?, message, baseUrl?, envProfileId? }`
- `GET /api/agent/data-factory/sessions/{id}`

## 认证与审计

- `GET /api/auth/me`
- `POST /api/auth/login` Body：`{ provider, token? }`（`debug` 可用）
- `GET /api/auth/audit`

内部实现参考目录见 [../reference/api-catalog.md](../reference/api-catalog.md)。
