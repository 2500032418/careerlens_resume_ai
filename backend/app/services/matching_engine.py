import re
import uuid
from datetime import datetime, timezone

from app.config import settings
from app.schemas.models import (
    AIExplanation,
    ExperienceRelevanceItem,
    HiddenSkillItem,
    ImprovementSuggestion,
    MatchAnalyzeResponse,
    ProjectCompleteResponse,
    ProjectMilestone,
    ProjectShowcaseBullet,
    RequirementComparisonRow,
    ResourceLink,
    RoadmapGenerateResponse,
    RoadmapTask,
    ScoreBreakdown,
    SkillBuckets,
    SkillEvidenceItem,
    VerifiedSkillsContext,
)
from app.services.document_parser import extract_bullets, split_sections
from app.services.job_analyzer import SKILL_CATALOG, analyze_job_description, find_skills_in_text

# Transferable relationships used to avoid blindly flagging related skills as missing
TRANSFERABLE_MAP: dict[str, list[str]] = {
    "PostgreSQL": ["MySQL", "SQL", "MongoDB"],
    "MySQL": ["PostgreSQL", "SQL"],
    "FastAPI": ["Flask", "Django", "REST API"],
    "Flask": ["FastAPI", "Django", "REST API"],
    "Django": ["FastAPI", "Flask", "REST API"],
    "REST API": ["FastAPI", "Flask", "Django", "GraphQL"],
    "PyTorch": ["TensorFlow", "Scikit-learn", "Machine Learning"],
    "TensorFlow": ["PyTorch", "Scikit-learn", "Machine Learning"],
    "Feature Engineering": ["pandas", "Data Preprocessing", "Scikit-learn", "Machine Learning"],
    "Data Preprocessing": ["pandas", "NumPy", "SQL"],
    "Model Evaluation": ["Scikit-learn", "Machine Learning"],
    "Power BI": ["Tableau", "React", "pandas"],
    "Tableau": ["Power BI", "React", "pandas"],
    "AWS": ["GCP", "Azure"],
    "GCP": ["AWS", "Azure"],
    "Azure": ["AWS", "GCP"],
    "CI/CD": ["Git", "GitHub Actions"],
    "GitHub Actions": ["Git", "CI/CD"],
    "MLflow": ["Machine Learning", "Scikit-learn"],
}

# Hidden skill inference rules triggered by project context phrases
HIDDEN_SKILL_RULES = [
    (
        "Data Cleaning & Preprocessing",
        r"\b(dataset|csv|missing values|cleaned|preprocessed|raw data|tabular)\b",
        "Working directly with raw datasets or CSV files typically involves cleaning, normalization, and preparing records before modeling or reporting.",
    ),
    (
        "Feature Engineering",
        r"\b(prediction|predict|classifier|regression|model|scikit-learn|features?)\b",
        "Building predictive models generally requires selecting, encoding, or transforming input attributes for the algorithm.",
    ),
    (
        "Relational Data Modeling",
        r"\b(schema|tables?|joins?|foreign key|normalized|postgresql|mysql|database)\b",
        "Designing multi-table databases indicates structured schema modeling beyond basic querying.",
    ),
    (
        "REST API Integration & Validation",
        r"\b(endpoints?|routes?|fastapi|flask|rest api|backend|json api)\b",
        "Exposing or consuming structured API routes demonstrates request/response contract handling useful for production services.",
    ),
    (
        "Cross-functional Presentation",
        r"\b(presented|judges|hackathon|stakeholders?|demoed|dashboard)\b",
        "Building dashboards or presenting hackathon work demonstrates translating technical outputs for non-technical audiences.",
    ),
]

ACTION_VERB_UPGRADES = [
    (r"^made\b", "Developed"),
    (r"^worked on\b", "Built"),
    (r"^helped\b", "Collaborated to"),
    (r"^did\b", "Executed"),
    (r"^created\b", "Engineered"),
    (r"^used\b", "Applied"),
]

