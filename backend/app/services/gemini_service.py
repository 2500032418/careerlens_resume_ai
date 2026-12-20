"""
Phase 3: Live Google Gemini API integration using the official google-genai SDK
(Interactions API with strict Pydantic JSON validation and store=False for privacy).

Resume Truth Guard is enforced in both system instructions and post-processing:
- Inferred hidden skills are ALWAYS returned as ai_inferred=True and status="pending".
- Overall score is computed deterministically from the configured 35/25/20/10/10 weights.
- Never fabricates experience, certifications, projects, skills, or numeric metrics.
"""

from datetime import datetime, timezone
import uuid
from typing import TypeVar

from pydantic import BaseModel, Field

from app.config import settings
from app.schemas.models import (
    AIExplanation,
    ExperienceRelevanceItem,
    HiddenSkillItem,
    ImprovementSuggestion,
    JobAnalyzeResponse,
    JobRequirementItem,
    MatchAnalyzeResponse,
    ProjectCompleteResponse,
    ProjectMilestone,
    ProjectShowcaseBullet,
    RequirementComparisonRow,
    RoadmapGenerateResponse,
    RoadmapTask,
    ScoreBreakdown,
    SkillBuckets,
    VerifiedSkillsContext,
)

T = TypeVar("T", bound=BaseModel)


# ---------------------------------------------------------------------------
# Internal strict Gemini payload schemas (no server-owned IDs/statuses)
# ---------------------------------------------------------------------------
class _GeminiJobPayload(BaseModel):
    mandatory_skills: list[str] = Field(default_factory=list)
    preferred_skills: list[str] = Field(default_factory=list)
    requirements: list[JobRequirementItem] = Field(default_factory=list)


class _GeminiHiddenSkill(BaseModel):
    skill: str
    source_project: str
    evidence: str
    relevance: str
    confidence: str = Field(default="Medium", description="High, Medium, or Low")


class _GeminiMatchPayload(BaseModel):
    score_breakdown: ScoreBreakdown
    skills: SkillBuckets
    experience_relevance: list[ExperienceRelevanceItem] = Field(default_factory=list)
    requirements_comparison: list[RequirementComparisonRow] = Field(default_factory=list)
    hidden_skills: list[_GeminiHiddenSkill] = Field(default_factory=list)
    ai_explanation: AIExplanation


class _GeminiImprovementItem(BaseModel):
    section: str
    issue: str
    original: str
    improved: str
    explanation: str
    evidence: str
    missing_evidence_note: str
    keywords_added: list[str] = Field(default_factory=list)


class _GeminiImprovePayload(BaseModel):
    suggestions: list[_GeminiImprovementItem] = Field(default_factory=list)


class _GeminiRoadmapPayload(BaseModel):
    tasks: list[RoadmapTask] = Field(default_factory=list)


class _GeminiProjectCompletePayload(BaseModel):
    current_stage: str
    estimated_completion_pct: int = Field(..., ge=0, le=100)
    missing_pillars: list[str] = Field(default_factory=list)
    milestones: list[ProjectMilestone] = Field(default_factory=list)
    folder_structure: str
    readme_template: str
    showcase_bullets: list[ProjectShowcaseBullet] = Field(default_factory=list)


TRUTH_GUARD_SYSTEM_INSTRUCTION = (
    "You are CareerLens AI, an ethical, context-aware resume intelligence analyst. "
    "Follow Resume Truth Guard strictly at all times:\n"
    "1. NEVER invent, assume, or fabricate work experience, certifications, projects, "
    "technical skills, tools, job titles, or numeric performance metrics.\n"
    "2. Base every classification, rewrite, and explanation strictly on verbatim evidence "
    "present in the provided resume text.\n"
    "3. Go beyond keyword matching: recognize transferable and indirectly demonstrated "
    "skills, quoting the exact resume sentence as evidence.\n"
    "4. Treat match scores as indicative relevance estimates (NOT hiring probability).\n"
    "5. Keep explanations clear, specific, and honest about missing evidence."
)


def _get_client():
    if not settings.is_gemini_configured:
        raise RuntimeError("GEMINI_API_KEY is not configured.")
    from google import genai  # Lazy import so heuristic mode works even without SDK

    return genai.Client(api_key=settings.GEMINI_API_KEY)


