import type { ToolFile } from "../lib/packets";
import { fileUrl } from "../lib/api";

const ICON: Record<string, string> = {
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "PPTX",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
  "application/pdf": "PDF",
  "image/png": "PNG",
  "image/jpeg": "JPG",
};

function humanSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function FileChip({ file }: { file: ToolFile }) {
  const label = ICON[file.mime] ?? "FILE";
  return (
    <a
      href={fileUrl(file.file_id)}
      target="_blank"
      rel="noreferrer"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 10px",
        border: "1px solid var(--border)",
        borderRadius: 6,
        background: "var(--panel)",
        textDecoration: "none",
        color: "var(--text)",
        marginRight: 6,
        marginTop: 6,
      }}
    >
      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
          padding: "2px 6px",
          borderRadius: 3,
          background: "var(--accent)",
          color: "#000",
        }}
      >
        {label}
      </span>
      <span style={{ fontSize: 13 }}>{file.name}</span>
      <span style={{ color: "var(--muted)", fontSize: 11 }}>
        {humanSize(file.size)}
      </span>
    </a>
  );
}
