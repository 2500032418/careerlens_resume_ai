import re
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, File, HTTPException, UploadFile, status

from app.config import settings
from app.schemas.models import (
    ExtractedProjectOrExperience,
    ResumeExtractRequest,
    ResumeExtractResponse,
    ResumeUploadResponse,
    SkillVerificationConfirmRequest,
    SkillVerificationConfirmResponse,
    SkillVerificationRequest,
    SkillVerificationResponse,
)
from app.services.document_parser import (
    extract_bullets,
    extract_resume_text,
    split_sections,
)
from app.services.job_analyzer import find_skills_in_text
from app.services.skill_verifier import apply_verification_decisions, verify_resume_skills
from app.services.storage import store
from app.utils.validation import validate_resume_upload

router = APIRouter(prefix="/api/resume", tags=["Resume"])


@router.post("/upload", response_model=ResumeUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_resume(file: UploadFile = File(...)):
    """
    Validate and parse an uploaded PDF or DOCX resume.
    Stores extracted text in memory (Phase 2) and saves the raw file privately on disk.
    Never executes uploaded files and never logs full resume contents.
    """
    content = await file.read()
    safe_name, file_type = validate_resume_upload(file.filename or "resume.pdf", content)

    result = extract_resume_text(content, file_type)
    resume_id = f"res-{uuid.uuid4().hex[:10]}"
    uploaded_at = datetime.now(timezone.utc).isoformat()

    # Store uploaded file in private directory under generated UUID name
    settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    ext = ".pdf" if file_type == "PDF" else ".docx"
    private_path = settings.UPLOAD_DIR / f"{resume_id}{ext}"
    private_path.write_bytes(content)

    detected_skills = find_skills_in_text(result.text)
    words = result.text.split()
    snippet = result.text[:280].replace("\n", " ").strip()

    store.save_resume(
        resume_id,
        {
            "resume_id": resume_id,
            "filename": safe_name,
            "file_type": file_type,
            "size_bytes": len(content),
            "page_count": result.page_count,
            "extraction_method": result.extraction_method,
            "warning": result.warning,
            "uploaded_at": uploaded_at,
            "private_path": str(private_path),
            "text": result.text,
            "detected_skills": detected_skills,
        },
    )

    return ResumeUploadResponse(
        resume_id=resume_id,
        filename=safe_name,
        file_type=file_type,  # type: ignore[arg-type]
        size_bytes=len(content),
        page_count=result.page_count,
        char_count=len(result.text),
        word_count=len(words),
        extraction_method=result.extraction_method,  # type: ignore[arg-type]
        warning=result.warning,
        uploaded_at=uploaded_at,
        detected_skills=detected_skills,
        preview_snippet=snippet,
    )


@router.post("/extract", response_model=ResumeExtractResponse)
async def extract_resume(payload: ResumeExtractRequest):
    """Extract structured sections, explicit skills, bullets, and education from a resume."""
    warning = None
    if payload.resume_id:
        record = store.get_resume(payload.resume_id)
        if not record:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Resume '{payload.resume_id}' not found. Upload it first via POST /api/resume/upload.",
            )
        text = record["text"]
        warning = record.get("warning")
    elif payload.raw_text and payload.raw_text.strip():
        text = payload.raw_text.strip()
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide either 'resume_id' or 'raw_text'.",
        )

    sections = split_sections(text)
    explicit_skills = find_skills_in_text(text)
    bullets = extract_bullets(text)

    projects_and_experience: list[ExtractedProjectOrExperience] = []
    for key in ("projects", "experience"):
        body = sections.get(key)
        if body:
            projects_and_experience.append(
                ExtractedProjectOrExperience(
                    title=key.title(),
                    type="Project" if key == "projects" else "Experience",
                    raw_text=body[:3000],
                )
            )

    edu_lines: list[str] = []
    edu_section = sections.get("education", "")
    if edu_section:
        edu_lines = [line.strip() for line in edu_section.splitlines() if line.strip()][:6]
    else:
        for line in text.splitlines():
            if re.search(r"\b(b\.?tech|b\.?e\.?|b\.?sc|m\.?tech|m\.?sc|bachelor|master|university|college)\b", line, re.IGNORECASE):
                edu_lines.append(line.strip())
            if len(edu_lines) >= 4:
                break

    return ResumeExtractResponse(
        resume_id=payload.resume_id,
        char_count=len(text),
        word_count=len(text.split()),
        sections=sections,
        explicit_skills=explicit_skills,
        bullets=bullets,
        projects_and_experience=projects_and_experience,
        education_detected=edu_lines,
        extraction_warning=warning,
    )


@router.delete("/{resume_id}")
async def delete_resume(resume_id: str):
    """Delete an uploaded resume record and its private file on disk."""
    from pathlib import Path

    record = store.get_resume(resume_id)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Resume '{resume_id}' not found.",
        )

    private_path = record.get("private_path")
    if private_path:
        path = Path(private_path)
        if path.exists():
            path.unlink()

    store.delete_resume(resume_id)
    return {"deleted": True, "resume_id": resume_id}


@router.post("/verify-skills", response_model=SkillVerificationResponse)
async def verify_skills(payload: SkillVerificationRequest):
    """
    HITL pre-analysis check: compare skills listed in the resume's Skills section
    with those evidenced in Projects and Work Experience (plus optional JD gaps).
    """
    resume_name = "Uploaded Resume"
    if payload.resume_id:
        record = store.get_resume(payload.resume_id)
        if not record:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Resume '{payload.resume_id}' not found. Upload it first via POST /api/resume/upload.",
            )
        resume_text = record["text"]
        resume_name = record["filename"]
    elif payload.resume_text and payload.resume_text.strip():
        resume_text = payload.resume_text.strip()
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide either 'resume_id' or 'resume_text' to verify skills.",
        )

    result = verify_resume_skills(
        resume_id=payload.resume_id,
        resume_name=resume_name,
        resume_text=resume_text,
        job_title=payload.job_title or "",
        company=payload.company or "",
        job_description=payload.job_description or "",
    )
    store.save_verification(result.verification_id, result.model_dump())
    return result


@router.get("/verify-skills/{verification_id}", response_model=SkillVerificationResponse)
async def get_skill_verification(verification_id: str):
    """Retrieve a saved HITL skill verification session."""
    record = store.get_verification(verification_id)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Verification session '{verification_id}' not found.",
        )
    return record


@router.post("/verify-skills/confirm", response_model=SkillVerificationConfirmResponse)
async def confirm_skill_verification(payload: SkillVerificationConfirmRequest):
    """Save candidate Approve / Edit / Reject decisions for HITL skill verification."""
    record = store.get_verification(payload.verification_id)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Verification session '{payload.verification_id}' not found.",
        )
    return apply_verification_decisions(record, payload.decisions)
