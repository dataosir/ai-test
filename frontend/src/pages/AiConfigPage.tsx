import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  deleteKb,
  listKb,
  listModels,
  listPrompts,
  listSkills,
  upsertKb,
  upsertModel,
  upsertPrompt,
  upsertSkill,
} from "../api/aiConfig";

type Kind = "prompts" | "skills" | "kb" | "llm-models";

function kindFromPath(pathname: string): Kind {
  if (pathname.includes("/skills")) return "skills";
  if (pathname.includes("/kb")) return "kb";
  if (pathname.includes("/llm-models")) return "llm-models";
  return "prompts";
}

const TITLES: Record<Kind, string> = {
  prompts: "提示词管理",
  skills: "Skill 管理",
  kb: "知识库",
  "llm-models": "LLM 模型",
};

export function AiConfigPage() {
  const loc = useLocation();
  const kind = kindFromPath(loc.pathname);
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState({ title: "", content: "", description: "", name: "", provider: "local" });
  const [busy, setBusy] = useState(false);

  async function reload() {
    setError("");
    try {
      if (kind === "prompts") setItems((await listPrompts()).items || []);
      if (kind === "skills") setItems((await listSkills()).items || []);
      if (kind === "kb") setItems((await listKb()).items || []);
      if (kind === "llm-models") setItems((await listModels()).items || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  useEffect(() => {
    reload();
    setDraft({ title: "", content: "", description: "", name: "", provider: "local" });
  }, [kind]);

  async function save() {
    setBusy(true);
    setError("");
    try {
      if (kind === "prompts") {
        await upsertPrompt({ title: draft.title || "未命名", content: draft.content || " ", scene: "" });
      } else if (kind === "skills") {
        await upsertSkill({ title: draft.title || "未命名", description: draft.description });
      } else if (kind === "kb") {
        await upsertKb({ title: draft.title || "未命名", content: draft.content || " " });
      } else {
        await upsertModel({ name: draft.name || draft.title || "未命名", provider: draft.provider, enabled: true });
      }
      setDraft({ title: "", content: "", description: "", name: "", provider: "local" });
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{TITLES[kind]}</h1>
          <p>配置会作用于 PRD 分析、知识问答、研发助手与质量场景（当前为本地 JSON 持久化）。</p>
        </div>
      </div>
      {error ? <p className="agent-error">{error}</p> : null}
      <div className="agent-grid">
        <section className="agent-panel">
          <h3 style={{ marginTop: 0, fontSize: 14 }}>新建 / 更新</h3>
          {kind !== "llm-models" ? (
            <label className="field">
              <span>标题</span>
              <input className="agent-input" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </label>
          ) : (
            <>
              <label className="field">
                <span>名称</span>
                <input className="agent-input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </label>
              <label className="field">
                <span>Provider</span>
                <input
                  className="agent-input"
                  value={draft.provider}
                  onChange={(e) => setDraft({ ...draft, provider: e.target.value })}
                />
              </label>
            </>
          )}
          {kind === "skills" ? (
            <label className="field">
              <span>说明</span>
              <textarea
                className="agent-textarea"
                rows={4}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </label>
          ) : null}
          {kind === "prompts" || kind === "kb" ? (
            <label className="field">
              <span>内容</span>
              <textarea
                className="agent-textarea"
                rows={6}
                value={draft.content}
                onChange={(e) => setDraft({ ...draft, content: e.target.value })}
              />
            </label>
          ) : null}
          <button type="button" className="primary" disabled={busy} onClick={save}>
            保存
          </button>
        </section>
        <section className="agent-panel">
          <h3 style={{ marginTop: 0, fontSize: 14 }}>已配置（{items.length}）</h3>
          <div className="history-list">
            {items.map((it) => (
              <div className="history-item" key={String(it.id)} style={{ cursor: "default" }}>
                <div className="history-item-row">
                  <strong>{String(it.title || it.name || it.id)}</strong>
                  {kind === "kb" ? (
                    <button
                      type="button"
                      className="ghost"
                      onClick={async () => {
                        await deleteKb(String(it.id));
                        await reload();
                      }}
                    >
                      删除
                    </button>
                  ) : null}
                </div>
                <div className="muted" style={{ fontSize: 12, marginTop: 6, whiteSpace: "pre-wrap" }}>
                  {String(it.content || it.description || it.provider || "")}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
