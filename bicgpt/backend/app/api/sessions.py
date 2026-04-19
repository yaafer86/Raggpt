"""Sessions CRUD: list, create, fetch with messages."""

from __future__ import annotations

import json
import uuid

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlmodel import select

from app.store.db import FileRow, MessageRow, SessionRow, get_session

router = APIRouter()


class CreateSessionRequest(BaseModel):
    title: str | None = None


class SessionSummary(BaseModel):
    id: str
    title: str
    created_at: str


class MessageOut(BaseModel):
    id: str
    role: str
    content: str
    tool_calls: list | None
    created_at: str


class FileOut(BaseModel):
    id: str
    name: str
    mime: str
    size: int
    created_at: str


class SessionDetail(SessionSummary):
    messages: list[MessageOut]
    files: list[FileOut]


@router.get("/sessions")
def list_sessions() -> list[SessionSummary]:
    with get_session() as s:
        rows = s.exec(select(SessionRow).order_by(SessionRow.created_at.desc())).all()
    return [
        SessionSummary(id=r.id, title=r.title, created_at=r.created_at.isoformat())
        for r in rows
    ]


@router.post("/sessions")
def create_session(req: CreateSessionRequest) -> SessionSummary:
    row = SessionRow(id=uuid.uuid4().hex, title=req.title or "New chat")
    with get_session() as s:
        s.add(row)
        s.commit()
        s.refresh(row)
    return SessionSummary(
        id=row.id, title=row.title, created_at=row.created_at.isoformat()
    )


@router.get("/sessions/{session_id}")
def get_session_detail(session_id: str) -> SessionDetail:
    with get_session() as s:
        row = s.get(SessionRow, session_id)
        if row is None:
            raise HTTPException(status_code=404, detail="session not found")
        messages = s.exec(
            select(MessageRow)
            .where(MessageRow.session_id == session_id)
            .order_by(MessageRow.created_at)
        ).all()
        files = s.exec(
            select(FileRow)
            .where(FileRow.session_id == session_id)
            .order_by(FileRow.created_at)
        ).all()

    return SessionDetail(
        id=row.id,
        title=row.title,
        created_at=row.created_at.isoformat(),
        messages=[
            MessageOut(
                id=m.id,
                role=m.role,
                content=m.content,
                tool_calls=json.loads(m.tool_calls_json) if m.tool_calls_json else None,
                created_at=m.created_at.isoformat(),
            )
            for m in messages
        ],
        files=[
            FileOut(
                id=f.id,
                name=f.name,
                mime=f.mime,
                size=f.size,
                created_at=f.created_at.isoformat(),
            )
            for f in files
        ],
    )
