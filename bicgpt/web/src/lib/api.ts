export type SessionSummary = {
  id: string;
  title: string;
  created_at: string;
};

export async function listSessions(): Promise<SessionSummary[]> {
  const res = await fetch("/api/sessions");
  if (!res.ok) throw new Error(`list sessions ${res.status}`);
  return res.json();
}

export async function createSession(title?: string): Promise<SessionSummary> {
  const res = await fetch("/api/sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error(`create session ${res.status}`);
  return res.json();
}

export function fileUrl(fileId: string): string {
  return `/api/files/${fileId}`;
}
