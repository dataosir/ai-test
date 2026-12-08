# 架构

## 运行时

- 前端 Vite dev server `:5173`，`/api` 代理到后端 `:8000`
- 后端 uvicorn `app.main:app`（AILab API）
- Orchestrator 随进程启动；TaskService 管理跨场景任务

## 目录

```
backend/app/
  main.py
  api/           # HTTP 路由（tasks/kb/assistant/runs/ai_config/auth/...）
  core/          # 配置
  models/        # Run / Task
  services/      # store / orchestrator / task_service / adapters / ai_config / audit
frontend/src/
  pages/         # 工作台 / PRD / KB / 助手 / 流水线 / 配置
  components/    # 布局
  api/           # 客户端
```

## 扩展点

1. `services/adapters` 实现 RealAdapter 并接入 Orchestrator 节点
2. `RunStoreProtocol` → `MySqlRunStore` 切流
3. `auth_mode` 切换飞书 / SSO，审计已落 JSONL
4. 前端占位页（用例生成 / UI 自动化 / 工具）按 Phase 替换
