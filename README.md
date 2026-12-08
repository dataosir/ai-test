# EFLab · 企服测试提效平台

对照 `http://10.9.0.250:8001`「企服测试平台」的复刻工程。工程组织参考 [TaskWeaver](../agent/TaskWeaver)：产品 / 技术 / 计划文档同仓演进，前后端可一键启动。

## 定位

从飞书 PRD / 云效需求启动一次完整测试流水线：识别需求 → 生成用例 → 人工评审 → UI/接口自动化与代码走查 → 汇总缺陷 → 输出测试报告；并覆盖用例生成、UI 自动化、数据构造、AI 配置与运维工具等周边能力。

## MVP-1（当前实现）

- 测试流水线：粘贴飞书/云效链接创建运行，Mock 编排推进阶段，`case_review` 人工门禁
- 测试记录：按时间倒序列表，进入运行详情（阶段板 + 报告/用例/接口/UI/缺陷 Tab）
- 数据构造：对话页骨架 + SSE Mock 流
- 其余模块：侧栏入口与占位页（功能地图见文档）

## 快速启动

```bash
./start.sh
```

- UI：http://localhost:5173/efficiency/pipeline
- API：http://127.0.0.1:8000/docs

也可分别启动：

```bash
./backend/start.sh    # → http://127.0.0.1:8000/docs
./frontend/start.sh   # → http://localhost:5173/efficiency/pipeline
```

## 文档入口

👉 [docs/README.md](./docs/README.md)

- 产品总览 / 功能地图：`docs/product/`
- 技术方案 / 差距分析 / 进度：`docs/plan/`
- 架构与流水线状态机 / API：`docs/technical/`
- 参考站逆向快照：`docs/reference/`

## 主要接口（流水线）

| Method | Path | 说明 |
|--------|------|------|
| GET | `/api/agent/runs` | 运行列表 |
| POST | `/api/agent/runs` | 创建运行 |
| GET | `/api/agent/runs/{id}` | 运行详情 |
| POST | `/api/agent/runs/{id}/review` | 用例评审通过并继续 |
| POST | `/api/agent/data-factory/chat/stream` | 数据构造 SSE |
| POST | `/api/prototypes` | 上传原型/截图 |

## 技术栈

- 后端：Python FastAPI + 本地 JSON 存储（MVP；后续可换 MySQL）
- 前端：React + Vite + TypeScript
- 编排：进程内 Mock Orchestrator（可替换为真实 CaseForge / UI / Apifox / 云效适配器）
