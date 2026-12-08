# 工程落地笔记

## 启动

- `./start.sh` 同时拉起前后端
- 默认首页：`/workspace`

## 关键约定

- 前端：React Router；质量场景路径仍用 `/efficiency/*`，新场景用 `/prd` `/kb` `/assistant`
- 后端：FastAPI；跨场景走 `/api/agent/tasks`，质量流水线仍走 `/api/agent/runs`

## 数据目录

```
backend/var/
  runs/           质量流水线
  tasks/          跨场景任务
  sessions/       造数会话
  env_profiles/   环境档案
  ai_config/      prompts|skills|models|kb
  audit/          events.jsonl
  prototypes/     上传原型
```

## 品牌

对外统一 **AILab · AI提效平台**，代码包名与 API title 同步为 AILab。
