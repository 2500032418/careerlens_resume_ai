from typing import Literal, Optional
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str = "ok"
    app: str
    version: str
    gemini_configured: bool
    supabase_configured: bool
    analysis_mode: Literal["gemini_ai", "demo_heuristic"]


# ---------------------------------------------------------------------------
# Resume Upload & Extraction
# ---------------------------------------------------------------------------
class ResumeUploadResponse(BaseModel):
    resume_id: str
    filename: str
    file_type: Literal["PDF", "DOCX"]
    size_bytes: int
    page_count: int
    char_count: int
    word_count: int
    extraction_method: Literal["pymupdf", "python-docx", "ocr_unavailable"]
    warning: Optional[str] = None
    uploaded_at: str
    detected_skills: list[str] = Field(default_factory=list)
    preview_snippet: str = ""


class ResumeExtractRequest(BaseModel):
    resume_id: Optional[str] = None
    raw_text: Optional[str] = Field(default=None, max_length=100_000)


class ExtractedProjectOrExperience(BaseModel):
    title: str
    type: str = "Project / Experience"
    raw_text: str


class ResumeExtractResponse(BaseModel):
    resume_id: Optional[str] = None
    char_count: int
    word_count: int
    sections: dict[str, str] = Field(default_factory=dict)
    explicit_skills: list[str] = Field(default_factory=list)
    bullets: list[str] = Field(default_factory=list)
    projects_and_experience: list[ExtractedProjectOrExperience] = Field(default_factory=list)
    education_detected: list[str] = Field(default_factory=list)
    extraction_warning: Optional[str] = None


# ---------------------------------------------------------------------------
# Job Analysis
# ---------------------------------------------------------------------------
class JobAnalyzeRequest(BaseModel):
    job_title: str = Field(..., min_length=2, max_length=160)
    company: Optional[str] = Field(default="", max_length=160)
    job_description: str = Field(..., min_length=30, max_length=50_000)


class JobRequirementItem(BaseModel):
    requirement: str
    priority: Literal["Mandatory", "Preferred"]
    category: Literal["Technical Skill", "Tool", "Experience", "Education", "Soft Skill"]


class JobAnalyzeResponse(BaseModel):
    job_id: str
    job_title: str
    company: str
    mandatory_skills: list[str] = Field(default_factory=list)
    preferred_skills: list[str] = Field(default_factory=list)
    requirements: list[JobRequirementItem] = Field(default_factory=list)
    analysis_mode: Literal["gemini_ai", "demo_heuristic"]
    mode_notice: str


# ---------------------------------------------------------------------------
# Contextual Match Analysis & Hidden Skills
# ---------------------------------------------------------------------------
class SkillEvidenceItem(BaseModel):
    name: str
    confidence: Optional[int] = Field(default=None, ge=0, le=100)
    priority: Optional[Literal["High", "Medium", "Low"]] = None
    evidence: str


class SkillBuckets(BaseModel):
    strong: list[SkillEvidenceItem] = Field(default_factory=list)
    partial: list[SkillEvidenceItem] = Field(default_factory=list)
    transferable: list[SkillEvidenceItem] = Field(default_factory=list)
    missing: list[SkillEvidenceItem] = Field(default_factory=list)


class ScoreBreakdown(BaseModel):
    technical_skills: int = Field(..., ge=0, le=100)
    project_relevance: int = Field(..., ge=0, le=100)
    experience_relevance: int = Field(..., ge=0, le=100)
    education: int = Field(..., ge=0, le=100)
    tools: int = Field(..., ge=0, le=100)


class ExperienceRelevanceItem(BaseModel):
    title: str
    type: str
    relevance: Literal["High", "Moderate", "Low"]
    score: int = Field(..., ge=0, le=100)
    analysis: str
    gap: str


class RequirementComparisonRow(BaseModel):
    requirement: str
    type: Literal["Mandatory", "Preferred"]
    evidence: str
    status: Literal["Strong Match", "Partial Match", "Transferable", "Missing"]
    explanation: str


class AIExplanation(BaseModel):
    good_fit: list[str] = Field(default_factory=list)
    needs_improvement: list[str] = Field(default_factory=list)
    insufficiently_demonstrated: list[str] = Field(default_factory=list)
    poorly_communicated: list[str] = Field(default_factory=list)


