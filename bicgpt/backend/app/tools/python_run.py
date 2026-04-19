"""`python_run` tool — stream sandbox execution of arbitrary Python."""

from __future__ import annotations

import os
from collections.abc import Iterator
from dataclasses import dataclass
from pathlib import Path

from app.sandbox.client import (
    CodeInterpreterClient,
    FileInput,
    StreamErrorEvent,
    StreamOutputEvent,
    StreamResultEvent,
)


HELPERS_PATH = Path(__file__).resolve().parent.parent / "sandbox" / "helpers.py"


@dataclass
class StdoutChunk:
    stream: str  # "stdout" | "stderr"
    data: str


@dataclass
class EmittedFile:
    sandbox_file_id: str
    name: str


@dataclass
class ToolResult:
    exit_code: int | None
    duration_ms: int
    files: list[EmittedFile]
    error: str | None = None


def _helpers_file_input() -> list[FileInput]:
    """Upload helpers.py to the sandbox's file service and stage at /workspace/helpers.py."""
    client = CodeInterpreterClient()
    content = HELPERS_PATH.read_bytes()
    file_id = client.upload_file(content, "helpers.py")
    return [FileInput(path="helpers.py", file_id=file_id)]


def run(
    code: str,
    extra_files: list[FileInput] | None = None,
    timeout_ms: int = 120_000,
) -> Iterator[StdoutChunk | ToolResult]:
    """Stream sandbox output for `code`, then yield a final ToolResult."""
    client = CodeInterpreterClient()
    files = _helpers_file_input() + (extra_files or [])

    preamble = "import sys; sys.path.insert(0, '.')\nimport helpers  # noqa: F401\n"
    full_code = preamble + code

    try:
        for ev in client.execute_streaming(full_code, timeout_ms=timeout_ms, files=files):
            if isinstance(ev, StreamOutputEvent):
                yield StdoutChunk(stream=ev.stream, data=ev.data)
            elif isinstance(ev, StreamErrorEvent):
                yield ToolResult(
                    exit_code=None, duration_ms=0, files=[], error=ev.message
                )
                return
            elif isinstance(ev, StreamResultEvent):
                emitted = [
                    EmittedFile(sandbox_file_id=f.file_id or "", name=os.path.basename(f.path))
                    for f in ev.files
                    if f.kind == "file" and f.file_id
                ]
                yield ToolResult(
                    exit_code=ev.exit_code,
                    duration_ms=ev.duration_ms,
                    files=emitted,
                )
                return
    except Exception as e:  # network / client error
        yield ToolResult(exit_code=None, duration_ms=0, files=[], error=str(e))
