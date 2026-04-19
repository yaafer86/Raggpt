"""FastAPI entrypoint for bicgpt."""

from __future__ import annotations

import logging
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import chat, files, sessions
from app.store.db import init_db


logging.basicConfig(level=logging.INFO)

app = FastAPI(title="bicgpt", version="0.1.0")

allowed_origins = os.environ.get(
    "BICGPT_ALLOWED_ORIGINS", "http://localhost:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def _startup() -> None:
    init_db()


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


app.include_router(chat.router, prefix="/api")
app.include_router(files.router, prefix="/api")
app.include_router(sessions.router, prefix="/api")
