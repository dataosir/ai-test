# 参考站差距分析

> 对照：`http://10.9.0.250:8001`（2026-12-08 逆向）  
> 本仓：EFLab MVP-1

## 1. 总体差异

| 维度 | 参考站 | EFLab |
|------|--------|-------|
| 前端 | Vue 3 + Element Plus | React + Vite |
| 后端 | Java（Spring 风格 404） | FastAPI |
| 编排 | 真实 MCP / Skill / 执行器 | Mock Orchestrator |
| 存储 | 未知（服务端持久化） | 本地 JSON 文件 |
| 登录 | 飞书扫码（可关） | 调试开放身份 |

## 2. 流水线差距

| 能力 | 参考站 | MVP-1 | 备注 |
|------|--------|-------|------|
| 创建 run | ✅ | ✅ | 契约对齐 `{url,sourceType,prototypeImages}` |
| 列表 / 详情 | ✅ | ✅ | 字段对齐 `currentNode/steps/...` |
| 评审继续 | ✅ | ✅ | `POST .../review` |
| 飞书/云效解析 | ✅ | Mock | 解析 URL 形态，不拉真实文档 |
| CaseForge MCP | ✅ | Mock | 生成样例 cases/apiCases/uiCases |
| UI 执行器 | ✅ | Mock | 填充 passed/failed 计数 |
| Apifox | ✅ | Mock | |
| AI Code Review | ✅ | Mock | 默认 skipped |
| 云效缺陷 | ✅ | Mock | |
| 测试报告 | ✅ | Mock | markdown 摘要 |
| 原型上传 | ✅ `/api/prototypes` | ✅ 存本地 | 不驱动真实探索 |
| 对话记录 | ✅ | ✅ 样例 dialogues | |

## 3. 周边模块

| 模块 | 参考站 | MVP-1 |
|------|--------|-------|
| 测试记录 | ✅ | ✅ |
| 数据构造 | ✅ 真实造数 | 骨架 + SSE Mock |
| 用例生成 CaseForge 页 | ✅ | 占位 |
| UI 自动化页 | ✅ | 占位 |
| AI 配置 | ✅ | 占位 |
| 工具台 / 部署 | ✅ | 占位 |

## 4. 优先补齐顺序

1. 流水线契约稳定 + 前端主路径体验  
2. `/api/prototypes` + CaseForge 生成页  
3. 适配器接口抽象（Feishu / Yunxiao / UI / Apifox）  
4. 数据构造接本地业务代码  
5. 工具与 SSO
