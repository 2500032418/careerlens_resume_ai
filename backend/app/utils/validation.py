import re
from pathlib import Path
from fastapi import HTTPException, status
from app.config import settings

# Magic-byte signatures for strict upload validation
PDF_MAGIC = b"%PDF-"
ZIP_MAGIC = b"PK\x03\x04"  # DOCX files are ZIP archives


def sanitize_filename(filename: str) -> str:
    """Strip path traversal components and unsafe characters."""
    name = Path(filename or "resume.pdf").name
    cleaned = re.sub(r"[^A-Za-z0-9._ -]", "_", name).strip()
    return cleaned[:120] or "resume.pdf"


def validate_resume_upload(filename: str, content: bytes) -> tuple[str, str]:
    """
    Validate file extension, size limit, and magic bytes.
    Returns (sanitized_filename, file_type) where file_type is 'PDF' or 'DOCX'.
    """
    safe_name = sanitize_filename(filename)
    ext = Path(safe_name).suffix.lower()

    if ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file format. Only PDF and DOCX resumes are allowed.",
        )

    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    if len(content) > settings.MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds the {settings.MAX_UPLOAD_MB} MB upload limit.",
        )

    # Verify magic bytes so renamed executables/text files are rejected
    if ext == ".pdf":
        if not content.startswith(PDF_MAGIC):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid PDF file header. Please upload a valid PDF document.",
            )
        return safe_name, "PDF"

    if ext == ".docx":
        if not content.startswith(ZIP_MAGIC):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid DOCX file header. Please upload a valid Word (.docx) document.",
            )
        return safe_name, "DOCX"

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Unsupported file type.",
    )
