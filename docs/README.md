# EFLab 文档中心

> 仓库：`/Users/renwentao/Downloads/wlyd/ai-test`  
> 对照源：`http://10.9.0.250:8001`（企服测试平台）  
> 工程范式参考：TaskWeaver（产品 / 技术 / 计划 / 工程同仓）

## 文档分区

| 分区 | 路径 | 用途 |
|------|------|------|
| 产品 | [product/](./product/) | 产品总览、功能地图 |
| 计划 | [plan/](./plan/) | 参考差距、技术方案、实施进度 |
| 技术 | [technical/](./technical/) | 架构、流水线状态机、API 契约 |
| 工程 | [engineering/](./engineering/) | 落地笔记 |
| 测试 | [testing/](./testing/) | 回归清单 |
| 参考 | [reference/](./reference/) | 参考站逆向 API / 样例 run |

## 推荐阅读顺序

1. [产品总览](./product/01-product-overview.md)
2. [功能地图](./product/02-feature-map.md)
3. [参考站差距分析](./plan/01-reference-gap-analysis.md)
4. [技术方案](./plan/02-technical-plan.md)
5. [流水线状态机](./technical/02-pipeline-state-machine.md)
6. [API 参考](./technical/03-api-reference.md)
7. [实施进度](./plan/03-progress.md)

## 变更约定

- 文档与代码同仓演进：规格在 `product/` / `technical/`，落地笔记在 `engineering/`。
- 与参考站冲突时：产品行为以参考站实测 + 前端 bundle 为准，本仓实现按阶段逼近并回写差距表。
