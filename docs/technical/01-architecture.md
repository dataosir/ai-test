# 架构

## 运行时

- 前端 Vite dev server `:5173`，`/api` 代理到后端 `:8000`
- 后端 uvicorn `app.main:app`
- 编排器随 API 进程启动，后台 asyncio 任务推进 running runs

## 目录

```
backend/app/
  main.py
  api/           # HTTP 路由
  core/          # 配置
  models/        # pydantic
  services/      # store / orchestrator / adapters
frontend/src/
  pages/         # 路由页面
  components/    # 布局与流水线组件
  api/           # 客户端
  types/         # 与后端对齐的类型
```

## 扩展点

1. `Orchestrator._run_node(node)` 内调用 adapter
2. `RunStore` 换 MySQL
3. 前端 Placeholder 页逐步替换为实装