LEARNING_RESOURCES: dict[str, list[ResourceLink]] = {
    "Docker": [ResourceLink(label="Docker Get Started", url="https://docs.docker.com/get-started/")],
    "FastAPI": [ResourceLink(label="FastAPI Official Tutorial", url="https://fastapi.tiangolo.com/tutorial/")],
    "pytest": [ResourceLink(label="pytest Documentation", url="https://docs.pytest.org/")],
    "CI/CD": [ResourceLink(label="GitHub Actions Python Guide", url="https://docs.github.com/en/actions")],
    "GitHub Actions": [ResourceLink(label="GitHub Actions Docs", url="https://docs.github.com/en/actions")],
    "MLflow": [ResourceLink(label="MLflow Quickstart", url="https://mlflow.org/docs/latest/getting-started/index.html")],
    "Model Evaluation": [ResourceLink(label="Scikit-learn Model Evaluation", url="https://scikit-learn.org/stable/modules/model_evaluation.html")],
    "SQL": [ResourceLink(label="PostgreSQL Tutorial", url="https://www.postgresql.org/docs/current/tutorial.html")],
    "Git": [ResourceLink(label="GitHub Pull Requests Guide", url="https://docs.github.com/en/pull-requests")],
}


def _find_evidence_snippet(text: str, skill: str) -> str:
    """Return the first line containing the skill as traceable source evidence."""
    pattern = re.compile(re.escape(skill), re.IGNORECASE)
    for line in text.splitlines():
        clean = line.strip()
        if clean and pattern.search(clean):
            return clean[:200]
    return f"Skill keyword '{skill}' detected in resume text."


def _count_occurrences(text: str, skill: str) -> int:
    return len(re.findall(re.escape(skill), text, re.IGNORECASE))


def _discover_hidden_skills(resume_text: str, explicit_skills: list[str]) -> list[HiddenSkillItem]:
    """Infer potentially demonstrated skills from project/experience context (always pending user confirmation)."""
    explicit_lower = {s.lower() for s in explicit_skills}
    inferred: list[HiddenSkillItem] = []

    for idx, (skill_name, pattern, relevance) in enumerate(HIDDEN_SKILL_RULES, start=1):
        if skill_name.lower() in explicit_lower:
            continue
        for line in resume_text.splitlines():
            clean = line.strip()
            if len(clean) >= 20 and re.search(pattern, clean, re.IGNORECASE):
                inferred.append(
                    HiddenSkillItem(
                        id=f"hs-{idx:02d}-{uuid.uuid4().hex[:6]}",
                        skill=skill_name,
                        source_project="Extracted Resume Content",
                        evidence=f'"{clean[:220]}"',
                        relevance=relevance,
                        confidence="Medium",
                        ai_inferred=True,
                        status="pending",
                        user_note="",
                    )
                )
                break
    return inferred


