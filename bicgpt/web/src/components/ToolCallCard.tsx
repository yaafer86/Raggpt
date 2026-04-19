import { useState } from "react";
import type { ToolCallState } from "../hooks/useSSEChat";
import { FileChip } from "./FileChip";

export function ToolCallCard({ tc }: { tc: ToolCallState }) {
  const [open, setOpen] = useState(true);
  const code =
    typeof tc.args["code"] === "string"
      ? (tc.args["code"] as string)
      : JSON.stringify(tc.args, null, 2);

  return (
    <div
      style={{
        background: "var(--tool)",
        border: "1px solid var(--border)",
        borderRadius: 8,
        margin: "8px 0",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          padding: "8px 12px",
          borderBottom: open ? "1px solid var(--border)" : "none",
          gap: 8,
          cursor: "pointer",
        }}
        onClick={() => setOpen(!open)}
      >
        <span style={{ fontWeight: 600, color: "var(--accent)" }}>
          {tc.name}
        </span>
        <span style={{ color: "var(--muted)", fontSize: 12 }}>
          {tc.done
            ? `exit ${tc.exit_code} · ${tc.duration_ms}ms`
            : "running…"}
        </span>
        <span style={{ marginLeft: "auto", color: "var(--muted)" }}>
          {open ? "▾" : "▸"}
        </span>
      </div>
      {open && (
        <div style={{ padding: "8px 12px" }}>
          <pre
            style={{
              margin: 0,
              padding: 8,
              background: "#0b0d12",
              border: "1px solid var(--border)",
              borderRadius: 6,
              maxHeight: 220,
              overflow: "auto",
              whiteSpace: "pre-wrap",
            }}
          >
            <code>{code}</code>
          </pre>
          {tc.stdout && (
            <>
              <div
                style={{
                  marginTop: 8,
                  fontSize: 11,
                  color: "var(--muted)",
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                stdout
              </div>
              <pre
                style={{
                  margin: "4px 0 0 0",
                  padding: 8,
                  background: "#0b0d12",
                  border: "1px solid var(--border)",
                  borderRadius: 6,
                  maxHeight: 180,
                  overflow: "auto",
                  whiteSpace: "pre-wrap",
                }}
              >
                <code>{tc.stdout}</code>
              </pre>
            </>
          )}
          {tc.files.length > 0 && (
            <div>
              {tc.files.map((f) => (
                <FileChip key={f.file_id} file={f} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