class HiddenSkillItem(BaseModel):
    id: str
    skill: str
    source_project: str
    evidence: str
    relevance: str
    confidence: Literal["High", "Medium", "Low"]
    ai_inferred: bool = True
    status: Literal["pending", "confirmed", "edited", "rejected"] = "pending"
    user_note: str = ""


class VerifiedSkillsContext(BaseModel):
    verification_id: Optional[str] = None
    approved_skills: list[str] = Field(default_factory=list)
    rejected_skills: list[str] = Field(default_factory=list)
    human_notes: dict[str, str] = Field(default_factory=dict)


class MatchAnalyzeRequest(BaseModel):
    resume_id: Optional[str] = None
    resume_text: Optional[str] = Field(default=None, max_length=100_000)
    job_title: str = Field(..., min_length=2, max_length=160)
    company: Optional[str] = Field(default="", max_length=160)
    job_description: str = Field(..., min_length=30, max_length=50_000)
    verified_skills_context: Optional[VerifiedSkillsContext] = None


class MatchAnalyzeResponse(BaseModel):
    id: str
    job_title: str
    company: str
    date: str
    resume_id: Optional[str] = None
    resume_name: str
    overall_score: int = Field(..., ge=0, le=100)
    score_disclaimer: str = (
        "This is an indicative resume-to-job relevance score using a configurable "
        "prototype weighting model (35/25/20/10/10). It is not a probability of getting hired."
    )
    scoring_weights: dict[str, int]
    score_breakdown: ScoreBreakdown
    skills: SkillBuckets
    experience_relevance: list[ExperienceRelevanceItem] = Field(default_factory=list)
    requirements_comparison: list[RequirementComparisonRow] = Field(default_factory=list)
    hidden_skills: list[HiddenSkillItem] = Field(default_factory=list)
    ai_explanation: AIExplanation
    hitl_verified: bool = False
    hitl_summary: Optional[str] = None
    analysis_mode: Literal["gemini_ai", "demo_heuristic"]
    mode_notice: str


# ---------------------------------------------------------------------------
# Resume Improvement Studio (Truth Guard)
# ---------------------------------------------------------------------------
class ResumeImproveRequest(BaseModel):
    resume_id: Optional[str] = None
    bullets: Optional[list[str]] = Field(default=None, max_length=30)
    target_role: str = Field(default="", max_length=160)
    target_skills: list[str] = Field(default_factory=list)


class ImprovementSuggestion(BaseModel):
    id: str
    section: str
    issue: str
    original: str
    improved: str
    explanation: str
    evidence: str
    missing_evidence_note: str
    keywords_added: list[str] = Field(default_factory=list)
    truth_guard_verified: bool = True
    status: Literal["pending", "accepted", "edited", "rejected"] = "pending"


class ResumeImproveResponse(BaseModel):
    suggestions: list[ImprovementSuggestion] = Field(default_factory=list)
    truth_guard_notice: str = (
        "Resume Truth Guard: No experience, certifications, projects, skills, or metrics "
        "were invented. Verify all edits against your factual work before adding to your resume."
    )
    analysis_mode: Literal["gemini_ai", "demo_heuristic"]
    mode_notice: str


# ---------------------------------------------------------------------------
# Personalized Learning Roadmap
# ---------------------------------------------------------------------------
class RoadmapGenerateRequest(BaseModel):
    match_id: Optional[str] = None
    missing_skills: list[str] = Field(default_factory=list)
    partial_skills: list[str] = Field(default_factory=list)
    target_role: str = Field(default="Target Role", max_length=160)


class ResourceLink(BaseModel):
    label: str
    url: str


class RoadmapTask(BaseModel):
    id: str
    horizon: Literal["7-day", "15-day", "30-day"]
    skill: str
    title: str
    description: str
    duration: str
    priority: Literal["High", "Medium", "Low"]
    completed: bool = False
    resources: list[ResourceLink] = Field(default_factory=list)


class RoadmapGenerateResponse(BaseModel):
    target_role: str
    tasks: list[RoadmapTask] = Field(default_factory=list)
    analysis_mode: Literal["gemini_ai", "demo_heuristic"]
    mode_notice: str


# ---------------------------------------------------------------------------
# Feedback / Confirmation (Hidden Skills, Suggestions, HITL Verification)
# ---------------------------------------------------------------------------
class FeedbackConfirmRequest(BaseModel):
    item_type: Literal["hidden_skill", "improvement_suggestion", "skill_verification"]
    item_id: str = Field(..., min_length=1, max_length=120)
    action: Literal["confirm", "approve", "edit", "reject", "accept"]
    user_note: Optional[str] = Field(default="", max_length=2000)
    edited_text: Optional[str] = Field(default=None, max_length=4000)