def run_match_analysis(
    resume_id: str | None,
    resume_name: str,
    resume_text: str,
    job_title: str,
    company: str,
    job_description: str,
    verified_skills_context: VerifiedSkillsContext | None = None,
) -> MatchAnalyzeResponse:
    """
    Context-aware heuristic matcher with optional HITL verified_skills_context.
    Produces strict Pydantic-validated JSON with weighted 35/25/20/10/10 scoring,
    evidence snippets, hidden skill candidates, and explicit mode notice.
    """
    job_info = analyze_job_description(job_title, company, job_description)
    sections = split_sections(resume_text)
    explicit_resume_skills = find_skills_in_text(resume_text)

    approved_lower = {
        s.strip().lower(): s.strip()
        for s in (verified_skills_context.approved_skills if verified_skills_context else [])
        if s.strip()
    }
    rejected_lower = {
        s.strip().lower()
        for s in (verified_skills_context.rejected_skills if verified_skills_context else [])
        if s.strip()
    }
    human_notes_lower = {
        k.strip().lower(): v.strip()
        for k, v in (verified_skills_context.human_notes if verified_skills_context else {}).items()
        if k.strip() and v.strip()
    }

    resume_skill_set = {s for s in explicit_resume_skills if s.lower() not in rejected_lower}
    for original_name in approved_lower.values():
        resume_skill_set.add(original_name)

    projects_text = sections.get("projects", "")
    experience_text = sections.get("experience", "")
    education_text = sections.get("education", "")

    all_jd_skills = list(dict.fromkeys(job_info.mandatory_skills + job_info.preferred_skills))
    if not all_jd_skills:
        all_jd_skills = list(resume_skill_set)[:6] or ["Python", "SQL", "Git"]

    strong: list[SkillEvidenceItem] = []
    partial: list[SkillEvidenceItem] = []
    transferable: list[SkillEvidenceItem] = []
    missing: list[SkillEvidenceItem] = []
    comparison: list[RequirementComparisonRow] = []

    for skill in all_jd_skills:
        is_mandatory = skill in job_info.mandatory_skills
        req_type = "Mandatory" if is_mandatory else "Preferred"
        skill_key = skill.lower()

        # Respect explicit human rejection first
        if skill_key in rejected_lower:
            missing.append(
                SkillEvidenceItem(
                    name=skill,
                    priority="High" if is_mandatory else "Medium",
                    evidence="Marked as rejected / not verified during HITL Skill Verification.",
                )
            )
            comparison.append(
                RequirementComparisonRow(
                    requirement=f"{skill} experience",
                    type=req_type,
                    evidence="Rejected during HITL verification",
                    status="Missing",
                    explanation="Excluded from verified skills based on your review.",
                )
            )
            continue

        # Check explicit human approval/edit (takes precedence over automated miss)
        if skill_key in approved_lower and skill not in explicit_resume_skills:
            note = human_notes_lower.get(skill_key)
            evidence_text = (
                f"Candidate-verified during HITL review: {note}"
                if note
                else "Approved by candidate during HITL Skill Verification (consider adding factual proof to resume)."
            )
            target_bucket = strong if note else partial
            target_bucket.append(
                SkillEvidenceItem(
                    name=skill,
                    confidence=85 if note else 72,
                    evidence=evidence_text,
                )
            )
            comparison.append(
                RequirementComparisonRow(
                    requirement=f"{skill} proficiency",
                    type=req_type,
                    evidence=evidence_text,
                    status="Strong Match" if note else "Partial Match",
                    explanation=(
                        "Verified by you in HITL Skill Verification. "
                        + ("Factual note attached." if note else "Add project evidence on your resume to strengthen.")
                    ),
                )
            )
            continue

        if skill in resume_skill_set:
            occurrences = _count_occurrences(resume_text, skill)
            in_proj_or_exp = bool(
                re.search(re.escape(skill), f"{projects_text}\n{experience_text}", re.IGNORECASE)
            )
            evidence = _find_evidence_snippet(resume_text, skill)
            note = human_notes_lower.get(skill_key)
            if note:
                evidence = f"{evidence} (HITL verified: {note})"

            if occurrences >= 2 or in_proj_or_exp or skill_key in approved_lower:
                strong.append(
                    SkillEvidenceItem(
                        name=skill,
                        confidence=min(95, 78 + occurrences * 5),
                        evidence=evidence,
                    )
                )
                comparison.append(
                    RequirementComparisonRow(
                        requirement=f"{skill} proficiency",
                        type=req_type,
                        evidence=evidence,
                        status="Strong Match",
                        explanation=(
                            f"{skill} is supported by resume evidence"
                            + (" and confirmed in HITL review." if skill_key in approved_lower else " in applied context.")
                        ),
                    )
                )
            else:
                partial.append(
                    SkillEvidenceItem(
                        name=skill,
                        confidence=62,
                        evidence=evidence,
                    )
                )
                comparison.append(
                    RequirementComparisonRow(
                        requirement=f"{skill} proficiency",
                        type=req_type,
                        evidence=evidence,
                        status="Partial Match",
                        explanation=(
                            f"{skill} is mentioned, but project/experience evidence is limited. "
                            "Add factual context showing how you applied it."
                        ),
                    )
                )
            continue

        # Check transferable skills before marking missing
        related = [r for r in TRANSFERABLE_MAP.get(skill, []) if r in resume_skill_set]
        if related:
            rel_str = ", ".join(related)
            evidence = _find_evidence_snippet(resume_text, related[0])
            transferable.append(
                SkillEvidenceItem(
                    name=skill,
                    confidence=66,
                    evidence=f"Related skill evidenced ({rel_str}): {evidence}",
                )
            )
            comparison.append(
                RequirementComparisonRow(
                    requirement=f"{skill} experience",
                    type=req_type,
                    evidence=f"Related: {rel_str}",
                    status="Transferable",
                    explanation=(
                        f"{skill} is not explicitly listed, but your experience with {rel_str} "
                        "demonstrates closely related foundational ability."
                    ),
                )
            )
        else:
            missing.append(
                SkillEvidenceItem(
                    name=skill,
                    priority="High" if is_mandatory else "Medium",
                    evidence="No supporting evidence found in uploaded resume text.",
                )
            )
            comparison.append(
                RequirementComparisonRow(
                    requirement=f"{skill} experience",
                    type=req_type,
                    evidence="No supporting evidence found",
                    status="Missing",
                    explanation="Not evidenced directly or via related skills in your current resume.",
                )
            )

    # Calculate weighted prototype score (35 / 25 / 20 / 10 / 10)
    total_jd = max(1, len(all_jd_skills))
    tech_score = int(
        round(
            min(
                100,
                ((len(strong) * 1.0 + len(partial) * 0.6 + len(transferable) * 0.5) / total_jd) * 100,
            )
        )
    )
    proj_score = 78 if projects_text else (62 if len(resume_text) > 250 else 45)
    exp_score = 76 if experience_text else 52
    edu_score = 88 if education_text or re.search(r"\b(b\.?tech|b\.?sc|bachelor|master|m\.?sc|degree|university)\b", resume_text, re.IGNORECASE) else 60
    jd_tools = [s for s in all_jd_skills if SKILL_CATALOG.get(s) == "Tool"]
    matched_tools = [s for s in jd_tools if s in resume_skill_set]
    tools_score = int(round((len(matched_tools) / len(jd_tools)) * 100)) if jd_tools else max(60, tech_score)

    weights = settings.SCORING_WEIGHTS
    overall = int(
        round(
            (tech_score * weights["technical_skills"]
             + proj_score * weights["project_relevance"]
             + exp_score * weights["experience_relevance"]
             + edu_score * weights["education"]
             + tools_score * weights["tools"]) / 100
        )
    )

    exp_items: list[ExperienceRelevanceItem] = []
    if projects_text:
        exp_items.append(
            ExperienceRelevanceItem(
                title="Projects Section",
                type="Projects",
                relevance="High" if proj_score >= 75 else "Moderate",
                score=proj_score,
                analysis="Extracted project descriptions provide applied evidence toward the target role.",
                gap="Specify your individual ownership, validation steps, and factual outcomes.",
            )
        )
    if experience_text:
        exp_items.append(
            ExperienceRelevanceItem(
                title="Experience / Internships Section",
                type="Experience",
                relevance="High" if exp_score >= 75 else "Moderate",
                score=exp_score,
                analysis="Extracted work/internship details demonstrate engineering habits and team collaboration.",
                gap="Tie bullet points more directly to the mandatory requirements in the job description.",
            )
        )
    if not exp_items:
        exp_items.append(
            ExperienceRelevanceItem(
                title="Resume Body Content",
                type="General",
                relevance="Moderate",
                score=max(50, proj_score),
                analysis="Sections were not labeled with standard headers, so relevance was scored from overall resume text.",
                gap="Add clear 'Projects' and 'Experience' headings for stronger ATS and human scanability.",
            )
        )

    hidden_skills = _discover_hidden_skills(resume_text, explicit_resume_skills)

    explanation = AIExplanation(
        good_fit=[
            f"Direct evidence found for {len(strong)} target skill(s): "
            + (", ".join(s.name for s in strong[:5]) if strong else "core transferable fundamentals.")
        ],
        needs_improvement=(
            [f"Add demonstrable evidence or hands-on projects for: {', '.join(m.name for m in missing[:4])}."]
            if missing
            else ["Continue deepening applied project documentation for preferred skills."]
        ),
        insufficiently_demonstrated=(
            [f"Listed without strong applied context: {', '.join(p.name for p in partial[:4])}."]
            if partial
            else ["Most listed skills have at least basic supporting context."]
        ),
        poorly_communicated=[
            "Review any AI-inferred Hidden Skills below—confirm only skills you genuinely performed so your resume reflects your true capabilities.",
            "Replace vague verbs like 'Worked on' or 'Made' with factual action verbs grounded in your real tasks.",
        ],
    )

    mode = "gemini_ai" if settings.is_gemini_configured else "demo_heuristic"
    notice = (
        "Phase 2 heuristic matching active (structured text & skill-evidence engine). "
        "Connect GEMINI_API_KEY in Phase 3 for full semantic Gemini reasoning."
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
        job_title=job_info.job_title,
        company=job_info.company,
        date=datetime.now(timezone.utc).date().isoformat(),
        resume_id=resume_id,
        resume_name=resume_name,
        overall_score=max(0, min(100, overall)),
        scoring_weights=dict(weights),
        score_breakdown=ScoreBreakdown(
            technical_skills=tech_score,
            project_relevance=proj_score,
            experience_relevance=exp_score,
            education=edu_score,
            tools=tools_score,
        ),
        skills=SkillBuckets(
            strong=strong,
            partial=partial,
            transferable=transferable,
            missing=missing,
        ),
        experience_relevance=exp_items,
        requirements_comparison=comparison,
        hidden_skills=hidden_skills,
        ai_explanation=explanation,
        hitl_verified=hitl_verified,
        hitl_summary=hitl_summary,
        analysis_mode=mode,
        mode_notice=notice,
    )


