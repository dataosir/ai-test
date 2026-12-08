# 回归清单（MVP-1）

## 启动

- [ ] `./start.sh` 拉起前后端
- [ ] `/api/health` 返回 ok
- [ ] UI 打开 `/efficiency/pipeline`

## 流水线

- [ ] 空 URL 创建提示错误
- [ ] 提交飞书链接后进入详情并出现阶段板
- [ ] 自动推进到 `case_review`，显示「评审通过，继续」
- [ ] 点击继续后跑到 completed，报告 Tab 有 markdown
- [ ] 用例 / 接口 / UI Tab 有 Mock 数据

## 记录

- [ ] `/efficiency/records` 列表可见
- [ ] 筛选来源/状态生效
- [ ] 查看详情可回看同一 run

## 数据构造

- [ ] 发送消息出现流式回复
- [ ] 右侧出现登录步骤与接口入参返回
- [ ] 刷新后可按 session 恢复（若仍有效）
