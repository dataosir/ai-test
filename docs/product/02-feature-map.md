# 功能地图

> 版本：0.1 | 依据：参考站路由 / 帮助文案 / API 目录

## 1. 信息架构

| 分组 | 路径 | 名称 | MVP-1 |
|------|------|------|-------|
| 概览 | `/workspace` | 工作台 | 占位 |
| 日志中心 | `/logs/live` | 实时日志 | 占位 |
| 用例生成 | `/caseforge/generate` | 测试用例生成 | 占位 |
| 用例生成 | `/caseforge/p0` | P0 用例 | 占位 |
| 用例生成 | `/caseforge/cases` | 全部用例 | 占位 |
| UI 自动化 | `/ui-automation` | AI + UI 自动化 | 占位 |
| UI 自动化 | `/ui-automation/tasks` | 生成的测试用例 | 占位 |
| UI 自动化 | `/ui-automation/environments` | 环境账号 | 占位 |
| AI 生成配置 | `/ai-config/prompts` | 提示词管理 | 占位 |
| AI 生成配置 | `/ai-config/skills` | 用例生成 Skill | 占位 |
| AI 生成配置 | `/ai-config/kb` | 知识图谱 | 占位 |
| AI 生成配置 | `/ai-config/llm-models` | LLM 模型列表 | 占位 |
| 测试提效 | `/efficiency/pipeline` | 测试流水线 | **实现** |
| 测试提效 | `/efficiency/records` | 测试记录 | **实现** |
| 测试提效 | `/efficiency/records/:id` | 运行详情 | **实现** |
| 测试提效 | `/efficiency/data-factory` | 数据构造 | **骨架** |
| 工具 | `/tools/platform` | 测试工具 | 占位 |
| 工具 | `/tools/mse` | 配置管理 | 占位 |
| 工具 | `/tools/mock` | Mock 配置 | 占位 |
| 工具 | `/tools/mq-mock` | MQ 模拟发送 | 占位 |
| 工具 | `/tools/redis-cache` | Redis 缓存 | 占位 |
| 工具 | `/tools/schedules` | 定时任务 | 占位 |
| 工具 | `/tools/deploy` | 部署最新代码 | 占位 |
| 企服灵工 | `/csp-staffing-quality/env-regions` | 各税地域名 | 占位 |

## 2. 测试流水线页面能力

| 能力 | 说明 |
|------|------|
| 需求输入 | 多行：飞书 / 云效链接 / ID；前缀「需求文档:」「技术文档:」分角色 |
| 来源类型 | `auto` / `feishu` / `yunxiao` |
| 原型参考 | HTML 原型 1 个，或截图最多 8 张，不可混传；单文件 ≤10MB |
| 最近运行 | 右侧最新 5 条，可点进详情 |
| 阶段板 | 识别 → 用例 → 评审 → 生成脚本(UI/API/CR) → 运行 → 分析 → 报告 |
| 对话记录 | 按节点查看 MCP / 模型 / 工具对话 |
| 结果 Tab | 报告 / 用例 / 接口用例 / UI 用例 / Code Review / 缺陷 |
| 评审门禁 | `review.status=waiting` 时显示「评审通过，继续」 |

## 3. 数据构造页面能力

| 能力 | 说明 |
|------|------|
| 对话造数 | SSE 流式回复，页面操作步骤实时列出接口入参/返回 |
| 会话恢复 | `localStorage` 存 sessionId，可恢复 |
| 约束 | 使用本地业务代码；只打登记过的测试环境三端 |

## 4. 分阶段交付

| 阶段 | 范围 |
|------|------|
| MVP-1 | 流水线 Mock 闭环 + 记录 + 造数骨架 + 全站导航 |
| MVP-2 | CaseForge / 原型上传 / 用例生成页实装 |
| MVP-3 | UI 自动化 + Apifox + 缺陷/报告 Skill |
| MVP-4 | AI 配置（Prompt/Skill/KB/LLM） |
| MVP-5 | 工具台与部署、登录/SSO |
