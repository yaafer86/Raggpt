# bicgpt

Focused local chat UI: talk to a local Ollama model, let it run Python in a sandbox, and generate dashboards (DOCX, PPTX, XLSX, PDF) from natural-language prompts.

## Architecture

```
[browser :5173] ── /api/* ──► [FastAPI :8080] ──► litellm ──► ollama :11434
                                    │
                                    └──► code-interpreter :8000
                                              │
                                              └── PNGs / DOCX / PPTX / XLSX / PDF
```

Two LLM tools:

- `python_run(code)` — run arbitrary Python in the sandbox.
- `create_dashboard(spec)` — emit a multi-section dashboard as DOCX + PPTX + XLSX + PDF.

All file production happens *inside* the sandbox; the backend only stages inputs and downloads outputs.

## Prerequisites

- Docker + Docker Compose
- Local Ollama running on the host at `:11434` with a tool-calling-capable model pulled. Vetted models:
  - `llama3.1` (recommended)
  - `qwen2.5`
  - `mistral-nemo`
- Node 20+ for the frontend

Verify Ollama:

```bash
curl -s http://localhost:11434/api/tags | jq '.models[].name'
ollama pull llama3.1
```

## Run

```bash
# backend + sandbox
cd bicgpt
docker compose up -d

# frontend (separate terminal)
cd bicgpt/web
npm install
npm run dev
```

Open <http://localhost:5173>, create a session, and try:

> *Make a dashboard comparing apples, bananas, cherries sales for Q1–Q4 with a bar chart and narrative.*

You should see streamed narrative, a tool card with the matplotlib code and stdout, and four file chips (docx/pptx/xlsx/pdf) appear in the right panel.

## Configuration

Environment variables (all optional):

| Var | Default | Meaning |
|---|---|---|
| `BICGPT_MODEL` | `ollama_chat/llama3.1` | LiteLLM model string |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama endpoint |
| `BICGPT_CODE_INTERPRETER_URL` | `http://localhost:8000` | Sandbox endpoint |
| `BICGPT_DB_PATH` | `bicgpt/data/bicgpt.db` | SQLite file |
| `BICGPT_FILES_ROOT` | `bicgpt/data/files` | Generated-file store |
| `BICGPT_ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated CORS allow-list |

## Tests

```bash
cd bicgpt/backend
pip install -r requirements.txt pytest
pytest tests/
```

## Project layout

See the approved plan in the repo root for the full file-by-file breakdown. At a glance:

```
bicgpt/
├── backend/app/
│   ├── api/{chat,files,sessions}.py
│   ├── llm/{ollama,prompts}.py
│   ├── sandbox/{client,helpers}.py
│   ├── tools/{python_run,dashboard}.py
│   ├── store/{db,filestore,file_types}.py
│   └── streaming/packets.py
├── web/src/
│   ├── components/{ChatView,MessageBubble,ToolCallCard,FileChip,DashboardPanel}.tsx
│   ├── hooks/useSSEChat.ts
│   └── lib/{api,packets}.ts
└── docker-compose.yml
```

## Notes

- The code-interpreter image (`onyxdotapp/code-interpreter`) bundles `python-docx`, `python-pptx`, `openpyxl`, `matplotlib`, `pypandoc-binary`, and `weasyprint` — bicgpt's backend itself does not need those libs.
- PDF generation defaults to `pypandoc --pdf-engine=weasyprint`, with a `reportlab` fallback inside the sandbox helper.
- Not every Ollama model implements tool-calling; `create_dashboard` won't fire on models without it.
