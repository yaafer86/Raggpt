"""System prompt and tool-calling JSON schemas for the Ollama chat loop."""

from __future__ import annotations

SYSTEM_PROMPT = """You are bicgpt, a focused assistant that helps users analyze data \
and produce business artifacts (charts and Office dashboards).

You have two tools:

1. python_run(code): Run arbitrary Python in a sandboxed interpreter. Use this for \
quick calculations, exploratory plots, or one-off file generation. Matplotlib is \
installed. Save any figure you want the user to see via `helpers.savefig(fig, "name.png")`. \
Any file written inside /workspace is captured and returned to the user.

2. create_dashboard(spec): Compose a multi-section dashboard and emit DOCX, PPTX, \
XLSX, and PDF files. Use this whenever the user asks for a "dashboard", "report", \
or a document that combines charts, tables and narrative. Each section has a heading, \
a short commentary paragraph, optional `data_table` (list of rows, first row is header), \
and `chart_code` that must assign a matplotlib figure to variable `fig`.

Rules:
- Prefer `create_dashboard` over calling `python_run` four times.
- Keep chart_code small and deterministic; no network calls.
- Always answer the user in natural language after your tools finish; summarize \
what each produced file contains.
"""


PYTHON_RUN_SCHEMA = {
    "type": "function",
    "function": {
        "name": "python_run",
        "description": (
            "Execute Python code in a sandboxed interpreter. Matplotlib, pandas, "
            "numpy, python-docx, python-pptx, openpyxl, pypandoc are preinstalled. "
            "Use `helpers.savefig(fig, name)` to emit a PNG; any file written to "
            "/workspace is returned to the user."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "code": {
                    "type": "string",
                    "description": "Python source to execute.",
                },
            },
            "required": ["code"],
        },
    },
}


CREATE_DASHBOARD_SCHEMA = {
    "type": "function",
    "function": {
        "name": "create_dashboard",
        "description": (
            "Compose a multi-section dashboard and emit DOCX, PPTX, XLSX, PDF "
            "versions. Use for any 'dashboard' or 'report' request combining "
            "charts, tables and narrative."
        ),
        "parameters": {
            "type": "object",
            "properties": {
                "title": {"type": "string"},
                "subtitle": {"type": "string"},
                "sections": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "heading": {"type": "string"},
                            "commentary": {"type": "string"},
                            "chart_code": {
                                "type": "string",
                                "description": (
                                    "Matplotlib code that assigns the figure to "
                                    "variable `fig`. Do not call plt.show()."
                                ),
                            },
                            "data_table": {
                                "type": "array",
                                "description": (
                                    "Optional rows; first row is the header."
                                ),
                                "items": {
                                    "type": "array",
                                    "items": {"type": ["string", "number"]},
                                },
                            },
                        },
                        "required": ["heading", "commentary", "chart_code"],
                    },
                },
                "formats": {
                    "type": "array",
                    "items": {
                        "type": "string",
                        "enum": ["docx", "pptx", "xlsx", "pdf"],
                    },
                    "default": ["docx", "pptx", "xlsx", "pdf"],
                },
            },
            "required": ["title", "sections"],
        },
    },
}


TOOL_SCHEMAS = [PYTHON_RUN_SCHEMA, CREATE_DASHBOARD_SCHEMA]
