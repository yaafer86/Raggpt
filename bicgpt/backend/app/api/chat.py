"""POST /api/chat — streams assistant output + tool execution as SSE."""

from __future__ import annotations

import json
import logging
import time
import uuid
from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel
from sse_starlette.sse import EventSourceResponse

from app.llm.ollama import StreamChunk, stream_completion
from app.llm.prompts import SYSTEM_PROMPT, TOOL_SCHEMAS
from app.sandbox.client import CodeInterpreterClient
from app.store import filestore
from app.store.db import MessageRow, get_session
from app.store.file_types import mime_for
from app.streaming.packets import (
    Done,
    ErrorPacket,
    MessageDelta,
    ToolEnd,
    ToolFile,
    ToolStart,
    ToolStdout,
    dump,
)
from app.tools.dashboard import run_dashboard
from app.tools.python_run import EmittedFile, StdoutChunk, ToolResult, run as run_python

logger = logging.getLogger(__name__)
router = APIRouter()


class ChatRequest(BaseModel):
    session_id: str
    message: str


def _load_history(session_id: str) -> list[dict[str, Any]]:
    with get_session() as s:
        rows = (
            s.query(MessageRow)
            .filter(MessageRow.session_id == session_id)
            .order_by(MessageRow.created_at)
            .all()
        )
    history: list[dict[str, Any]] = [{"role": "system", "content": SYSTEM_PROMPT}]
    for row in rows:
        msg: dict[str, Any] = {"role": row.role, "content": row.content}
        if row.tool_calls_json:
            msg["tool_calls"] = json.loads(row.tool_calls_json)
        history.append(msg)
    return history


def _save(session_id: str, role: str, content: str, tool_calls_json: str | None = None) -> None:
    with get_session() as s:
        s.add(
            MessageRow(
                id=uuid.uuid4().hex,
                session_id=session_id,
                role=role,
                content=content,
                tool_calls_json=tool_calls_json,
            )
        )
        s.commit()


def _persist_sandbox_file(session_id: str, ef: EmittedFile) -> ToolFile:
    client = CodeInterpreterClient()
    data = client.download_file(ef.sandbox_file_id)
    row = filestore.save_bytes(session_id, ef.name, data, mime=mime_for(ef.name))
    return ToolFile(
        tool_call_id="",  # caller fills in
        file_id=row.id,
        name=row.name,
        mime=row.mime,
        size=row.size,
    )


def _run_tool(
    name: str, args: dict
):  # yields StdoutChunk | ToolResult
    if name == "python_run":
        yield from run_python(args.get("code", ""))
    elif name == "create_dashboard":
        yield from run_dashboard(args)
    else:
        yield ToolResult(exit_code=1, duration_ms=0, files=[], error=f"unknown tool {name}")


def _event_stream(req: ChatRequest):
    """Generator that yields SSE events as JSON strings."""
    _save(req.session_id, "user", req.message)
    history = _load_history(req.session_id)
    history.append({"role": "user", "content": req.message})

    assistant_text_parts: list[str] = []

    for _round in range(5):  # cap tool-call rounds
        try:
            chunks = list(stream_completion(history, tools=TOOL_SCHEMAS))
        except Exception as e:
            logger.exception("llm error")
            yield dump(ErrorPacket(message=f"LLM error: {e}"))
            yield dump(Done())
            return

        pending_tool_calls = None
        round_text = ""

        for ch in chunks:
            if ch.text:
                round_text += ch.text
                yield dump(MessageDelta(text=ch.text))
            if ch.tool_calls:
                pending_tool_calls = ch.tool_calls

        if round_text:
            assistant_text_parts.append(round_text)

        if not pending_tool_calls:
            break

        history.append(
            {
                "role": "assistant",
                "content": round_text,
                "tool_calls": [
                    {
                        "id": c.id,
                        "type": "function",
                        "function": {
                            "name": c.name,
                            "arguments": json.dumps(c.arguments),
                        },
                    }
                    for c in pending_tool_calls
                ],
            }
        )

        for call in pending_tool_calls:
            started = time.monotonic()
            yield dump(
                ToolStart(tool_call_id=call.id, name=call.name, args=call.arguments)
            )

            stdout_buf: list[str] = []
            final: ToolResult | None = None
            for ev in _run_tool(call.name, call.arguments):
                if isinstance(ev, StdoutChunk):
                    stdout_buf.append(ev.data)
                    yield dump(
                        ToolStdout(
                            tool_call_id=call.id, stream=ev.stream, chunk=ev.data
                        )
                    )
                elif isinstance(ev, ToolResult):
                    final = ev

            emitted_summaries: list[dict] = []
            if final and final.files:
                for ef in final.files:
                    try:
                        tf = _persist_sandbox_file(req.session_id, ef)
                        tf.tool_call_id = call.id
                    except Exception as e:
                        logger.exception("file persist error")
                        yield dump(ErrorPacket(message=f"file save failed: {e}"))
                        continue
                    yield dump(tf)
                    emitted_summaries.append(
                        {"file_id": tf.file_id, "name": tf.name, "mime": tf.mime}
                    )

            if final and final.error:
                yield dump(ErrorPacket(message=final.error))

            duration_ms = int((time.monotonic() - started) * 1000)
            yield dump(
                ToolEnd(
                    tool_call_id=call.id,
                    exit_code=final.exit_code if final else None,
                    duration_ms=final.duration_ms if final else duration_ms,
                )
            )

            tool_content = json.dumps(
                {
                    "stdout": "".join(stdout_buf)[-4000:],
                    "files": emitted_summaries,
                    "exit_code": final.exit_code if final else None,
                    "error": final.error if final else None,
                }
            )
            history.append(
                {"role": "tool", "tool_call_id": call.id, "content": tool_content}
            )

    final_text = "".join(assistant_text_parts)
    if final_text:
        _save(req.session_id, "assistant", final_text)

    yield dump(Done())


@router.post("/chat")
def chat(req: ChatRequest) -> EventSourceResponse:
    return EventSourceResponse(_event_stream(req))
