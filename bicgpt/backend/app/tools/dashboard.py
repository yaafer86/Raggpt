"""`create_dashboard` tool — builds DOCX/PPTX/XLSX/PDF from a structured spec.

Delegates all generation to the sandbox's helpers module. The backend just
stages the spec as JSON and emits a short driver script that calls each
composer the spec requests.
"""

from __future__ import annotations

import json
from collections.abc import Iterator

from app.tools.python_run import StdoutChunk, ToolResult, run


DEFAULT_FORMATS = ["docx", "pptx", "xlsx", "pdf"]


_DRIVER = '''
import json, helpers

with open("spec.json") as fh:
    spec = json.load(fh)

formats = spec.get("formats") or {default!r}
emitted = []

for fmt in formats:
    fn = getattr(helpers, f"compose_{{fmt}}", None)
    if fn is None:
        print(f"[skip] unknown format {{fmt}}")
        continue
    out = fn(spec, out_name=f"dashboard.{{fmt}}")
    emitted.append(out)
    print(f"[ok] {{out}}")

print("EMITTED:", json.dumps(emitted))
'''


def run_dashboard(spec: dict) -> Iterator[StdoutChunk | ToolResult]:
    spec = dict(spec)
    spec.setdefault("formats", DEFAULT_FORMATS)

    # Stage spec.json via an inline preamble that writes the file before driver runs.
    spec_json = json.dumps(spec)
    driver = _DRIVER.format(default=DEFAULT_FORMATS)
    code = (
        "import json\n"
        f"open('spec.json', 'w').write({spec_json!r})\n"
        + driver
    )

    yield from run(code, timeout_ms=300_000)
