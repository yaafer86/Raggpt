"""LiteLLM wrapper around a local Ollama chat endpoint with tool-calling."""

from __future__ import annotations

import json
import os
from collections.abc import Iterator
from dataclasses import dataclass
from typing import Any

import litellm


BICGPT_MODEL = os.environ.get("BICGPT_MODEL", "ollama_chat/llama3.1")
OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", "http://localhost:11434")


@dataclass
class ToolCall:
    id: str
    name: str
    arguments: dict


@dataclass
class StreamChunk:
    """One token of assistant text (mutually exclusive with tool_calls)."""

    text: str | None = None
    tool_calls: list[ToolCall] | None = None
    finish_reason: str | None = None


def _parse_arguments(raw: str | dict | None) -> dict:
    if raw is None:
        return {}
    if isinstance(raw, dict):
        return raw
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return {"_raw": raw}


def stream_completion(
    messages: list[dict[str, Any]],
    tools: list[dict] | None,
    model: str | None = None,
) -> Iterator[StreamChunk]:
    """Stream a chat completion, yielding text deltas and tool calls.

    Tool calls from Ollama typically arrive in a single chunk (not streamed), so
    we accumulate by index and flush complete tool calls at stream end.
    """
    response = litellm.completion(
        model=model or BICGPT_MODEL,
        messages=messages,
        tools=tools,
        stream=True,
        api_base=OLLAMA_BASE_URL,
    )

    tool_buf: dict[int, dict] = {}
    finish_reason: str | None = None

    for chunk in response:
        if not chunk.choices:
            continue
        choice = chunk.choices[0]
        delta = choice.delta
        if delta is None:
            continue

        if getattr(delta, "content", None):
            yield StreamChunk(text=delta.content)

        raw_tool_calls = getattr(delta, "tool_calls", None) or []
        for tc in raw_tool_calls:
            idx = getattr(tc, "index", 0) or 0
            slot = tool_buf.setdefault(idx, {"id": None, "name": None, "args": ""})
            if getattr(tc, "id", None):
                slot["id"] = tc.id
            fn = getattr(tc, "function", None)
            if fn is not None:
                if getattr(fn, "name", None):
                    slot["name"] = fn.name
                if getattr(fn, "arguments", None):
                    slot["args"] += fn.arguments

        if choice.finish_reason:
            finish_reason = choice.finish_reason

    if tool_buf:
        calls = [
            ToolCall(
                id=slot["id"] or f"call_{idx}",
                name=slot["name"] or "",
                arguments=_parse_arguments(slot["args"]),
            )
            for idx, slot in sorted(tool_buf.items())
            if slot["name"]
        ]
        if calls:
            yield StreamChunk(tool_calls=calls, finish_reason=finish_reason)
            return

    if finish_reason:
        yield StreamChunk(finish_reason=finish_reason)
