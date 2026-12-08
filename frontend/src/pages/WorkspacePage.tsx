import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listTasks, type TaskSummary } from "../api/tasks";

const SCENES = [
  {
    to: "/prd",
    title: "PRD 分析",
    desc: "粘贴需求链接或正文，生成目标 / 范围 / 风险 / 验收点。",
  },
  {
    to: "/kb",
    title: "知识问答",
    desc: "基于已配置知识库作答，并展示引用片段。",
  },
  {
    to: "/assistant",
    title: "研发助手",
    desc: "仓内问答、改动建议、提交说明；可联动质量场景。",
  },
  {
    to: "/efficiency/pipeline",
    title: "质量场景流水线",
    desc: "需求 → 用例 → 评审 → 自动化 → 缺陷 → 报告。",
  },
];

const SCENE_LABEL: Record<string, string> = {
  prd_analysis: "PRD 分析",
  kb_qa: "知识问答",
  dev_assistant: "研发助手",
  qa_pipeline: "质量场景",
};

export function WorkspacePage() {
  const [items, setItems] = useState<TaskSummary[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    listTasks()
      .then((res) => setItems((res.items || []).slice(0, 8)))
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>工作台</h1>
          <p>AILab 多场景入口。选择场景开始，或从最近任务继续。</p>
        </div>
      </div>
      {error ? <p className="agent-error">{error}</p> : null}
      <div className="scene-grid">
        {SCENES.map((s) => (
          <Link className="scene-card" key={s.to} to={s.to}>
            <h3>{s.title}</h3>
            <p>{s.desc}</p>
          </Link>
        ))}
      </div>
      <h2 className="section-title">最近任务</h2>
      {!items.length ? (
        <p className="muted">暂无任务。从上方场景开始一次分析或问答。</p>
      ) : (
        <div className="history-list">
          {items.map((it) => (
            <Link
              className="history-item"
              key={it.id}
              to={
                it.scene === "prd_analysis"
                  ? `/prd?task=${it.id}`
                  : it.scene === "kb_qa"
                    ? "/kb"
                    : it.scene === "dev_assistant"
                      ? "/assistant"
                      : "/efficiency/records"
              }
            >
              <div className="history-item-row">
                <strong>{it.title || it.id}</strong>
                <span className="status-pill">{SCENE_LABEL[it.scene] || it.scene}</span>
              </div>
              <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                {it.status} · {new Date(it.createdAt).toLocaleString()}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
