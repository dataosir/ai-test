import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { createTask, getTask, taskToQa, type Task } from "../api/tasks";

export function PrdPage() {
  const [params] = useSearchParams();
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [task, setTask] = useState<Task | null>(null);

  useEffect(() => {
    const id = params.get("task");
    if (!id) return;
    getTask(id)
      .then((res) => {
        setTask(res.task);
        setInput(res.task.input || "");
      })
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, [params]);

  async function analyze() {
    if (!input.trim()) return;
    setBusy(true);
    setError("");
    try {
      const res = await createTask({ scene: "prd_analysis", input: input.trim() });
      setTask(res.task);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function toQa() {
    if (!task) return;
    setBusy(true);
    setError("");
    try {
      const res = await taskToQa(task.id, task.input.split("\n")[0]);
      setTask(res.task);
      window.location.href = `/efficiency/records/${res.run.id}`;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  }

  const result = (task?.result || {}) as {
    goals?: string[];
    scope?: string[];
    risks?: string[];
    acceptance?: string[];
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>PRD 分析</h1>
          <p>粘贴飞书 / 云效链接或需求正文，生成结构化摘要，并可一键拉起质量场景。</p>
        </div>
      </div>
      {error ? <p className="agent-error">{error}</p> : null}
      <div className="agent-grid">
        <section className="agent-panel">
          <label className="field">
            <span>需求输入</span>
            <textarea
              className="agent-textarea"
              rows={12}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={"需求文档: https://...\n技术文档: https://...\n或直接粘贴 PRD 正文"}
            />
          </label>
          <button type="button" className="primary" disabled={busy || !input.trim()} onClick={analyze}>
            {busy ? "分析中…" : "开始分析"}
          </button>
        </section>
        <section className="agent-panel">
          {!task ? (
            <p className="muted">分析结果会出现在这里。</p>
          ) : (
            <>
              <h3 style={{ marginTop: 0 }}>{task.title}</h3>
              <p className="muted" style={{ fontSize: 12 }}>
                {task.conclusion} · {task.status}
              </p>
              <ResultList title="目标" items={result.goals} />
              <ResultList title="范围" items={result.scope} />
              <ResultList title="风险" items={result.risks} />
              <ResultList title="验收点" items={result.acceptance} />
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <button type="button" className="primary" disabled={busy} onClick={toQa}>
                  生成质量场景任务
                </button>
                {task.linkedRunId ? (
                  <Link className="ghost" to={`/efficiency/records/${task.linkedRunId}`}>
                    查看流水线
                  </Link>
                ) : null}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function ResultList({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <div style={{ marginTop: 12 }}>
      <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>
        {title}
      </div>
      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13 }}>
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  );
}
