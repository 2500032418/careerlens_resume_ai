import logging
from fastapi import APIRouter, HTTPException, status

from app.config import settings
from app.schemas.models import (
    FeedbackConfirmRequest,
    FeedbackConfirmResponse,
    JobAnalyzeRequest,
    JobAnalyzeResponse,
    MatchAnalyzeRequest,
    MatchAnalyzeResponse,
    ProjectCompleteRequest,
    ProjectCompleteResponse,
    ResumeImproveRequest,
    ResumeImproveResponse,
    RoadmapGenerateRequest,
    RoadmapGenerateResponse,
)
from app.services.gemini_service import (
    gemini_analyze_job,
    gemini_analyze_match,
    gemini_complete_project,
    gemini_generate_roadmap,
    gemini_improve_resume,
)
from app.services.job_analyzer import analyze_job_description
from app.services.matching_engine import (
    generate_improvements,
    generate_learning_roadmap,
    generate_project_completion_blueprint,
    run_match_analysis,
)
from app.services.storage import store

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["Analysis & Coaching"])


@router.post("/job/analyze", response_model=JobAnalyzeResponse)
async def analyze_job(payload: JobAnalyzeRequest):
    """Extract mandatory vs preferred skills using Gemini AI (with explicit heuristic fallback)."""
    if settings.is_gemini_configured:
        try:
            result = gemini_analyze_job(
                job_title=payload.job_title,
                company=payload.company or "",
                job_description=payload.job_description,
            )
            store.save_job(result.job_id, result.model_dump())
            return result
        except Exception as exc:
            logger.warning("Gemini job analysis failed, falling back to heuristic mode: %s", exc)
            result = analyze_job_description(
                job_title=payload.job_title,
                company=payload.company or "",
                job_description=payload.job_description,
            )
            result.analysis_mode = "demo_heuristic"
            result.mode_notice = (
                f"Gemini call failed ({type(exc).__name__}: {str(exc)[:180]}). "
                "Returned heuristic fallback instead — never presenting mock results as AI."
            )
            store.save_job(result.job_id, result.model_dump())
            return result

    result = analyze_job_description(
        job_title=payload.job_title,
        company=payload.company or "",
        job_description=payload.job_description,
    )
    store.save_job(result.job_id, result.model_dump())
    return result


@router.post("/match/analyze", response_model=MatchAnalyzeResponse)
async def analyze_match(payload: MatchAnalyzeRequest):
    """Compare a resume against a JD using Gemini AI (with explicit heuristic fallback)."""
    resume_name = "Pasted Resume Text"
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
            detail="Provide either 'resume_id' or 'resume_text'.",
        )

    if settings.is_gemini_configured:
        try:
            result = gemini_analyze_match(
                resume_id=payload.resume_id,
                resume_name=resume_name,
                resume_text=resume_text,
                job_title=payload.job_title,
                company=payload.company or "",
                job_description=payload.job_description,
                verified_skills_context=payload.verified_skills_context,
            )
            store.save_match(result.id, result.model_dump())
            return result
        except Exception as exc:
            logger.warning("Gemini match analysis failed, falling back to heuristic mode: %s", exc)
            result = run_match_analysis(
                resume_id=payload.resume_id,
                resume_name=resume_name,
                resume_text=resume_text,
                job_title=payload.job_title,
                company=payload.company or "",
                job_description=payload.job_description,
                verified_skills_context=payload.verified_skills_context,
            )
            result.analysis_mode = "demo_heuristic"
            result.mode_notice = (
                f"Gemini call failed ({type(exc).__name__}: {str(exc)[:180]}). "
                "Returned heuristic fallback instead — check your GEMINI_API_KEY and SDK version."
            )
            store.save_match(result.id, result.model_dump())
            return result

    result = run_match_analysis(
        resume_id=payload.resume_id,
        resume_name=resume_name,
        resume_text=resume_text,
        job_title=payload.job_title,
        company=payload.company or "",
        job_description=payload.job_description,
        verified_skills_context=payload.verified_skills_context,
    )
    store.save_match(result.id, result.model_dump())
    return result


@router.get("/match/{match_id}", response_model=MatchAnalyzeResponse)
async def get_match(match_id: str):
    """Retrieve a previously computed match analysis report by ID."""
    record = store.get_match(match_id)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Match analysis '{match_id}' not found.",
        )
    return record


