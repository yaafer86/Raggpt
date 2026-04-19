"""GET /api/files/{file_id} — stream a stored file back to the browser."""

from __future__ import annotations

from pathlib import Path
from urllib.parse import quote

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.store import filestore

router = APIRouter()


@router.get("/files/{file_id}")
def get_file(file_id: str) -> FileResponse:
    row = filestore.get_file(file_id)
    if row is None:
        raise HTTPException(status_code=404, detail="file not found")
    path = Path(row.disk_path)
    if not path.exists():
        raise HTTPException(status_code=410, detail="file missing on disk")
    return FileResponse(
        path=str(path),
        media_type=row.mime,
        filename=row.name,
        headers={
            "Content-Disposition": f'attachment; filename="{quote(row.name)}"',
        },
    )
