import { useEffect, useState } from "react";
import { ChatView } from "./components/ChatView";
import { createSession, listSessions, type SessionSummary } from "./lib/api";

export default function App() {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const rows = await listSessions();
        setSessions(rows);
        if (rows.length > 0) setActive(rows[0].id);
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  const newSession = async () => {
    const s = await createSession();
    setSessions((prev) => [s, ...prev]);
    setActive(s.id);
  };

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <aside
        style={{
          width: 240,
          borderRight: "1px solid var(--border)",
          display: "flex",
          flexDirection: "column",
          background: "#0d1016",
        }}
      >
        <div
          style={{
            padding: 12,
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <strong>bicgpt</strong>
          <button onClick={newSession}>+ New</button>
        </div>
        <div style={{ overflowY: "auto", flex: 1 }}>
          {sessions.map((s) => (
            <div
              key={s.id}
              onClick={() => setActive(s.id)}
              style={{
                padding: "10px 12px",
                borderBottom: "1px solid var(--border)",
                cursor: "pointer",
                background:
                  active === s.id ? "var(--panel)" : "transparent",
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {s.title}
              </div>
              <div style={{ fontSize: 11, color: "var(--muted)" }}>
                {new Date(s.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </aside>
      <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <ChatView sessionId={active} />
      </main>
    </div>
  );
}