@router.post("/resume/improve", response_model=ResumeImproveResponse)
async def improve_resume(payload: ResumeImproveRequest):
    """Generate Truth Guard-verified bullet rewrite suggestions using Gemini AI (with fallback)."""
    resume_text = ""
    if payload.resume_id:
        record = store.get_resume(payload.resume_id)
        if not record:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Resume '{payload.resume_id}' not found.",
            )
        resume_text = record["text"]

    if not resume_text and not payload.bullets:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide either 'resume_id' or a non-empty 'bullets' list.",
        )

    if settings.is_gemini_configured:
        try:
            suggestions, mode, notice = gemini_improve_resume(
                resume_text=resume_text,
                provided_bullets=payload.bullets,
                target_role=payload.target_role,
                target_skills=payload.target_skills,
            )
            return ResumeImproveResponse(
                suggestions=suggestions,
                analysis_mode=mode,  # type: ignore[arg-type]
                mode_notice=notice,
            )
        except Exception as exc:
            logger.warning("Gemini improve failed, falling back to heuristic mode: %s", exc)
            suggestions, _mode, _notice = generate_improvements(
                resume_text=resume_text,
                provided_bullets=payload.bullets,
                target_role=payload.target_role,
                target_skills=payload.target_skills,
            )
            return ResumeImproveResponse(
                suggestions=suggestions,
                analysis_mode="demo_heuristic",
                mode_notice=(
                    f"Gemini call failed ({type(exc).__name__}: {str(exc)[:180]}). "
                    "Returned heuristic Truth Guard fallback."
                ),
            )

    suggestions, mode, notice = generate_improvements(
        resume_text=resume_text,
        provided_bullets=payload.bullets,
        target_role=payload.target_role,
        target_skills=payload.target_skills,
    )
    return ResumeImproveResponse(
        suggestions=suggestions,
        analysis_mode=mode,  # type: ignore[arg-type]
        mode_notice=notice,
    )


@router.post("/roadmap/generate", response_model=RoadmapGenerateResponse)
async def roadmap_generate(payload: RoadmapGenerateRequest):
    """Generate a personalized 7/15/30-day roadmap using Gemini AI (with fallback)."""
    missing = list(payload.missing_skills)
    partial = list(payload.partial_skills)
    target_role = payload.target_role

    if payload.match_id:
        match = store.get_match(payload.match_id)
        if not match:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Match analysis '{payload.match_id}' not found.",
            )
        missing = missing or [item["name"] for item in match["skills"]["missing"]]
        partial = partial or [item["name"] for item in match["skills"]["partial"]]
        target_role = match["job_title"]

    if settings.is_gemini_configured:
        try:
            return gemini_generate_roadmap(
                target_role=target_role,
                missing_skills=missing,
                partial_skills=partial,
            )
        except Exception as exc:
            logger.warning("Gemini roadmap failed, falling back to heuristic mode: %s", exc)
            result = generate_learning_roadmap(
                target_role=target_role,
                missing_skills=missing,
                partial_skills=partial,
            )
            result.analysis_mode = "demo_heuristic"
            result.mode_notice = (
                f"Gemini call failed ({type(exc).__name__}: {str(exc)[:180]}). "
                "Returned structured heuristic roadmap fallback."
            )
            return result

    return generate_learning_roadmap(
        target_role=target_role,
        missing_skills=missing,
        partial_skills=partial,
    )


@router.post("/feedback/confirm", response_model=FeedbackConfirmResponse)
async def confirm_feedback(payload: FeedbackConfirmRequest):
    """Record candidate Confirm / Edit / Reject / Accept decisions for hidden skills or suggestions."""
    status_map = {
        "confirm": "confirmed",
        "approve": "approved",
        "accept": "accepted",
        "edit": "edited",
        "reject": "rejected",
    }
    mapped_status = status_map[payload.action]

    entry = store.record_feedback(
        item_type=payload.item_type,
        item_id=payload.item_id,
        status=mapped_status,
        user_note=payload.user_note or "",
        edited_text=payload.edited_text,
    )

    return FeedbackConfirmResponse(
        item_type=entry["item_type"],
        item_id=entry["item_id"],
        status=entry["status"],
        user_note=entry["user_note"],
        edited_text=entry["edited_text"],
        updated_at=entry["updated_at"],
        message=f"Saved candidate decision '{mapped_status}' for {payload.item_type} '{payload.item_id}'.",
    )


@router.post("/project/complete", response_model=ProjectCompleteResponse)
async def complete_project(payload: ProjectCompleteRequest):
    """Turn a paused or incomplete resume project into a portfolio-ready completion blueprint."""
    if settings.is_gemini_configured:
        try:
            return gemini_complete_project(
                project_title=payload.project_title,
                current_description=payload.current_description,
                where_stopped=payload.where_stopped or "",
                target_role=payload.target_role or "",
                tech_stack=payload.tech_stack,
            )
        except Exception as exc:
            logger.warning("Gemini project completion failed, using fallback blueprint: %s", exc)
            result = generate_project_completion_blueprint(
                project_title=payload.project_title,
                current_description=payload.current_description,
                where_stopped=payload.where_stopped or "",
                target_role=payload.target_role or "",
                tech_stack=payload.tech_stack,
            )
            result.analysis_mode = "demo_heuristic"
            result.mode_notice = (
                f"Gemini call failed ({type(exc).__name__}: {str(exc)[:180]}). "
                "Returned structured blueprint fallback."
            )
            return result

    return generate_project_completion_blueprint(
        project_title=payload.project_title,
        current_description=payload.current_description,
        where_stopped=payload.where_stopped or "",
        target_role=payload.target_role or "",
        tech_stack=payload.tech_stack,
    )
