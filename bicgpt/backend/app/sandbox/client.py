"""HTTP client for the code-interpreter sandbox service.

Adapted from onyx/tools/tool_implementations/python/code_interpreter_client.py
(Raggpt). Self-contained: no Onyx imports, stdlib logging, configured via
BICGPT_CODE_INTERPRETER_URL env var (or explicit base_url).
"""

from __future__ import annotations

import json
import logging
import os
import time
from collections.abc import Generator
from typing import Literal, TypedDict, Union

import requests
from pydantic import BaseModel

logger = logging.getLogger(__name__)

BICGPT_CODE_INTERPRETER_URL = os.environ.get(
    "BICGPT_CODE_INTERPRETER_URL", "http://localhost:8000"
)

_HEALTH_CACHE_TTL_SECONDS = 30
_health_cache: dict[str, tuple[float, bool]] = {}


class FileInput(TypedDict):
    path: str
    file_id: str


class WorkspaceFile(BaseModel):
    path: str
    kind: Literal["file", "directory"]
    file_id: str | None = None


class ExecuteResponse(BaseModel):
    stdout: str
    stderr: str
    exit_code: int | None
    timed_out: bool
    duration_ms: int
    files: list[WorkspaceFile]


class StreamOutputEvent(BaseModel):
    stream: Literal["stdout", "stderr"]
    data: str


class StreamResultEvent(BaseModel):
    exit_code: int | None
    timed_out: bool
    duration_ms: int
    files: list[WorkspaceFile]


class StreamErrorEvent(BaseModel):
    message: str


StreamEvent = Union[StreamOutputEvent, StreamResultEvent, StreamErrorEvent]

_SSE_EVENT_MAP: dict[
    str, type[StreamOutputEvent | StreamResultEvent | StreamErrorEvent]
] = {
    "output": StreamOutputEvent,
    "result": StreamResultEvent,
    "error": StreamErrorEvent,
}


class CodeInterpreterClient:
    def __init__(self, base_url: str | None = None):
        base_url = base_url or BICGPT_CODE_INTERPRETER_URL
        if not base_url:
            raise ValueError("BICGPT_CODE_INTERPRETER_URL not configured")
        self.base_url = base_url.rstrip("/")
        self.session = requests.Session()
        self._closed = False

    def __enter__(self) -> "CodeInterpreterClient":
        return self

    def __exit__(self, *args: object) -> None:
        self.close()

    def close(self) -> None:
        if self._closed:
            return
        self.session.close()
        self._closed = True

    def _build_payload(
        self,
        code: str,
        stdin: str | None,
        timeout_ms: int,
        files: list[FileInput] | None,
    ) -> dict:
        payload: dict = {"code": code, "timeout_ms": timeout_ms}
        if stdin is not None:
            payload["stdin"] = stdin
        if files:
            payload["files"] = files
        return payload

    def health(self, use_cache: bool = False) -> bool:
        if use_cache:
            cached = _health_cache.get(self.base_url)
            if cached is not None:
                cached_at, cached_result = cached
                if time.monotonic() - cached_at < _HEALTH_CACHE_TTL_SECONDS:
                    return cached_result

        url = f"{self.base_url}/health"
        try:
            response = self.session.get(url, timeout=5)
            response.raise_for_status()
            result = response.json().get("status") == "ok"
        except Exception as e:
            logger.warning("health check failed: %s", e)
            result = False

        _health_cache[self.base_url] = (time.monotonic(), result)
        return result

    def execute(
        self,
        code: str,
        stdin: str | None = None,
        timeout_ms: int = 60000,
        files: list[FileInput] | None = None,
    ) -> ExecuteResponse:
        url = f"{self.base_url}/v1/execute"
        payload = self._build_payload(code, stdin, timeout_ms, files)
        response = self.session.post(url, json=payload, timeout=timeout_ms / 1000 + 10)
        response.raise_for_status()
        return ExecuteResponse(**response.json())

    def execute_streaming(
        self,
        code: str,
        stdin: str | None = None,
        timeout_ms: int = 60000,
        files: list[FileInput] | None = None,
    ) -> Generator[StreamEvent, None, None]:
        url = f"{self.base_url}/v1/execute/stream"
        payload = self._build_payload(code, stdin, timeout_ms, files)
        response = self.session.post(
            url, json=payload, stream=True, timeout=timeout_ms / 1000 + 10
        )

        if response.status_code == 404:
            response.close()
            yield from self._batch_as_stream(code, stdin, timeout_ms, files)
            return

        try:
            response.raise_for_status()
            yield from self._parse_sse(response)
        finally:
            response.close()

    def _parse_sse(
        self, response: requests.Response
    ) -> Generator[StreamEvent, None, None]:
        event_type: str | None = None
        data_lines: list[str] = []

        for line in response.iter_lines(decode_unicode=True):
            if line is None:
                continue
            if line == "":
                if event_type is not None and data_lines:
                    data = "\n".join(data_lines)
                    model_cls = _SSE_EVENT_MAP.get(event_type)
                    if model_cls is not None:
                        yield model_cls(**json.loads(data))
                event_type = None
                data_lines = []
            elif line.startswith("event:"):
                event_type = line[len("event:") :].strip()
            elif line.startswith("data:"):
                data_lines.append(line[len("data:") :].strip())

    def _batch_as_stream(
        self,
        code: str,
        stdin: str | None,
        timeout_ms: int,
        files: list[FileInput] | None,
    ) -> Generator[StreamEvent, None, None]:
        result = self.execute(code, stdin, timeout_ms, files)
        if result.stdout:
            yield StreamOutputEvent(stream="stdout", data=result.stdout)
        if result.stderr:
            yield StreamOutputEvent(stream="stderr", data=result.stderr)
        yield StreamResultEvent(
            exit_code=result.exit_code,
            timed_out=result.timed_out,
            duration_ms=result.duration_ms,
            files=result.files,
        )

    def upload_file(self, file_content: bytes, filename: str) -> str:
        url = f"{self.base_url}/v1/files"
        files = {"file": (filename, file_content)}
        response = self.session.post(url, files=files, timeout=30)
        response.raise_for_status()
        return response.json()["file_id"]

    def download_file(self, file_id: str) -> bytes:
        url = f"{self.base_url}/v1/files/{file_id}"
        response = self.session.get(url, timeout=60)
        response.raise_for_status()
        return response.content
