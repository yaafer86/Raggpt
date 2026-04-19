// TS mirror of bicgpt/backend/app/streaming/packets.py

export type MessageDelta = { type: "message_delta"; text: string };

export type ToolStart = {
  type: "tool_start";
  tool_call_id: string;
  name: string;
  args: Record<string, unknown>;
};

export type ToolStdout = {
  type: "tool_stdout";
  tool_call_id: string;
  stream: "stdout" | "stderr";
  chunk: string;
};

export type ToolFile = {
  type: "tool_file";
  tool_call_id: string;
  file_id: string;
  name: string;
  mime: string;
  size: number;
};

export type ToolEnd = {
  type: "tool_end";
  tool_call_id: string;
  exit_code: number | null;
  duration_ms: number;
};

export type ErrorPacket = { type: "error"; message: string };
export type Done = { type: "done" };

export type Packet =
  | MessageDelta
  | ToolStart
  | ToolStdout
  | ToolFile
  | ToolEnd
  | ErrorPacket
  | Done;