def generate_improvements(
    resume_text: str,
    provided_bullets: list[str] | None,
    target_role: str,
    target_skills: list[str],
) -> tuple[list[ImprovementSuggestion], str, str]:
    """
    Generate Truth Guard-safe bullet rewrites without inventing skills, metrics, or projects.
    """
    bullets = [b.strip() for b in (provided_bullets or []) if b.strip()]
    if not bullets and resume_text:
        bullets = extract_bullets(resume_text)[:6]

    suggestions: list[ImprovementSuggestion] = []
    for idx, original in enumerate(bullets, start=1):
        improved = original
        issue = "Clarity & Action-Verb Opportunity"
        changes: list[str] = []

        for pattern, replacement in ACTION_VERB_UPGRADES:
            new_text, count = re.subn(pattern, replacement, improved, flags=re.IGNORECASE)
            if count > 0:
                improved = new_text
                changes.append(f"stronger opening verb ('{replacement}')")
                issue = "Weak Opening Verb"
                break

        if improved == original:
            improved = original.rstrip(".") + "."
            changes.append("standardized punctuation and readability")

        if not improved.endswith("."):
            improved += "."

        found_skills = [s for s in target_skills if re.search(re.escape(s), original, re.IGNORECASE)]
        suggestions.append(
            ImprovementSuggestion(
                id=f"imp-{idx:02d}-{uuid.uuid4().hex[:5]}",
                section=f"Resume Bullet #{idx}" + (f" ({target_role})" if target_role else ""),
                issue=issue,
                original=original,
                improved=improved,
                explanation=(
                    f"Applied {', '.join(changes)} while strictly preserving your original facts. "
                    "No metrics, tools, or achievements were fabricated."
                ),
                evidence=f"Directly grounded in source line: \"{original[:180]}\"",
                missing_evidence_note=(
                    "Consider adding your factual validation method, specific responsibility, or verified outcome only if confirmed by your own work."
                ),
                keywords_added=found_skills,
                truth_guard_verified=True,
                status="pending",
            )
        )

    mode = "gemini_ai" if settings.is_gemini_configured else "demo_heuristic"
    notice = (
        "Phase 2 Truth Guard heuristic mode active (preserves original facts strictly). "
        "Connect GEMINI_API_KEY in Phase 3 for richer context-aware phrasing."
    )
    return suggestions, mode, notice


