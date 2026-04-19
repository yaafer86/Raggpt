"""SQLite persistence via SQLModel."""

from __future__ import annotations

import os
from datetime import datetime, timezone
from pathlib import Path

from sqlmodel import Field, Session, SQLModel, create_engine


DB_PATH = os.environ.get("BICGPT_DB_PATH") or str(
    Path(__file__).resolve().parent.parent.parent.parent / "data" / "bicgpt.db"
)
Path(DB_PATH).parent.mkdir(parents=True, exist_ok=True)
_engine = create_engine(f"sqlite:///{DB_PATH}", echo=False)


def _now() -> datetime:
    return datetime.now(timezone.utc)


class SessionRow(SQLModel, table=True):
    __tablename__ = "sessions"
    id: str = Field(primary_key=True)
    title: str
    created_at: datetime = Field(default_factory=_now)


class MessageRow(SQLModel, table=True):
    __tablename__ = "messages"
    id: str = Field(primary_key=True)
    session_id: str = Field(index=True)
    role: str  # user | assistant | tool
    content: str
    tool_calls_json: str | None = None
    created_at: datetime = Field(default_factory=_now)


class FileRow(SQLModel, table=True):
    __tablename__ = "files"
    id: str = Field(primary_key=True)
    session_id: str = Field(index=True)
    name: str
    mime: str
    size: int
    disk_path: str
    created_at: datetime = Field(default_factory=_now)


def init_db() -> None:
    SQLModel.metadata.create_all(_engine)


def get_session() -> Session:
    return Session(_engine)
