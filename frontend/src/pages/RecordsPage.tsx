import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listRuns } from "../api/agent";
import { formatTime, sourceLabel, statusLabel } from "../lib/pipeline";
import type { RunSummary } from "../types/run";

export function RecordsPage() {
  const [items, setItems] = useState<RunSummary[]>([]);
  const [q, setQ] = useState("");
  const [source, setSource] = useState("all");
  const [status, setStatus] = useState("all");
  const [error, setError] = useState("");

  useEffect(() => {
    listRuns()
      .then((res) => setItems(res.items || []))
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  const filtered = useMemo(() => {
    return items.filter((it) => {
      if (source !== "all" && it.sourceType !== source) return false;
      if (status !== "all" && it.status !== status) return false;
      if (q.trim()) {
        const hay = `${it.title} ${it.url} ${it.id}`.toLowerCase();
        if (!hay.includes(q.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [items, q, source, status]);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>运行记录</h1>
          <p>按运行时间倒序查看全部质量场景流水线记录。</p>
        </div>
        <Link className="primary" to="/efficiency/pipeline">
          新建运行
        </Link>
      </div>
      {error ? <p className="agent-error">{error}</p> : null}
      <div className="filters">
        <input
          className="agent-input"
          style={{ maxWidth: 260 }}
          placeholder="搜索需求名称"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="agent-input" style={{ maxWidth: 160 }} value={source} onChange={(e) => setSource(e.target.value)}>
          <option value="all">全部来源</option>
          <option value="feishu">飞书 PRD</option>
          <option value="yunxiao">云效需求</option>
        </select>
        <select className="agent-input" style={{ maxWidth: 160 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">全部状态</option>
          <option value="running">进行中</option>
          <option value="completed">已完成</option>
          <option value="failed">失败</option>
        </select>
        <button
          type="button"
          className="ghost"
          onClick={() => {
            setQ("");
            setSource("all");
            setStatus("all");
          }}
        >
          重置
        </button>
      </div>

      {!filtered.length ? (
        <p className="muted">{items.length ? "没有符合条件的记录" : "还没有运行记录"}</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>需求</th>
              <th>来源</th>
              <th>结论</th>
              <th>状态</th>
              <th>运行时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((it) => (
              <tr key={it.id}>
                <td>{it.title || it.url || "未命名需求"}</td>
                <td>{sourceLabel(it.sourceType)}</td>
                <td>{it.conclusion || "—"}</td>
                <td>
                  <span className={`status-pill ${it.status === "completed" ? "success" : it.status}`}>
                    {statusLabel(it.status)}
                  </span>
                </td>
                <td>{formatTime(it.createdAt)}</td>
                <td>
                  <Link to={`/efficiency/records/${it.id}`}>查看详情</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
