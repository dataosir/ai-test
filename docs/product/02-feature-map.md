# 功能地图

> 版本：0.2 | 产品：AILab · AI提效平台

## 1. 信息架构

| 分组 | 路径 | 名称 | 状态 |
|------|------|------|------|
| 概览 | `/workspace` | 工作台 | **实现** |
| 需求与知识 | `/prd` | PRD 分析 | **实现** |
| 需求与知识 | `/kb` | 知识问答 | **实现** |
| 研发助手 | `/assistant` | 研发助手 | **实现** |
| 质量保障 | `/efficiency/pipeline` | 场景流水线 | **实现** |
| 质量保障 | `/efficiency/records` | 运行记录 | **实现** |
| 质量保障 | `/efficiency/records/:id` | 运行详情 | **实现** |
| 质量保障 | `/efficiency/data-factory` | 数据构造 | **实现** |
| 质量保障 | `/caseforge/*` | 用例生成 | 占位 |
| 质量保障 | `/ui-automation/*` | UI 自动化 | 占位 |
| AI 配置 | `/ai-config/prompts` | 提示词管理 | **实现** |
| AI 配置 | `/ai-config/skills` | Skill 管理 | **实现** |
| AI 配置 | `/ai-config/kb` | 知识库 | **实现** |
| AI 配置 | `/ai-config/llm-models` | LLM 模型 | **实现** |
| 运维工具 | `/tools/*`、`/logs/live` | 工具与日志 | 占位 |

## 2. 场景能力摘要

| 场景 | 能力 |
|------|------|
| 工作台 | 场景卡片 + 最近 Task |
| PRD 分析 | 输入链接/正文 → 结构化摘要 → 转质量流水线 |
| 知识问答 | SSE 作答 + 引用；读取 AI 配置 KB/Prompt |
| 研发助手 | SSE 对话 + 建议操作（提交说明 / 转流水线 / 转 PRD） |
| 场景流水线 | 多行需求输入、阶段板、评审门禁、结果 Tab |
| 数据构造 | 环境档案切换、SSE 造数、步骤 API 回放 |
| AI 配置 | Prompt/Skill/KB/Model 本地持久化并被场景读取 |

## 3. 分阶段交付

| 阶段 | 范围 | 状态 |
|------|------|------|
| Phase 0 | 重品牌 AILab、去业务专属词、侧栏重构 | ✅ |
| Phase 1 | 工作台 + PRD 分析 MVP（Task/scene） | ✅ |
| Phase 2 | 知识问答 + AI 配置打通 | ✅ |
| Phase 3 | 研发助手与质量场景联动 | ✅ |
| Phase 4 | 真实 Adapter + 通用环境造数 | 脚手架 ✅ / Real 待接 |
| Phase 5 | SSO、MySQL、权限审计 | 脚手架 ✅ / 生产待切 |
