import re
import uuid
from app.config import settings
from app.schemas.models import JobAnalyzeResponse, JobRequirementItem

# Canonical skill catalog for Phase 2 heuristic extraction (replaced/augmented by Gemini in Phase 3)
SKILL_CATALOG: dict[str, str] = {
    "Python": "Technical Skill",
    "JavaScript": "Technical Skill",
    "TypeScript": "Technical Skill",
    "Java": "Technical Skill",
    "C++": "Technical Skill",
    "React": "Technical Skill",
    "Node.js": "Technical Skill",
    "FastAPI": "Technical Skill",
    "Django": "Technical Skill",
    "Flask": "Technical Skill",
    "SQL": "Technical Skill",
    "PostgreSQL": "Tool",
    "MySQL": "Tool",
    "MongoDB": "Tool",
    "Redis": "Tool",
    "Supabase": "Tool",
    "Docker": "Tool",
    "Kubernetes": "Tool",
    "Git": "Tool",
    "GitHub Actions": "Tool",
    "CI/CD": "Tool",
    "AWS": "Tool",
    "GCP": "Tool",
    "Azure": "Tool",
    "Machine Learning": "Technical Skill",
    "Deep Learning": "Technical Skill",
    "Scikit-learn": "Tool",
    "PyTorch": "Tool",
    "TensorFlow": "Tool",
    "pandas": "Tool",
    "NumPy": "Tool",
    "NLP": "Technical Skill",
    "LLM": "Technical Skill",
    "MLflow": "Tool",
    "REST API": "Technical Skill",
    "GraphQL": "Technical Skill",
    "pytest": "Tool",
    "Power BI": "Tool",
    "Tableau": "Tool",
    "Data Preprocessing": "Technical Skill",
    "Feature Engineering": "Technical Skill",
    "Model Evaluation": "Technical Skill",
    "Tailwind CSS": "Tool",
    "HTML": "Technical Skill",
    "CSS": "Technical Skill",
    "Communication": "Soft Skill",
}


def find_skills_in_text(text: str) -> list[str]:
    """Match canonical skills cleanly using word boundaries where appropriate."""
    lower = text.lower()
    found: list[str] = []
    for skill in SKILL_CATALOG:
        token = skill.lower()
        if token in {"c++", "ci/cd", "node.js"}:
            if token in lower:
                found.append(skill)
        else:
            pattern = rf"(?<![a-z0-9]){re.escape(token)}(?![a-z0-9])"
            if re.search(pattern, lower):
                found.append(skill)
    return found


def analyze_job_description(
    job_title: str, company: str, job_description: str
) -> JobAnalyzeResponse:
    """Split job description into mandatory vs preferred skills and structured requirements."""
    lower = job_description.lower()
    split_match = re.search(
        r"\b(preferred|nice to have|bonus|good to have|plus|desirable)\b", lower
    )

    if split_match:
        required_text = job_description[: split_match.start()]
        preferred_text = job_description[split_match.start() :]
    else:
        required_text = job_description
        preferred_text = ""

    mandatory_skills = find_skills_in_text(required_text)
    preferred_skills = [
        s for s in find_skills_in_text(preferred_text) if s not in mandatory_skills
    ]

    requirements: list[JobRequirementItem] = []
    for skill in mandatory_skills:
        requirements.append(
            JobRequirementItem(
                requirement=f"Demonstrated proficiency in {skill}",
                priority="Mandatory",
                category=SKILL_CATALOG[skill],  # type: ignore[arg-type]
            )
        )
    for skill in preferred_skills:
        requirements.append(
            JobRequirementItem(
                requirement=f"Familiarity with {skill}",
                priority="Preferred",
                category=SKILL_CATALOG[skill],  # type: ignore[arg-type]
            )
        )

    mode = "gemini_ai" if settings.is_gemini_configured else "demo_heuristic"
    notice = (
        "Phase 2 heuristic extraction active (GEMINI_API_KEY not configured yet). "
        "Connect Gemini in Phase 3 for full semantic JD understanding."
    )

    return JobAnalyzeResponse(
        job_id=f"job-{uuid.uuid4().hex[:10]}",
        job_title=job_title.strip(),
        company=(company or "").strip() or "Target Company",
        mandatory_skills=mandatory_skills,
        preferred_skills=preferred_skills,
        requirements=requirements,
        analysis_mode=mode,
        mode_notice=notice,
    )
