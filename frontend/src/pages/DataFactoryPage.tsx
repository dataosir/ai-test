import { useEffect, useRef, useState } from "react";
import { listEnvProfiles, upsertEnvProfile } from "../api/aiConfig";

type Msg = { role: "user" | "assistant"; content: string };
type Step = {
  id: string;
  title: string;
  status: string;
  apis?: Array<{ name: string; request: unknown; response: unknown }>;
};
type EnvProfile = { id: string; name: string; baseUrl?: string; branch?: string; description?: string };

const SESSION_KEY = "data-factory-session";
const ENV_KEY = "data-factory-env";

export function DataFactoryPage() {
  const [sessionId, setSessionId] = useState(() => localStorage.getItem(SESSION_KEY) || "");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [steps, setSteps] = useState<Step[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [profiles, setProfiles] = useState<EnvProfile[]>([]);
  const [envId, setEnvId] = useState(() => localStorage.getItem(ENV_KEY) || "");
  const [newEnvName, setNewEnvName] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  useEffect(() => {
    listEnvProfiles()
      .then((res) => {
        const items = (res.items || []) as EnvProfile[];
        setProfiles(items);
        if (!envId && items[0]) {
          setEnvId(items[0].id);
          localStorage.setItem(ENV_KEY, items[0].id);
        }
      })
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    fetch(`/api/agent/data-factory/sessions/${encodeURIComponent(sessionId)}`)
      .then(async (r) => {
        if (!r.ok) throw new Error("session missing");
        return r.json();
      })
      .then((data) => {
        const s = data.session;
        setMessages(s.messages || []);
        setSteps(s.steps || []);
        if (s.envProfileId) {
          setEnvId(s.envProfileId);
          localStorage.setItem(ENV_KEY, s.envProfileId);
        }
      })
      .catch(() => {
        localStorage.removeItem(SESSION_KEY);
        setSessionId("");
      });
  }, []);

  function reset() {
    abortRef.current?.abort();
    localStorage.removeItem(SESSION_KEY);
    setSessionId("");
    setMessages([]);
    setSteps([]);
    setError("");
  }

  async function addProfile() {
    if (!newEnvName.trim()) return;
    const res = await upsertEnvProfile({ name: newEnvName.trim(), branch: "main", baseUrl: "", description: "" });
    const item = res.item as EnvProfile;
    setProfiles((p) => [item, ...p]);
    setEnvId(item.id);
    localStorage.setItem(ENV_KEY, item.id);
    setNewEnvName("");
  }

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    setError("");
    setBusy(true);
    setMessages((prev) => [...prev, { role: "user", content: text }, { role: "assistant", content: "" }]);

    const ac = new AbortController();
    abortRef.current = ac;
    const profile = profiles.find((p) => p.id === envId);
    try {
      const res = await fetch("/api/agent/data-factory/chat/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        signal: ac.signal,
        body: JSON.stringify({
          sessionId: sessionId || null,
          message: text,
          baseUrl: profile?.baseUrl || "",
          envProfileId: envId || null,
        }),
      });
      if (!res.ok || !res.body) throw new Error(`请求失败 HTTP ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buf = "";
      let eventName = "message";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const chunks = buf.split("\n\n");
        buf = chunks.pop() || "";
        for (const chunk of chunks) {
          const lines = chunk.split("\n");
          let dataLines: string[] = [];
          for (const line of lines) {
            if (line.startsWith("event:")) eventName = line.slice(6).trim();
            else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
          }
          if (!dataLines.length) continue;
          const payload = JSON.parse(dataLines.join("\n"));
          if (eventName === "session") {
            const id = payload.id as string;
            setSessionId(id);
            localStorage.setItem(SESSION_KEY, id);
          } else if (eventName === "step") {
            setSteps((prev) => {
              const idx = prev.findIndex((s) => s.id === payload.id);
              if (idx >= 0) {
                const next = prev.slice();
                next[idx] = payload;
                return next;
              }
              return [...prev, payload];
            });
          } else if (eventName === "message") {
            const delta = String(payload.delta || "");
            setMessages((prev) => {
              const next = prev.slice();
              const last = next[next.length - 1];
              if (last?.role === "assistant") {
                next[next.length - 1] = { ...last, content: last.content + delta };
              }
              return next;
            });
          }
        }
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setError(e instanceof Error ? e.message : String(e));
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>数据构造</h1>
          <p>按可配置的业务环境档案对话造数。步骤按页面操作记录接口入参与返回。</p>
        </div>
        <button type="button" className="ghost" onClick={reset}>
          新对话
        </button>
      </div>
      {error ? <p className="agent-error">{error}</p> : null}
      <div className="filters" style={{ marginBottom: 12 }}>
        <select
          className="agent-input"
          style={{ width: "auto", minWidth: 180 }}
          value={envId}
          onChange={(e) => {
            setEnvId(e.target.value);
            localStorage.setItem(ENV_KEY, e.target.value);
          }}
        >
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <input
          className="agent-input"
          style={{ width: 180 }}
          placeholder="新环境档案名"
          value={newEnvName}
          onChange={(e) => setNewEnvName(e.target.value)}
        />
        <button type="button" className="ghost" onClick={() => void addProfile()}>
          添加环境
        </button>
      </div>
      <div className="df-layout">
        <section className="df-chat">
          <div className="df-messages">
            {!messages.length ? (
              <p className="muted">从一句话开始造数。例如：帮我在业务环境造一条数据。</p>
            ) : null}
            {messages.map((m, i) => (
              <div className={`bubble ${m.role}`} key={`${m.role}-${i}`}>
                {m.content || (busy && i === messages.length - 1 ? "处理中…" : "")}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
          <div className="df-composer">
            <textarea
              className="agent-input agent-textarea"
              rows={2}
              value={input}
              placeholder="说明要造的数据。Enter 发送，Shift + Enter 换行"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
            />
            {busy ? (
              <button type="button" className="ghost" onClick={() => abortRef.current?.abort()}>
                停止
              </button>
            ) : (
              <button type="button" className="primary" onClick={() => void send()}>
                发送
              </button>
            )}
          </div>
        </section>
        <aside className="df-side">
          <h3 style={{ marginTop: 0 }}>页面操作</h3>
          {!steps.length ? <p className="muted">发送消息后，这里会列出接口调用。</p> : null}
          {steps.map((s) => (
            <div className="step-item" key={s.id}>
              <div>
                <strong>{s.title}</strong> · {s.status}
              </div>
              {(s.apis || []).map((api, idx) => (
                <div key={idx} style={{ marginTop: 6 }}>
                  <div>{api.name}</div>
                  <div className="muted">入参 {JSON.stringify(api.request)}</div>
                  <div className="muted">返回 {JSON.stringify(api.response)}</div>
                </div>
              ))}
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}