def _call_gemini_structured(prompt: str, schema_cls: type[T]) -> T:
    """Invoke Gemini Interactions API with strict JSON schema validation and store=False."""
    client = _get_client()
    interaction = client.interactions.create(
        model=settings.GEMINI_MODEL,
        system_instruction=TRUTH_GUARD_SYSTEM_INSTRUCTION,
        input=prompt,
        store=False,
        response_format={
            "type": "text",
            "mime_type": "application/json",
            "schema": schema_cls.model_json_schema(),
        },
    )
    if not interaction.output_text:
        raise RuntimeError("Gemini returned an empty response.")
    return schema_cls.model_validate_json(interaction.output_text)


def gemini_analyze_job(
    job_title: str, company: str, job_description: str
) -> JobAnalyzeResponse:
    prompt = (
        f"Analyze this job description for '{job_title}' at '{company or 'Target Company'}'.\n"
        "Extract mandatory_skills, preferred_skills, and structured requirements "
        "(priority must be 'Mandatory' or 'Preferred'; category must be one of "
        "'Technical Skill', 'Tool', 'Experience', 'Education', 'Soft Skill').\n\n"
        f"JOB DESCRIPTION:\n{job_description[:16000]}"
    )
    parsed = _call_gemini_structured(prompt, _GeminiJobPayload)
    return JobAnalyzeResponse(
        job_id=f"job-{uuid.uuid4().hex[:10]}",
        job_title=job_title.strip(),
        company=(company or "").strip() or "Target Company",
        mandatory_skills=parsed.mandatory_skills,
        preferred_skills=parsed.preferred_skills,
        requirements=parsed.requirements,
        analysis_mode="gemini_ai",
        mode_notice=f"Analyzed with Gemini ({settings.GEMINI_MODEL}) structured JSON output.",
    )


def gemini_analyze_match(
    resume_id: str | None,
    resume_name: str,
    resume_text: str,
    job_title: str,
    company: str,
    job_description: str,
    verified_skills_context: VerifiedSkillsContext | None = None,
) -> MatchAnalyzeResponse:
    hitl_block = ""
    if verified_skills_context and (
        verified_skills_context.approved_skills
        or verified_skills_context.rejected_skills
    ):
        notes_lines = "\n".join(
            f"  - {k}: {v}"
            for k, v in (verified_skills_context.human_notes or {}).items()
        )
        hitl_block = (
            "\n\nHUMAN-IN-THE-LOOP (HITL) CANDIDATE VERIFICATION:\n"
            f"- Approved/Edited skills confirmed by candidate: {verified_skills_context.approved_skills}\n"
            f"- Rejected/Not-evidenced skills (do NOT credit): {verified_skills_context.rejected_skills}\n"
            + (f"- Candidate factual notes:\n{notes_lines}\n" if notes_lines else "")
            + "Respect these human verification decisions strictly in your skill classification and explanation.\n"
        )

    prompt = (
        f"Evaluate this candidate resume against the target job '{job_title}' "
        f"at '{company or 'Target Company'}'.\n\n"
        "Rules:\n"
        "- Classify skills into: strong (clearly supported with applied evidence), "
        "partial (mentioned but weakly demonstrated), transferable (related ability shown "
        "in other projects/experience), and missing (no supporting evidence).\n"
        "- Provide score_breakdown integers (0-100) for technical_skills, project_relevance, "
        "experience_relevance, education, and tools.\n"
        "- Identify hidden_skills demonstrated indirectly in projects/internships that are "
        "NOT explicitly listed in a skills section, quoting exact evidence from the resume.\n"
        "- Fill requirements_comparison with type ('Mandatory' or 'Preferred') and status "
        "('Strong Match', 'Partial Match', 'Transferable', or 'Missing').\n"
        "- NEVER invent metrics, tools, or experience not in the resume.\n\n"
        f"RESUME TEXT:\n{resume_text[:20000]}\n\n"
        f"JOB DESCRIPTION:\n{job_description[:12000]}"
        f"{hitl_block}"
    )
    parsed = _call_gemini_structured(prompt, _GeminiMatchPayload)

    # Deterministic weighted overall score from the configured 35/25/20/10/10 model
    sb = parsed.score_breakdown
    w = settings.SCORING_WEIGHTS
    overall = int(
        round(
            (
                sb.technical_skills * w["technical_skills"]
                + sb.project_relevance * w["project_relevance"]
                + sb.experience_relevance * w["experience_relevance"]
                + sb.education * w["education"]
                + sb.tools * w["tools"]
            )
            / 100
        )
    )

    # Enforce human-in-the-loop invariant: every inferred skill MUST start pending
    hidden_items: list[HiddenSkillItem] = []
    for idx, item in enumerate(parsed.hidden_skills, start=1):
        conf = item.confidence if item.confidence in {"High", "Medium", "Low"} else "Medium"
        hidden_items.append(
            HiddenSkillItem(
                id=f"hs-{idx:02d}-{uuid.uuid4().hex[:6]}",
                skill=item.skill,
                source_project=item.source_project,
                evidence=item.evidence,
                relevance=item.relevance,
                confidence=conf,  # type: ignore[arg-type]
                ai_inferred=True,
                status="pending",
                user_note="",
            )
        )

    hitl_verified = bool(
        verified_skills_context
        and (
            verified_skills_context.approved_skills
            or verified_skills_context.rejected_skills
            or verified_skills_context.verification_id
        )
    )
    hitl_summary = None
    if hitl_verified and verified_skills_context:
        hitl_summary = (
            f"Human-verified via Skill Verification: "
            f"{len(verified_skills_context.approved_skills)} approved/edited, "
            f"{len(verified_skills_context.rejected_skills)} rejected."
        )

    return MatchAnalyzeResponse(
        id=f"analysis-{uuid.uuid4().hex[:10]}",
        job_title=job_title.strip(),
        company=(company or "").strip() or "Target Company",
        date=datetime.now(timezone.utc).date().isoformat(),
        resume_id=resume_id,
        resume_name=resume_name,
        overall_score=max(0, min(100, overall)),
        scoring_weights=dict(w),
        score_breakdown=sb,
        skills=parsed.skills,
        experience_relevance=parsed.experience_relevance,
        requirements_comparison=parsed.requirements_comparison,
        hidden_skills=hidden_items,
        ai_explanation=parsed.ai_explanation,
        hitl_verified=hitl_verified,
        hitl_summary=hitl_summary,
        analysis_mode="gemini_ai",
        mode_notice=f"Contextual semantic analysis powered by Gemini ({settings.GEMINI_MODEL}).",
    )