class FeedbackConfirmResponse(BaseModel):
    item_type: str
    item_id: str
    status: str
    user_note: str = ""
    edited_text: Optional[str] = None
    updated_at: str
    message: str


# ---------------------------------------------------------------------------
# Project Finisher Studio (Complete Paused Resume Projects)
# ---------------------------------------------------------------------------
class ProjectCompleteRequest(BaseModel):
    project_title: str = Field(..., min_length=2, max_length=160)
    current_description: str = Field(..., min_length=15, max_length=4000)
    where_stopped: Optional[str] = Field(default="", max_length=1000)
    target_role: Optional[str] = Field(default="", max_length=160)
    tech_stack: list[str] = Field(default_factory=list)


class ProjectMilestone(BaseModel):
    id: str
    phase: Literal["Finish Core", "Make It Reliable", "Package & Showcase"]
    title: str
    description: str
    deliverable: str
    estimated_hours: str
    priority: Literal["High", "Medium", "Low"]
    completed: bool = False


class ProjectShowcaseBullet(BaseModel):
    bullet_template: str
    unlock_requirement: str
    truth_guard_note: str


class ProjectCompleteResponse(BaseModel):
    id: str
    project_title: str
    current_stage: str
    estimated_completion_pct: int = Field(..., ge=0, le=100)
    missing_pillars: list[str] = Field(default_factory=list)
    milestones: list[ProjectMilestone] = Field(default_factory=list)
    folder_structure: str
    readme_template: str
    showcase_bullets: list[ProjectShowcaseBullet] = Field(default_factory=list)
    truth_guard_notice: str = (
        "Resume Truth Guard: These showcase bullets are LOCKED drafts. Only add a bullet "
        "to your resume after you complete the work and replace any [placeholder] with your real verified results."
    )
    analysis_mode: Literal["gemini_ai", "demo_heuristic"]
    mode_notice: str


# ---------------------------------------------------------------------------
# Human-in-the-Loop (HITL) Skill Verification
# ---------------------------------------------------------------------------
class SkillVerificationRequest(BaseModel):
    resume_id: Optional[str] = None
    resume_text: Optional[str] = Field(default=None, max_length=100_000)
    job_title: Optional[str] = Field(default="", max_length=160)
    company: Optional[str] = Field(default="", max_length=160)
    job_description: Optional[str] = Field(default="", max_length=50_000)


class SkillVerificationItem(BaseModel):
    id: str
    skill: str
    issue_type: Literal[
        "unlisted_in_skills",
        "unverified_in_experience",
        "ai_inferred",
        "jd_gap_check",
    ]
    severity: Literal["High", "Medium", "Low"] = "Medium"
    in_skills_section: bool = False
    in_projects_or_experience: bool = False
    source_section: str
    evidence: str
    ai_recommendation: str
    suggested_action: str
    status: Literal["pending", "approved", "edited", "rejected"] = "pending"
    edited_skill: str = ""
    user_note: str = ""


class SkillVerificationResponse(BaseModel):
    verification_id: str
    resume_id: Optional[str] = None
    resume_name: str
    needs_verification: bool
    summary: str
    listed_skills: list[str] = Field(default_factory=list)
    evidenced_skills: list[str] = Field(default_factory=list)
    consistent_skills: list[str] = Field(default_factory=list)
    section_warnings: list[str] = Field(default_factory=list)
    items: list[SkillVerificationItem] = Field(default_factory=list)
    analysis_mode: Literal["gemini_ai", "demo_heuristic"]
    mode_notice: str


class SkillVerificationDecision(BaseModel):
    item_id: str = Field(..., min_length=1, max_length=120)
    status: Literal["approved", "edited", "rejected", "pending"]
    edited_skill: Optional[str] = Field(default="", max_length=160)
    user_note: Optional[str] = Field(default="", max_length=2000)


class SkillVerificationConfirmRequest(BaseModel):
    verification_id: str = Field(..., min_length=1, max_length=120)
    decisions: list[SkillVerificationDecision] = Field(default_factory=list)


class SkillVerificationConfirmResponse(BaseModel):
    verification_id: str
    status: Literal["confirmed"] = "confirmed"
    approved_count: int
    edited_count: int
    rejected_count: int
    verified_skills_context: VerifiedSkillsContext
    updated_at: str
    message: str
