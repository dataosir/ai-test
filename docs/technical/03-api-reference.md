# API 参考（内部控制台）

> 响应统一：`{ "ok": true, ... }`；失败：`{ "ok": false, "error": "..." }` 或 HTTP 4xx。

## 流水线

### GET `/api/agent/runs`

返回 `{ ok, items: RunSummary[] }`。

`RunSummary`：`id, status, url, sourceType, currentNode, error, createdAt, updatedAt, title, conclusion`

### POST `/api/agent/runs`

Body：

```json
{
  "url": "需求文档：https://xxx.feishu.cn/wiki/...",
  "sourceType": "auto|feishu|yunxiao",
  "prototypeImages": ["proto_xxx"]
}
```

返回 `{ ok, run }`（完整 Run）。

### GET `/api/agent/runs/{id}`

返回 `{ ok, run }`。

### POST `/api/agent/runs/{id}/review`

Body：`{}`。仅当 `currentNode=case_review` 且 `review.status=waiting` 时成功。

## 原型

### POST `/api/prototypes`

`multipart/form-data` 字段 `files`。返回 `{ ok, images: [{id,url,name,size,type}] }`。

## 数据构造

### POST `/api/agent/data-factory/chat/stream`

Body：`{ sessionId?, message, baseUrl? }`  
`Accept: text/event-stream`，事件含 session / message / step / done。

### GET `/api/agent/data-factory/sessions/{id}`

返回 `{ ok, session }`。

完整参考站目录见 [../reference/api-catalog.md](../reference/api-catalog.md)。