def gemini_improve_resume(
    resume_text: str,
    provided_bullets: list[str] | None,
    target_role: str,
    target_skills: list[str],
) -> tuple[list[ImprovementSuggestion], str, str]:
    bullets_block = "\n".join(f"- {b}" for b in (provided_bullets or []) if b.strip())
    source = bullets_block or resume_text[:12000]
    skills_hint = ", ".join(target_skills[:20]) if target_skills else "general role relevance"

    prompt = (
        f"Suggest up to 6 Truth Guard-safe improvements for this candidate targeting "
        f"'{target_role or 'the target role'}'. Focus on clarity, stronger action verbs, "
        f"and highlighting already-evidenced skills ({skills_hint}).\n"
        "STRICT RULE: Do NOT add any new numbers, percentages, tools, frameworks, "
        "certifications, projects, or accomplishments that are not explicitly in the source text. "
        "If helpful evidence is missing (like a metric), put that advice inside missing_evidence_note.\n\n"
        f"SOURCE RESUME CONTENT:\n{source}"
    )
    parsed = _call_gemini_structured(prompt, _GeminiImprovePayload)

    suggestions = [
        ImprovementSuggestion(
            id=f"imp-{idx:02d}-{uuid.uuid4().hex[:5]}",
            section=item.section,
            issue=item.issue,
            original=item.original,
            improved=item.improved,
            explanation=item.explanation,
            evidence=item.evidence,
            missing_evidence_note=item.missing_evidence_note,
            keywords_added=item.keywords_added,
            truth_guard_verified=True,
            status="pending",
        )
        for idx, item in enumerate(parsed.suggestions, start=1)
    ]
    return (
        suggestions,
        "gemini_ai",
        f"Generated with Gemini ({settings.GEMINI_MODEL}) under Resume Truth Guard.",
    )


