"""SSE packet schema. Frontend mirrors these in web/src/lib/packets.ts."""

from __future__ import annotations

from typing import Literal, Union

from pydantic import BaseModel


class MessageDelta(BaseModel):
    type: Literal["message_delta"] = "message_delta"
    text: str


class ToolStart(BaseModel):
    type: Literal["tool_start"] = "tool_start"
    tool_call_id: str
    name: str
    args: dict


class ToolStdout(BaseModel):
    type: Literal["tool_stdout"] = "tool_stdout"
    tool_call_id: str
    stream: Literal["stdout", "stderr"] = "stdout"
    chunk: str


class ToolFile(BaseModel):
    type: Literal["tool_file"] = "tool_file"
    tool_call_id: str
    file_id: str
    name: str
    mime: str
    size: int


class ToolEnd(BaseModel):
    type: Literal["tool_end"] = "tool_end"
    tool_call_id: str
    exit_code: int | None
    duration_ms: int


class ErrorPacket(BaseModel):
    type: Literal["error"] = "error"
    message: str


class Done(BaseModel):
    type: Literal["done"] = "done"


Packet = Union[
    MessageDelta, ToolStart, ToolStdout, ToolFile, ToolEnd, ErrorPacket, Done
]


def dump(packet: BaseModel) -> str:
    return packet.model_dump_json()
