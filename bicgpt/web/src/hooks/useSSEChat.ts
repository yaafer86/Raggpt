import { useCallback, useRef, useState } from "react";
import { createParser, type EventSourceMessage } from "eventsource-parser";
import type { Packet, ToolFile } from "../lib/packets";

export type ToolCallState = {
  id: string;
  name: string;
  args: Record<string, unknown>;
  stdout: string;
  files: ToolFile[];
  done: boolean;
  exit_code: number | null;
  duration_ms: number;
};

export type AssistantMessage = {
  id: string;
  text: string;
  toolCalls: ToolCallState[];
  done: boolean;
};

export type UserMessage = { id: string; text: string };

export type ChatItem =
  | { role: "user"; msg: UserMessage }
  | { role: "assistant"; msg: AssistantMessage };

export function useSSEChat(sessionId: string | null) {
  const [items, setItems] = useState<ChatItem[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    setItems([]);
    setError(null);
  }, []);

  const send = useCallback(
    async (text: string) => {
      if (!sessionId) return;
      setError(null);
      setPending(true);

      const userId = crypto.randomUUID();
      const assistantId = crypto.randomUUID();
      setItems((prev) => [
        ...prev,
        { role: "user", msg: { id: userId, text } },
        {
          role: "assistant",
          msg: { id: assistantId, text: "", toolCalls: [], done: false },
        },
      ]);

      const updateAssistant = (fn: (m: AssistantMessage) => AssistantMessage) => {
        setItems((prev) =>
          prev.map((it) =>
            it.role === "assistant" && it.msg.id === assistantId
              ? { role: "assistant", msg: fn(it.msg) }
              : it,
          ),
        );
      };

      const apply = (pkt: Packet) => {
        switch (pkt.type) {
          case "message_delta":
            updateAssistant((m) => ({ ...m, text: m.text + pkt.text }));
            break;
          case "tool_start":
            updateAssistant((m) => ({
              ...m,
              toolCalls: [
                ...m.toolCalls,
                {
                  id: pkt.tool_call_id,
                  name: pkt.name,
                  args: pkt.args,
                  stdout: "",
                  files: [],
                  done: false,
                  exit_code: null,
                  duration_ms: 0,
                },
              ],
            }));
            break;
          case "tool_stdout":
            updateAssistant((m) => ({
              ...m,
              toolCalls: m.toolCalls.map((tc) =>
                tc.id === pkt.tool_call_id
                  ? { ...tc, stdout: tc.stdout + pkt.chunk }
                  : tc,
              ),
            }));
            break;
          case "tool_file":
            updateAssistant((m) => ({
              ...m,
              toolCalls: m.toolCalls.map((tc) =>
                tc.id === pkt.tool_call_id
                  ? { ...tc, files: [...tc.files, pkt] }
                  : tc,
              ),
            }));
            break;
          case "tool_end":
            updateAssistant((m) => ({
              ...m,
              toolCalls: m.toolCalls.map((tc) =>
                tc.id === pkt.tool_call_id
                  ? {
                      ...tc,
                      done: true,
                      exit_code: pkt.exit_code,
                      duration_ms: pkt.duration_ms,
                    }
                  : tc,
              ),
            }));
            break;
          case "error":
            setError(pkt.message);
            break;
          case "done":
            updateAssistant((m) => ({ ...m, done: true }));
            break;
        }
      };

      const controller = new AbortController();
      controllerRef.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: sessionId, message: text }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) throw new Error(`chat ${res.status}`);

        const parser = createParser({
          onEvent: (ev: EventSourceMessage) => {
            if (!ev.data) return;
            try {
              apply(JSON.parse(ev.data) as Packet);
            } catch (e) {
              console.warn("bad packet", ev.data, e);
            }
          },
        });

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          parser.feed(decoder.decode(value, { stream: true }));
        }
      } catch (e: unknown) {
        if ((e as Error).name !== "AbortError") {
          setError((e as Error).message);
        }
      } finally {
        setPending(false);
        controllerRef.current = null;
      }
    },
    [sessionId],
  );

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
  }, []);

  return { items, pending, error, send, cancel, reset };
}