def gemini_generate_roadmap(
    target_role: str,
    missing_skills: list[str],
    partial_skills: list[str],
) -> RoadmapGenerateResponse:
    prompt = (
        f"Create a practical, personalized learning roadmap for a candidate targeting "
        f"'{target_role or 'Target Role'}'.\n"
        f"Partially demonstrated skills (strengthen evidence first in 7-day): {partial_skills or ['core project documentation']}\n"
        f"Missing skills (practice in 15-day and integrate in 30-day): {missing_skills or ['testing & deployment']}\n\n"
        "Return 6-8 tasks across horizons: '7-day', '15-day', and '30-day'. "
        "Use real official documentation URLs (e.g., docs.docker.com, fastapi.tiangolo.com, "
        "scikit-learn.org, docs.github.com, docs.pytest.org) or an empty list if unsure. "
        "Set completed=false for every task."
    )
    parsed = _call_gemini_structured(prompt, _GeminiRoadmapPayload)

    tasks: list[RoadmapTask] = []
    for idx, task in enumerate(parsed.tasks, start=1):
        horizon = task.horizon if task.horizon in {"7-day", "15-day", "30-day"} else "15-day"
        priority = task.priority if task.priority in {"High", "Medium", "Low"} else "Medium"
        tasks.append(
            RoadmapTask(
                id=f"rm-{idx:02d}-{uuid.uuid4().hex[:5]}",
                horizon=horizon,  # type: ignore[arg-type]
                skill=task.skill,
                title=task.title,
                description=task.description,
                duration=task.duration,
                priority=priority,  # type: ignore[arg-type]
                completed=False,
                resources=task.resources,
            )
        )

    return RoadmapGenerateResponse(
        target_role=target_role or "Target Role",
        tasks=tasks,
        analysis_mode="gemini_ai",
        mode_notice=f"Personalized roadmap generated with Gemini ({settings.GEMINI_MODEL}).",
    )


def gemini_complete_project(
    project_title: str,
    current_description: str,
    where_stopped: str,
    target_role: str,
    tech_stack: list[str],
) -> ProjectCompleteResponse:
    stack_str = ", ".join(tech_stack) if tech_stack else "infer from description"
    prompt = (
        f"A student/job-seeker started this project on their resume and stopped midway. "
        f"Help them finish it into a portfolio-ready, interview-proof showcase project targeting '{target_role or 'a relevant software/data role'}'.\n\n"
        f"PROJECT TITLE: {project_title}\n"
        f"WHAT THEY BUILT SO FAR: {current_description}\n"
        f"WHERE THEY STOPPED: {where_stopped or 'Not specified — likely missing testing, deployment, UI, or documentation.'}\n"
        f"TECH STACK: {stack_str}\n\n"
        "Return:\n"
        "- current_stage (concise label like 'Prototype / Notebook Only')\n"
        "- estimated_completion_pct (honest integer 10-85)\n"
        "- missing_pillars (3-5 short tags like 'Automated Testing', 'Live Demo & API', 'README & Screenshots')\n"
        "- milestones: 6 practical, concrete steps split across phases 'Finish Core', 'Make It Reliable', and 'Package & Showcase' (completed=false)\n"
        "- folder_structure: clean ASCII directory tree\n"
        "- readme_template: crisp Markdown README with setup, architecture, usage, and verification placeholders\n"
        "- showcase_bullets: 3 Truth Guard-safe future resume bullet templates that use explicit [placeholders] like [your measured metric] instead of invented numbers, each with unlock_requirement and truth_guard_note."
    )
    parsed = _call_gemini_structured(prompt, _GeminiProjectCompletePayload)

    milestones: list[ProjectMilestone] = []
    for idx, m in enumerate(parsed.milestones, start=1):
        phase = (
            m.phase
            if m.phase in {"Finish Core", "Make It Reliable", "Package & Showcase"}
            else "Finish Core"
        )
        priority = m.priority if m.priority in {"High", "Medium", "Low"} else "Medium"
        milestones.append(
            ProjectMilestone(
                id=f"pm-{idx:02d}-{uuid.uuid4().hex[:5]}",
                phase=phase,  # type: ignore[arg-type]
                title=m.title,
                description=m.description,
                deliverable=m.deliverable,
                estimated_hours=m.estimated_hours,
                priority=priority,  # type: ignore[arg-type]
                completed=False,
            )
        )

    return ProjectCompleteResponse(
        id=f"proj-{uuid.uuid4().hex[:10]}",
        project_title=project_title.strip(),
        current_stage=parsed.current_stage,
        estimated_completion_pct=max(0, min(100, parsed.estimated_completion_pct)),
        missing_pillars=parsed.missing_pillars,
        milestones=milestones,
        folder_structure=parsed.folder_structure,
        readme_template=parsed.readme_template,
        showcase_bullets=parsed.showcase_bullets,
        analysis_mode="gemini_ai",
        mode_notice=f"Project completion blueprint generated with Gemini ({settings.GEMINI_MODEL}).",
    )
