import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createTask, taskToQa } from "../api/tasks";

type Msg = { role: "user" | "assistant"; content: string };
type Suggestion = { action: string; label: string };

export function AssistantPage() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [taskId, setTaskId] = useState<string | null>(null);
  const sessionRef = useRef<string | null>(null);

  async function chat() {
    if (!input.trim() || busy) return;
    const message = input.trim();
    setInput("");
    setBusy(true);
    setError("");
    setMessages((m) => [...m, { role: "user", content: message }, { role: "assistant", content: "" }]);
    try {
      const res = await fetch("/api/agent/assistant/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, sessionId: sessionRef.current }),
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let assistant = "";
      const sugg: Suggestion[] = [];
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
          if (ev === "suggestion") sugg.push(data);
          if (ev === "message" && data.delta) {
            assistant += data.delta;
            setMessages((m) => {
              const next = [...m];
              next[next.length - 1] = { role: "assistant", content: assistant };
              return next;
            });
          }
          if (ev === "done") setTaskId(data.taskId || null);
        }
      }
      setSuggestions(sugg);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function onSuggest(action: string) {
    const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content || input;
    if (action === "to_prd") {
      navigate("/prd");
      return;
    }
    if (action === "draft_commit") {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: `提交说明草稿（Mock）：\n\nfeat: ${lastUser.slice(0, 60)}\n\n- 说明改动动机与影响面\n- 补充验证步骤`,
        },
      ]);
      return;
    }
    if (action === "to_qa") {
      setBusy(true);
      try {
        let id = taskId;
        if (!id) {
          const created = await createTask({ scene: "dev_assistant", input: lastUser });
          id = created.task.id;
          setTaskId(id);
        }
        const res = await taskToQa(id, lastUser.split("\n")[0]);
        navigate(`/efficiency/records/${res.run.id}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setBusy(false);
      }
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>研发助手</h1>
          <p>
            对话式研发协助；可从会话发起「补用例 / 跑流水线」。提示词见{" "}
            <Link to="/ai-config/prompts">AI 配置</Link>。
          </p>
        </div>
      </div>
      {error ? <p className="agent-error">{error}</p> : null}
      <div className="df-layout">
        <section className="df-chat">
          <div className="df-messages">
            {!messages.length ? <p className="muted">描述你要改的模块、接口或想生成的提交说明。</p> : null}
            {messages.map((m, i) => (
              <div className={`bubble ${m.role}`} key={`${m.role}-${i}`}>
                {m.content || (busy && i === messages.length - 1 ? "思考中…" : "")}
              </div>
            ))}
          </div>
          <div className="df-composer">
            <textarea
              className="agent-input agent-textarea"
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="例如：给 PRD 分析页补一个空态提示"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  chat();
                }
              }}
            />
            <button type="button" className="primary" disabled={busy || !input.trim()} onClick={chat}>
              发送
            </button>
          </div>
        </section>
        <aside className="df-side">
          <h3 style={{ marginTop: 0, fontSize: 14 }}>建议操作</h3>
          {!suggestions.length ? <p className="muted">发送消息后出现联动建议。</p> : null}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {suggestions.map((s) => (
              <button key={s.action} type="button" className="ghost" disabled={busy} onClick={() => onSuggest(s.action)}>
                {s.label}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
