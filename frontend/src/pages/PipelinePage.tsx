import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createRun, getRun, listRuns, reviewRun, uploadPrototypes } from "../api/agent";
import { buildFlow, formatTime, sourceLabel } from "../lib/pipeline";
import type { PrototypeImage, Run, RunSummary, SourceType } from "../types/run";

const TABS = [
  { id: "report", title: "测试报告" },
  { id: "cases", title: "用例" },
  { id: "api", title: "接口用例" },
  { id: "ui", title: "UI 用例" },
  { id: "code-review", title: "AI Code Review" },
  { id: "bugs", title: "缺陷" },
] as const;

export function PipelinePage() {
  const { id } = useParams();
  const detailMode = Boolean(id);
  const navigate = useNavigate();

  const [url, setUrl] = useState("");
  const [sourceType, setSourceType] = useState<SourceType>("auto");
  const [prototypes, setPrototypes] = useState<PrototypeImage[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [error, setError] = useState("");
  const [run, setRun] = useState<Run | null>(null);
  const [recent, setRecent] = useState<RunSummary[]>([]);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("report");
  const timer = useRef<number>(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const flow = useMemo(() => buildFlow(run), [run]);

  async function refreshRecent() {
    try {
      const res = await listRuns();
      setRecent((res.items || []).slice(0, 5));
    } catch {
      setRecent([]);
    }
  }

  async function loadRun(runId: string, soft = false) {
    try {
      const res = await getRun(runId);
      setRun(res.run);
      if (!soft) setError("");
    } catch (e) {
      if (!soft) setError(e instanceof Error ? e.message : String(e));
    }
  }

  function startPoll(runId: string) {
    window.clearInterval(timer.current);
    timer.current = window.setInterval(async () => {
      await loadRun(runId, true);
    }, 400);
  }

  useEffect(() => {
    refreshRecent();
    return () => window.clearInterval(timer.current);
  }, []);

  useEffect(() => {
    if (!id) return;
    loadRun(id).then(() => startPoll(id));
  }, [id]);

  useEffect(() => {
    if (run && run.status !== "running") {
      window.clearInterval(timer.current);
      refreshRecent();
    }
  }, [run?.status, run?.id]);

  async function onUpload(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    try {
      const res = await uploadPrototypes(Array.from(files));
      setPrototypes((prev) => [...prev, ...(res.images || [])]);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function onStart() {
    if (!url.trim()) {
      setError("请填写飞书 PRD 或云效链接");
      return;
    }
    setSubmitting(true);
    setError("");
    setTab("report");
    try {
      const res = await createRun({
        url: url.trim(),
        sourceType,
        prototypeImages: prototypes.map((p) => p.id),
      });
      setRun(res.run);
      startPoll(res.run.id);
      await refreshRecent();
      navigate(`/efficiency/records/${res.run.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSubmitting(false);
    }
  }

  async function onReview() {
    if (!run?.id) return;
    setReviewing(true);
    setError("");
    try {
      const res = await reviewRun(run.id);
      setRun(res.run);
      startPoll(res.run.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setReviewing(false);
    }
  }

  const waitingReview = run?.currentNode === "case_review" && run.review?.status === "waiting";
  const bugs = ((run?.bugs?.bugs as Array<Record<string, unknown>>) || []) as Array<
    Record<string, unknown>
  >;

  return (
    <div>
      <div className={`page-head${detailMode ? " detail-head" : ""}`}>
        <div>
          <h1>{detailMode ? "运行详情" : "场景流水线"}</h1>
          {detailMode ? (
            <p>{run?.title || run?.url || "正在读取这次运行"}</p>
          ) : (
            <p>从飞书 PRD 或云效链接启动一次质量场景运行。右侧最近运行只展示最新 5 次。</p>
          )}
        </div>
        {detailMode ? (
          <Link className="ghost" to="/efficiency/records">
            返回运行记录
          </Link>
        ) : null}
      </div>

      {error ? <p className="agent-error">{error}</p> : null}

      {!detailMode ? (
        <div className="agent-grid">
          <section className="agent-panel">
            <label className="field">
              <span>需求输入</span>
              <textarea
                className="agent-input agent-textarea"
                rows={4}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={`一行一个来源，支持飞书文档 / 云效链接 / 云效 ID，例如：
需求文档：https://xxx.feishu.cn/wiki/xxxx
技术文档：https://xxx.feishu.cn/wiki/yyyy`}
              />
            </label>
            <p className="muted" style={{ fontSize: 12, marginTop: -4 }}>
              每行一份文档，前缀写「需求文档:」「技术文档:」即可自动分角色；不写前缀时第一份算需求文档、其余算技术方案。
            </p>

            <label className="field">
              <span>原型参考（可选）</span>
              <input
                ref={fileRef}
                type="file"
                accept=".html,.htm,image/*"
                multiple
                onChange={(e) => onUpload(e.target.files)}
              />
            </label>
            {prototypes.length ? (
              <div className="proto-list">
                {prototypes.map((p) => (
                  <div className="proto-item" key={p.id}>
                    {p.type === "image" ? <img src={p.url} alt={p.name} /> : <span>HTML</span>}
                    <div>
                      <div>{p.name}</div>
                      <div className="muted">{Math.round(p.size / 1024)}KB</div>
                    </div>
                    <button
                      type="button"
                      className="ghost"
                      onClick={() => setPrototypes((prev) => prev.filter((x) => x.id !== p.id))}
                    >
                      移除
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="agent-row">
              <label className="field grow">
                <span>来源</span>
                <select
                  className="agent-input"
                  value={sourceType}
                  onChange={(e) => setSourceType(e.target.value as SourceType)}
                >
                  <option value="auto">自动识别</option>
                  <option value="feishu">飞书 PRD</option>
                  <option value="yunxiao">云效需求</option>
                </select>
              </label>
              <button className="primary" type="button" disabled={submitting} onClick={onStart}>
                {submitting ? "提交中…" : "开始执行"}
              </button>
            </div>
          </section>

          <section className="agent-panel">
            <h3 style={{ marginTop: 0 }}>最近运行</h3>
            {!recent.length ? (
              <p className="muted">暂无记录</p>
            ) : (
              <div className="history-list">
                {recent.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="history-item"
                    onClick={() => navigate(`/efficiency/records/${item.id}`)}
                  >
                    <div>{item.title || item.url.slice(0, 48)}</div>
                    <div className="muted">
                      {sourceLabel(item.sourceType)} · {item.status} · {formatTime(item.createdAt)}
                    </div>
                  </button>
                ))}
              </div>
            )}
            <div style={{ marginTop: 10 }}>
              <Link className="ghost" to="/efficiency/records">
                全部记录
              </Link>
            </div>
          </section>
        </div>
      ) : null}

      {run ? (
        <>
          <div className="summary-row">
            <span className={`status-pill ${run.status === "completed" ? "success" : run.status}`}>
              {run.status}
            </span>
            <span>{sourceLabel(run.sourceType)}</span>
            <span className="muted">{run.currentNode}</span>
            {run.conclusion ? <span>结论：{run.conclusion}</span> : null}
            {waitingReview ? (
              <button className="primary" type="button" disabled={reviewing} onClick={onReview}>
                {reviewing ? "提交中…" : "评审通过，继续"}
              </button>
            ) : null}
          </div>

          <div className="flow-board" aria-label="场景流水线">
            {flow.map((phase) => (
              <div className={`flow-card ${phase.state}`} key={phase.id}>
                <div className="flow-card-head">
                  <h3>
                    {phase.index}. {phase.title}
                  </h3>
                  <span className={`status-pill ${phase.state}`}>
                    {phase.id === "review" && phase.state === "running" ? "待确认" : phase.state}
                  </span>
                </div>
                <p className="muted" style={{ margin: "8px 0 0", fontSize: 12 }}>
                  {phase.summary}
                </p>
                {phase.lanes ? (
                  <div className="flow-lanes">
                    {phase.lanes.map((lane) => (
                      <div className="lane" key={lane.id}>
                        <div>
                          <strong>{lane.title}</strong>
                          <span className={`status-pill ${lane.state}`} style={{ marginLeft: 6 }}>
                            {lane.state}
                          </span>
                        </div>
                        <div className="muted" style={{ marginTop: 4 }}>
                          {lane.summary}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          <div className="tab-row" role="tablist" style={{ marginTop: 16 }}>
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`tab-btn${tab === t.id ? " active" : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.title}
              </button>
            ))}
          </div>

          <div className="tab-body">
            {tab === "report" ? (
              <div className="report-sheet">
                {String(
                  run.report?.markdown ||
                    run.report?.summary ||
                    "报告尚未生成。完成流水线后将在这里展示。",
                )}
              </div>
            ) : null}
            {tab === "cases" ? <CaseTable rows={run.cases} /> : null}
            {tab === "api" ? <ApiTable rows={run.apiCases} /> : null}
            {tab === "ui" ? <UiTable rows={run.uiCases} /> : null}
            {tab === "code-review" ? (
              <pre className="report-sheet">{JSON.stringify(run.codeReview || {}, null, 2)}</pre>
            ) : null}
            {tab === "bugs" ? (
              bugs.length ? (
                <table className="table">
                  <thead>
                    <tr>
                      <th>编号</th>
                      <th>标题</th>
                      <th>严重级别</th>
                      <th>来源</th>
                      <th>状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bugs.map((b) => (
                      <tr key={String(b.id)}>
                        <td>{String(b.id)}</td>
                        <td>{String(b.title || "")}</td>
                        <td>{String(b.severity || "")}</td>
                        <td>{String(b.source || "")}</td>
                        <td>{String(b.status || "")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="muted">暂无缺陷</p>
              )
            ) : null}
          </div>
        </>
      ) : detailMode ? (
        <p className="muted">正在读取这次运行…</p>
      ) : null}
    </div>
  );
}

function CaseTable({ rows }: { rows: Array<Record<string, unknown>> }) {
  if (!rows?.length) return <p className="muted">暂无用例</p>;
  return (
    <table className="table">
      <thead>
        <tr>
          <th>编号</th>
          <th>标题</th>
          <th>优先级</th>
          <th>预期</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={String(r.id)}>
            <td>{String(r.id)}</td>
            <td>{String(r.title || "")}</td>
            <td>{String(r.priority || "")}</td>
            <td>{String(r.expected || "")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ApiTable({ rows }: { rows: Array<Record<string, unknown>> }) {
  if (!rows?.length) return <p className="muted">暂无接口脚本</p>;
  return (
    <table className="table">
      <thead>
        <tr>
          <th>编号</th>
          <th>标题</th>
          <th>方法</th>
          <th>路径</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={String(r.id)}>
            <td>{String(r.id)}</td>
            <td>{String(r.title || "")}</td>
            <td>{String(r.method || "").toUpperCase()}</td>
            <td>{String(r.path || "")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function UiTable({ rows }: { rows: Array<Record<string, unknown>> }) {
  if (!rows?.length) return <p className="muted">暂无 UI 脚本</p>;
  return (
    <table className="table">
      <thead>
        <tr>
          <th>编号</th>
          <th>标题</th>
          <th>优先级</th>
          <th>路由</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={String(r.id)}>
            <td>{String(r.id)}</td>
            <td>{String(r.title || "")}</td>
            <td>{String(r.priority || "")}</td>
            <td>{String(r.route || "")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
