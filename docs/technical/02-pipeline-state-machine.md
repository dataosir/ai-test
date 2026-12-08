# 流水线状态机

## 1. Run 状态

| status | 含义 |
|--------|------|
| `running` | 执行中或等待人工评审 |
| `completed` | 到达 `__END__`，有结论 |
| `failed` | 不可恢复失败 |

## 2. 节点顺序

| currentNode | 标题 | 说明 |
|-------------|------|------|
| `parse_input` | 识别需求 | 解析飞书/云效 URL |
| `caseforge` | 生成用例 | 产出 cases / apiCases / uiCases |
| `case_review` | 用例评审 | `review.status=waiting`，等人点继续 |
| `ui_automation` | UI 自动化 | 可与接口/CR 并行语义（MVP 串行） |
| `apifox_automation` | 接口自动化 | |
| `code_review_automation` | 后端代码走查 | 可 skipped |
| `submit_bugs` | 提交缺陷 | |
| `write_report` | 测试报告 | 写 `report` + `conclusion` |
| `__END__` | 结束 | status→completed |

## 3. 前端阶段板映射

| 板 id | 后端 node |
|-------|-----------|
| recognize | parse_input |
| cases | caseforge |
| review | case_review |
| generate / execute 的 UI lane | ui_automation |
| generate / execute 的 API lane | apifox_automation |
| CR lane | code_review_automation |
| analyze | submit_bugs |
| report | write_report |

## 4. Step 记录

每次节点结束追加：

```json
{
  "node": "caseforge",
  "title": "Caseforge 生成用例",
  "status": "success",
  "summary": "...",
  "at": "ISO-8601",
  "durationMs": 1200,
  "mock": true
}
```

## 5. 评审门禁

1. `caseforge` 成功后进入 `case_review`，`review={status:"waiting", summary:"..."}`
2. 前端展示「评审通过，继续」
3. `POST /api/agent/runs/{id}/review` → `review.status=done`，编排器继续后续节点
