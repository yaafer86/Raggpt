import type { ToolFile } from "../lib/packets";
import { fileUrl } from "../lib/api";

export function DashboardPanel({ files }: { files: ToolFile[] }) {
  if (files.length === 0) {
    return (
      <div
        style={{
          padding: 16,
          color: "var(--muted)",
          fontSize: 13,
        }}
      >
        Generated files will appear here.
      </div>
    );
  }

  return (
    <div style={{ padding: 12, overflowY: "auto", height: "100%" }}>
      <h3 style={{ marginTop: 0, fontSize: 13, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 0.5 }}>
        Generated files
      </h3>
      {files.map((f) => (
        <div
          key={f.file_id}
          style={{
            padding: 10,
            border: "1px solid var(--border)",
            borderRadius: 6,
            marginBottom: 8,
            background: "var(--panel)",
          }}
        >
          <div style={{ fontWeight: 600 }}>{f.name}</div>
          <div style={{ fontSize: 11, color: "var(--muted)" }}>{f.mime}</div>
          <a
            href={fileUrl(f.file_id)}
            style={{ fontSize: 12 }}
            target="_blank"
            rel="noreferrer"
          >
            Download
          </a>
        </div>
      ))}
    </div>
  );
}
