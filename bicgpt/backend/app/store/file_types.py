"""MIME-type and extension constants. Copied from Raggpt's
onyx/file_processing/file_types.py."""

PRESENTATION_MIME_TYPE = (
    "application/vnd.openxmlformats-officedocument.presentationml.presentation"
)
SPREADSHEET_MIME_TYPE = (
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
)
WORD_PROCESSING_MIME_TYPE = (
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
)
PDF_MIME_TYPE = "application/pdf"
PLAIN_TEXT_MIME_TYPE = "text/plain"
PNG_MIME_TYPE = "image/png"


EXT_TO_MIME: dict[str, str] = {
    ".docx": WORD_PROCESSING_MIME_TYPE,
    ".pptx": PRESENTATION_MIME_TYPE,
    ".xlsx": SPREADSHEET_MIME_TYPE,
    ".pdf": PDF_MIME_TYPE,
    ".png": PNG_MIME_TYPE,
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".txt": PLAIN_TEXT_MIME_TYPE,
    ".md": "text/markdown",
    ".csv": "text/csv",
    ".json": "application/json",
}


def mime_for(name: str) -> str:
    import os

    ext = os.path.splitext(name)[1].lower()
    return EXT_TO_MIME.get(ext, "application/octet-stream")
