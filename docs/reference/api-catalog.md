# 内部实现参考 API 目录

> 仅供工程对照，不对用户露出。产品对外以 AILab API 为准。

> 来源：`http://10.9.0.250:8001` SPA chunks（2026-12-08）

## 质量场景流水线 Agent

| Method | Path | 说明 |
|--------|------|------|
| GET | `/api/agent/runs` | 运行列表 `{ok, items[]}` |
| POST | `/api/agent/runs` | 创建运行 `{url, sourceType, prototypeImages?}` → `{ok, run}` |
| GET | `/api/agent/runs/{id}` | 运行详情 `{ok, run}` |
| POST | `/api/agent/runs/{id}/review` | 用例评审通过继续 `{}` → `{ok, run}` |

## 数据构造

| Method | Path | 说明 |
|--------|------|------|
| POST | `/api/agent/data-factory/chat/stream` | SSE 对话造数 `{sessionId, message, baseUrl}` |
| GET | `/api/agent/data-factory/sessions/{id}` | 会话恢复 |

## CaseForge / 用例生成

| Method | Path | 说明 |
|--------|------|------|
| POST | `/api/generate` | 生成用例 |
| POST | `/api/prototypes` | 上传原型 HTML/截图（multipart `files`） |
| GET | `/api/task/{id}` | 生成任务状态 |
| GET | `/api/task/{id}/logs` | 任务日志 |
| GET | `/api/cases?scope=` | 用例列表 |
| POST | `/api/testcases/{id}/sync-testhub` | 同步测试中心 |
| GET | `/api/ui-testcase-tasks` | UI 用例任务 |
| GET | `/api/config-status` | 配置状态 |
| GET | `/api/lark-status` | 飞书状态 |

## AI 配置 / 部署 / 工具（节选）

| Method | Path | 说明 |
|--------|------|------|
| GET | `/api/llm-models?username=` | 模型列表 |
| POST | `/api/llm-models/activate` | 激活模型 |
| GET/POST | `/api/deployment/*` | 前后端/MCP/QA-Agent 部署 |
| GET | `/api/mse/session` | MSE 会话 |
| GET/POST | `/api/sso/*` | SSO 登录 |

## 流水线节点（currentNode）

`parse_input` → `caseforge` → `case_review` → (`ui_automation` ∥ `apifox_automation` ∥ `code_review_automation`) → `submit_bugs` → `write_report` → `__END__`
