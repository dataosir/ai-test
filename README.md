# AILab · AI提效平台

面向研发协同的 AI 提效平台：以 Agent 编排串联 **PRD 分析、知识问答、研发助手、质量保障** 等场景。产品 / 技术 / 计划文档同仓演进，前后端可一键启动。

## 定位

测试只是质量保障场景之一。统一 Task + Scene 模型覆盖：

- PRD 分析 → 结构化摘要 → 可一键生成质量场景任务
- 知识问答 → 基于可配置知识库与提示词，SSE 作答并附引用
- 研发助手 → 对话协助与提交说明，可联动质量流水线
- 质量保障 → 场景流水线、运行记录、用例生成、UI 自动化、数据构造

## 当前能力

- 工作台：场景入口 + 最近任务
- PRD 分析 / 知识问答 / 研发助手：Mock Agent 可演示
- 质量场景流水线：创建运行、评审门禁、记录详情（Mock 编排）
- 数据构造：SSE + 可配置环境档案
- AI 配置：Prompt / Skill / KB / LLM 本地持久化
- 平台脚手架：调试登录、审计日志、MySQL Store 端口预留

## 快速启动

```bash
./start.sh
```

- UI：http://localhost:5173/workspace
- API：http://127.0.0.1:8000/docs

也可分别启动：

```bash
./backend/start.sh    # → http://127.0.0.1:8000/docs
./frontend/start.sh   # → http://localhost:5173/workspace
```

## 文档入口

👉 [docs/README.md](./docs/README.md)

- 产品总览 / 功能地图：`docs/product/`
- 技术方案 / 进度：`docs/plan/`
- 架构与流水线状态机 / API：`docs/technical/`

## 主要接口

| Method | Path | 说明 |
|--------|------|------|
| GET/POST | `/api/agent/tasks` | 跨场景任务 |
| POST | `/api/agent/tasks/{id}/to-qa` | 任务转质量流水线 |
| POST | `/api/agent/kb/ask/stream` | 知识问答 SSE |
| POST | `/api/agent/assistant/chat/stream` | 研发助手 SSE |
| GET/POST | `/api/agent/runs*` | 质量场景流水线 |
| GET/POST | `/api/ai-config/*` | Prompt / Skill / KB / LLM |
| GET/POST | `/api/env-profiles` | 造数环境档案 |
| GET/POST | `/api/auth/*` | 调试登录 / 审计 |

## 技术栈

- 后端：Python FastAPI + 本地 JSON 存储（可换 MySQL）
- 前端：React + Vite + TypeScript
- 编排：进程内 Orchestrator + 可替换 Adapter
