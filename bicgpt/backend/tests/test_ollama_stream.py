"""Mock the LiteLLM completion stream and assert our wrapper parses it."""

from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import patch

from app.llm.ollama import stream_completion


def _mk_chunk(content=None, tool_calls=None, finish_reason=None):
    delta = SimpleNamespace(content=content, tool_calls=tool_calls or [])
    choice = SimpleNamespace(delta=delta, finish_reason=finish_reason)
    return SimpleNamespace(choices=[choice])


def test_text_only_stream():
    fake = iter(
        [
            _mk_chunk(content="Hel"),
            _mk_chunk(content="lo"),
            _mk_chunk(finish_reason="stop"),
        ]
    )
    with patch("app.llm.ollama.litellm.completion", return_value=fake):
        out = list(stream_completion([{"role": "user", "content": "hi"}], tools=None))

    texts = [c.text for c in out if c.text]
    assert "".join(texts) == "Hello"
    assert any(c.finish_reason == "stop" for c in out)


def test_tool_call_stream():
    fn = SimpleNamespace(name="python_run", arguments='{"code": "print(1)"}')
    tc = SimpleNamespace(index=0, id="call_abc", function=fn)

    fake = iter(
        [
            _mk_chunk(tool_calls=[tc]),
            _mk_chunk(finish_reason="tool_calls"),
        ]
    )
    with patch("app.llm.ollama.litellm.completion", return_value=fake):
        out = list(stream_completion([], tools=[{"x": "y"}]))

    last = out[-1]
    assert last.tool_calls and len(last.tool_calls) == 1
    call = last.tool_calls[0]
    assert call.id == "call_abc"
    assert call.name == "python_run"
    assert call.arguments == {"code": "print(1)"}