def generate_learning_roadmap(
    target_role: str,
    missing_skills: list[str],
    partial_skills: list[str],
) -> RoadmapGenerateResponse:
    """Create a 7-day / 15-day / 30-day learning roadmap from identified skill gaps."""
    tasks: list[RoadmapTask] = []

    partial_clean = list(dict.fromkeys(s.strip() for s in partial_skills if s.strip()))
    missing_clean = list(dict.fromkeys(s.strip() for s in missing_skills if s.strip()))

    # 7-day: strengthen partially demonstrated skills first (quickest ROI)
    seven_day_skills = partial_clean[:3] or missing_clean[:2] or ["Resume Evidence Documentation"]
    for idx, skill in enumerate(seven_day_skills, start=1):
        tasks.append(
            RoadmapTask(
                id=f"rm-7d-{idx}",
                horizon="7-day",
                skill=skill,
                title=f"Strengthen resume evidence for {skill}",
                description=(
                    f"Revisit one existing project and document where and how you applied {skill}. "
                    "Add clean README notes and factual verification steps."
                ),
                duration="2–3 hours",
                priority="High" if idx == 1 else "Medium",
                completed=False,
                resources=LEARNING_RESOURCES.get(skill, []),
            )
        )

    # 15-day: hands-on mini projects for missing skills
    fifteen_day_skills = missing_clean[:3] or ["Automated Testing", "API Validation"]
    for idx, skill in enumerate(fifteen_day_skills, start=1):
        tasks.append(
            RoadmapTask(
                id=f"rm-15d-{idx}",
                horizon="15-day",
                skill=skill,
                title=f"Build a focused mini-exercise using {skill}",
                description=(
                    f"Integrate {skill} into a small standalone demo aligned with {target_role}. "
                    "Commit the working code with clear setup instructions."
                ),
                duration="4–5 hours",
                priority="High",
                completed=False,
                resources=LEARNING_RESOURCES.get(skill, []),
            )
        )

    # 30-day: portfolio integration and deployment readiness
    capstone_skill = missing_clean[0] if missing_clean else "End-to-End Portfolio"
    tasks.append(
        RoadmapTask(
            id="rm-30d-1",
            horizon="30-day",
            skill=capstone_skill,
            title=f"Ship a portfolio-ready project targeting {target_role}",
            description=(
                "Combine your core skills with newly practiced gaps into one clean, documented repository "
                "with tests, reproducible setup, and clear architecture notes."
            ),
            duration="8–10 hours",
            priority="High",
            completed=False,
            resources=LEARNING_RESOURCES.get(capstone_skill, []),
        )
    )

    mode = "gemini_ai" if settings.is_gemini_configured else "demo_heuristic"
    notice = (
        "Phase 2 structured roadmap generated from skill gaps. "
        "Connect GEMINI_API_KEY in Phase 3 for role-specific curriculum personalization."
    )

    return RoadmapGenerateResponse(
        target_role=target_role or "Target Role",
        tasks=tasks,
        analysis_mode=mode,
        mode_notice=notice,
    )


