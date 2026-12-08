# MVP-1 脚手架落地笔记

- 后端：FastAPI + 进程内 Mock Orchestrator + JSON RunStore（`backend/var`）
- 前端：React Router，路径对齐参考站 `/efficiency/*`
- 启动：根目录 `./start.sh`；无 MySQL 依赖
- 人工门禁：`case_review` → `POST /api/agent/runs/{id}/review`
- 已知简化：UI/API/CR 节点串行推进；真实 MCP/飞书/云效未接
