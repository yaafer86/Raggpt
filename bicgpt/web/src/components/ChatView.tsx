import { useEffect, useRef, useState } from "react";
import { useSSEChat } from "../hooks/useSSEChat";
import type { ToolFile } from "../lib/packets";
import { MessageBubble } from "./MessageBubble";
import { ToolCallCard } from "./ToolCallCard";
import { DashboardPanel } from "./DashboardPanel";

export function ChatView({ sessionId }: { sessionId: string | null }) {
  const { items, pending, error, send, cancel } = useSSEChat(sessionId);
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [items]);

  const allFiles: ToolFile[] = items.flatMap((it) =>
    it.role === "assistant" ? it.msg.toolCalls.flatMap((tc) => tc.files) : [],
  );

  const submit = () => {
    const text = draft.trim();
    if (!text || !sessionId || pending) return;
    setDraft("");
    void send(text);
  };

  return (
    <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: 16,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {items.length === 0 && (
            <div style={{ color: "var(--muted)", textAlign: "center", marginTop: 40 }}>
              {sessionId
                ? "Ask for a dashboard, chart, or anything you'd normally ask an assistant."
                : "Create or select a session to start."}
            </div>
          )}
          {items.map((it) =>
            it.role === "user" ? (
              <MessageBubble key={it.msg.id} role="user" text={it.msg.text} />
            ) : (
              <div key={it.msg.id}>
                {it.msg.text && (
                  <MessageBubble role="assistant" text={it.msg.text} />
                )}
                {it.msg.toolCalls.map((tc) => (
                  <ToolCallCard key={tc.id} tc={tc} />
                ))}
              </div>
            ),
          )}
          {error && (
            <div
              style={{
                color: "#ff8080",
                border: "1px solid #602",
                background: "#2a0e0e",
                padding: 8,
                borderRadius: 6,
                marginTop: 8,
              }}
            >
              {error}
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div
          style={{
            borderTop: "1px solid var(--border)",
            padding: 10,
            display: "flex",
            gap: 8,
          }}
        >
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder={sessionId ? "Message bicgpt…" : "No session"}
            disabled={!sessionId || pending}
            rows={2}
            style={{ flex: 1, resize: "none" }}
          />
          {pending ? (
            <button onClick={cancel}>Stop</button>
          ) : (
            <button onClick={submit} disabled={!sessionId || !draft.trim()}>
              Send
            </button>
          )}
        </div>
      </div>

      <div
        style={{
          width: 320,
          borderLeft: "1px solid var(--border)",
          background: "#12151c",
        }}
      >
        <DashboardPanel files={allFiles} />
      </div>
    </div>
  );
}