def generate_project_completion_blueprint(
    project_title: str,
    current_description: str,
    where_stopped: str = "",
    target_role: str = "",
    tech_stack: list[str] | None = None,
) -> ProjectCompleteResponse:
    """
    Phase 2/4 heuristic blueprint for turning an incomplete/paused resume project
    into a portfolio-ready showcase project with Truth Guard-locked resume bullets.
    """
    combined = f"{project_title} {current_description} {where_stopped} {' '.join(tech_stack or [])}".lower()
    is_ml = any(k in combined for k in ("ml", "machine learning", "predict", "model", "dataset", "sklearn", "scikit", "pytorch", "tensorflow"))
    has_tests = any(k in combined for k in ("pytest", "unit test", "testing", "jest", "vitest"))
    has_deploy = any(k in combined for k in ("deploy", "docker", "render", "vercel", "aws", "gcp", "live link"))
    has_api = any(k in combined for k in ("api", "fastapi", "flask", "express", "backend", "endpoint"))
    has_readme = "readme" in combined or "documentation" in combined

    slug = re.sub(r"[^a-z0-9]+", "-", project_title.lower()).strip("-") or "my-project"
    stack_label = ", ".join(tech_stack) if tech_stack else ("Python, pandas, scikit-learn, FastAPI" if is_ml else "Git, Automated Testing, Deployment")

    missing_pillars: list[str] = []
    if is_ml and not has_api:
        missing_pillars.append("Inference API / UI Demo")
    if not has_tests:
        missing_pillars.append("Automated Testing")
    if not has_deploy:
        missing_pillars.append("Live Deployment & Reproducibility")
    if not has_readme:
        missing_pillars.append("Portfolio README & Architecture")
    if not missing_pillars:
        missing_pillars.append("Error Handling & Case Study Metrics")

    pct = 35
    if has_api:
        pct += 15
    if has_tests:
        pct += 15
    if has_deploy:
        pct += 20
    if has_readme:
        pct += 10
    pct = min(80, pct)

    milestones = [
        ProjectMilestone(
            id=f"pm-01-{uuid.uuid4().hex[:5]}",
            phase="Finish Core",
            title="Refactor core logic into clean, reusable modules",
            description=(
                "Move experimental code (or notebook cells) out of one monolithic file into well-named modules "
                "with typed inputs, error handling, and a reproducible configuration file."
            ),
            deliverable="Clean `src/` module + pinned dependency list",
            estimated_hours="3–4 hrs",
            priority="High",
            completed=False,
        ),
        ProjectMilestone(
            id=f"pm-02-{uuid.uuid4().hex[:5]}",
            phase="Finish Core",
            title=(
                "Add rigorous evaluation metrics & baseline comparison"
                if is_ml
                else "Add a user-facing demo flow (UI or CLI/API)"
            ),
            description=(
                "Record a simple baseline alongside your main model using precision/recall/F1 or RMSE and save a confusion matrix / chart."
                if is_ml
                else f"Complete the main end-to-end user journey for {project_title} including loading, empty, and validation error states."
            ),
            deliverable="Saved evaluation report/chart or working end-to-end flow",
            estimated_hours="3–5 hrs",
            priority="High",
            completed=False,
        ),
        ProjectMilestone(
            id=f"pm-03-{uuid.uuid4().hex[:5]}",
            phase="Make It Reliable",
            title="Write automated tests for core paths and edge cases",
            description=(
                "Add at least 5–8 tests covering valid inputs, malformed/missing values, and expected outputs "
                "so recruiters can verify reliability at a glance."
            ),
            deliverable="`tests/` directory passing with `pytest` or test runner",
            estimated_hours="2–3 hrs",
            priority="High",
            completed=False,
        ),
        ProjectMilestone(
            id=f"pm-04-{uuid.uuid4().hex[:5]}",
            phase="Make It Reliable",
            title="Add reproducibility config (`.env.example` / Dockerfile)",
            description=(
                "Document environment variables safely and ensure anyone can clone and run the project in under 3 commands."
            ),
            deliverable="Verified local setup instructions (+ optional Dockerfile)",
            estimated_hours="2–3 hrs",
            priority="Medium",
            completed=False,
        ),
        ProjectMilestone(
            id=f"pm-05-{uuid.uuid4().hex[:5]}",
            phase="Package & Showcase",
            title="Deploy a live preview or record a 60-second demo",
            description=(
                "Host the backend on Render/Railway and frontend on Vercel (or record a crisp walkthrough GIF/video if hosting costs apply)."
            ),
            deliverable="Live demo URL or 60s demo GIF in repo",
            estimated_hours="3–4 hrs",
            priority="High",
            completed=False,
        ),
        ProjectMilestone(
            id=f"pm-06-{uuid.uuid4().hex[:5]}",
            phase="Package & Showcase",
            title="Publish a crisp portfolio README with verified results",
            description=(
                "Fill in the problem statement, architecture diagram, setup commands, screenshots, and honest limitations."
            ),
            deliverable="Complete `README.md` pushed to GitHub",
            estimated_hours="1–2 hrs",
            priority="Medium",
            completed=False,
        ),
    ]

    if is_ml:
        folder_structure = (
            f"{slug}/\n"
            "├── data/                  # Sample or schema README (never commit secrets)\n"
            "├── notebooks/             # Exploration & evaluation charts\n"
            "├── src/\n"
            "│   ├── preprocess.py      # Data cleaning & feature pipeline\n"
            "│   ├── train.py           # Reproducible training & metric logging\n"
            "│   └── predict.py         # Clean inference helper\n"
            "├── app/main.py            # FastAPI inference endpoint\n"
            "├── tests/test_pipeline.py # Unit & API validation tests\n"
            "├── Dockerfile\n"
            "├── requirements.txt\n"
            "└── README.md"
        )
    else:
        folder_structure = (
            f"{slug}/\n"
            "├── src/                   # Modular application code\n"
            "├── tests/                 # Automated unit & integration tests\n"
            "├── docs/                  # Architecture diagram & screenshots\n"
            "├── .env.example           # Safe environment variable template\n"
            "├── .gitignore\n"
            "└── README.md"
        )

    readme_template = (
        f"# {project_title}\n\n"
        f"> Target Role Alignment: {target_role or 'Software / Data Engineering'}\n\n"
        "## Problem Statement\n"
        "[Describe in 2 sentences the problem this project solves and who benefits.]\n\n"
        "## What I Built\n"
        f"{current_description.strip()}\n\n"
        "## Tech Stack\n"
        f"- {stack_label}\n\n"
        "## Quick Start\n"
        "```bash\n"
        f"git clone https://github.com/<your-username>/{slug}.git\n"
        f"cd {slug}\n"
        "# Add install & run commands here\n"
        "```\n\n"
        "## Verification & Results\n"
        "- Tests: `[paste test command & actual pass count]`\n"
        "- Evaluation / Key Result: `[paste only real measured results]`\n"
        "- Live Demo / Screenshots: `[add link or image]`\n\n"
        "## What I Learned & Next Steps\n"
        "- [Add 2 honest trade-offs or limitations discovered while finishing this project]"
    )

    showcase_bullets = [
        ProjectShowcaseBullet(
            bullet_template=(
                f"Completed and modularized {project_title} using {stack_label}, "
                "organizing the workflow into reusable components with clear input validation."
            ),
            unlock_requirement="Complete 'Finish Core' milestones first.",
            truth_guard_note="Do not paste until code is actually refactored out of draft/notebook form.",
        ),
        ProjectShowcaseBullet(
            bullet_template=(
                f"Verified {project_title} reliability with [X] automated tests covering core workflows "
                "and edge cases, achieving [your actual measured metric]."
            ),
            unlock_requirement="Complete 'Make It Reliable' milestones and record real numbers.",
            truth_guard_note="Replace [X] and [metric] ONLY with real outputs you personally measured.",
        ),
        ProjectShowcaseBullet(
            bullet_template=(
                f"Packaged and showcased {project_title} with reproducible setup documentation, "
                "architecture notes, and a [live demo / 60-second walkthrough]."
            ),
            unlock_requirement="Complete 'Package & Showcase' milestones.",
            truth_guard_note="Include a live link only when deployed and reachable by recruiters.",
        ),
    ]

    return ProjectCompleteResponse(
        id=f"proj-{uuid.uuid4().hex[:10]}",
        project_title=project_title.strip(),
        current_stage="In Progress / Partially Evidenced",
        estimated_completion_pct=pct,
        missing_pillars=missing_pillars,
        milestones=milestones,
        folder_structure=folder_structure,
        readme_template=readme_template,
        showcase_bullets=showcase_bullets,
        analysis_mode="demo_heuristic",
        mode_notice=(
            "Generated with structured Project Finisher blueprint engine. "
            "Connect a valid GEMINI_API_KEY for custom AI project mentoring."
        ),
    )
