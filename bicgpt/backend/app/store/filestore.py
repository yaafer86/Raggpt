"""Local disk file store: save bytes, hand back a UUID."""

from __future__ import annotations

import os
import uuid
from pathlib import Path

from sqlmodel import select

from app.store.db import FileRow, get_session
from app.store.file_types import mime_for


FILES_ROOT = Path(
    os.environ.get("BICGPT_FILES_ROOT")
    or Path(__file__).resolve().parent.parent.parent.parent / "data" / "files"
)
FILES_ROOT.mkdir(parents=True, exist_ok=True)


def save_bytes(session_id: str, name: str, content: bytes, mime: str | None = None) -> FileRow:
    file_id = uuid.uuid4().hex
    disk_path = FILES_ROOT / f"{file_id}_{name}"
    disk_path.write_bytes(content)
    row = FileRow(
        id=file_id,
        session_id=session_id,
        name=name,
        mime=mime or mime_for(name),
        size=len(content),
        disk_path=str(disk_path),
    )
    with get_session() as s:
        s.add(row)
        s.commit()
        s.refresh(row)
    return row


def get_file(file_id: str) -> FileRow | None:
    with get_session() as s:
        return s.exec(select(FileRow).where(FileRow.id == file_id)).first()
