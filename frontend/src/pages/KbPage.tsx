import { useRef, useState } from "react";
import { Link } from "react-router-dom";

type Msg = { role: "user" | "assistant"; content: string };
type Citation = { id?: string; title?: string; snippet?: string };

export function KbPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [citations, setCitations] = useState<Citation[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sessionRef = useRef<string | null>(null);

  async function ask() {
    if (!input.trim() || busy) return;
    const question = input.trim();
    setInput("");
    setBusy(true);
    setError("");
    setMessages((m) => [...m, { role: "user", content: question }, { role: "assistant", content: "" }]);
    try {
      const res = await fetch("/api/agent/kb/ask/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, sessionId: sessionRef.current }),
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let assistant = "";
      const cites: Citation[] = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() || "";
        for (const block of parts) {
          const lines = block.split("\n");
          const ev = lines.find((l) => l.startsWith("event:"))?.slice(6).trim();
          const dataLine = lines.find((l) => l.startsWith("data:"))?.slice(5).trim();
          if (!ev || !dataLine) continue;
          const data = JSON.parse(dataLine);
          if (ev === "session") sessionRef.current = data.id;
          if (ev === "citation") cites.push(data);
          if (ev === "message" && data.delta) {
            assistant += data.delta;
            setMessages((m) => {
              const next = [...m];
              next[next.length - 1] = { role: "assistant", content: assistant };
              return next;
            });
          }
        }
      }
      setCitations(cites);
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
          <h1>知识问答</h1>
          <p>
            使用 AI 配置中的知识库与「知识问答」提示词作答。可在{" "}
            <Link to="/ai-config/kb">知识库</Link> 维护文档。
          </p>
        </div>
      </div>
      {error ? <p className="agent-error">{error}</p> : null}
      <div className="df-layout">
        <section className="df-chat">
          <div className="df-messages">
            {!messages.length ? <p className="muted">提问业务或平台问题，回答会附带引用。</p> : null}
            {messages.map((m, i) => (
              <div className={`bubble ${m.role}`} key={`${m.role}-${i}`}>
                {m.content || (busy && i === messages.length - 1 ? "检索中…" : "")}
              </div>
            ))}
          </div>
          <div className="df-composer">
            <textarea
              className="agent-input agent-textarea"
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="例如：AILab 有哪些场景？"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  ask();
                }
              }}
            />
            <button type="button" className="primary" disabled={busy || !input.trim()} onClick={ask}>
              发送
            </button>
          </div>
        </section>
        <aside className="df-side">
          <h3 style={{ marginTop: 0, fontSize: 14 }}>引用</h3>
          {!citations.length ? <p className="muted">回答后显示引用片段。</p> : null}
          {citations.map((c) => (
            <div className="step-item" key={String(c.id || c.title)}>
              <strong>{c.title}</strong>
              <div className="muted" style={{ marginTop: 4 }}>
                {c.snippet}
              </div>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}
