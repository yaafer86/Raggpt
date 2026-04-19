import json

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


def test_packet_types_roundtrip():
    cases = [
        MessageDelta(text="hi"),
        ToolStart(tool_call_id="c1", name="python_run", args={"code": "1+1"}),
        ToolStdout(tool_call_id="c1", stream="stdout", chunk="2\n"),
        ToolFile(
            tool_call_id="c1",
            file_id="f1",
            name="out.png",
            mime="image/png",
            size=42,
        ),
        ToolEnd(tool_call_id="c1", exit_code=0, duration_ms=120),
        ErrorPacket(message="boom"),
        Done(),
    ]
    for pkt in cases:
        obj = json.loads(dump(pkt))
        assert "type" in obj
        assert obj["type"] == pkt.type
