"""
Human-in-the-Loop (HITL) Skill Consistency Verifier.

Compares skills listed in the resume's dedicated Skills section against skills
actually evidenced inside Projects and Work Experience / Internships, plus
optional JD requirements, so the candidate can catch omissions, unverified
claims, or AI mistakes BEFORE the final resume analysis runs.
"""

import re
import uuid
from datetime import datetime, timezone

from app.config import settings
from app.schemas.models import (
    SkillVerificationConfirmResponse,
    SkillVerificationDecision,
    SkillVerificationItem,
    SkillVerificationResponse,
    VerifiedSkillsContext,
)
from app.services.document_parser import split_sections
from app.services.job_analyzer import analyze_job_description, find_skills_in_text
from app.services.matching_engine import HIDDEN_SKILL_RULES


def _find_evidence_line(text: str, skill: str) -> str:
    """Return the first line referencing the skill as traceable evidence."""
    pattern = re.compile(re.escape(skill), re.IGNORECASE)
    for line in text.splitlines():
        clean = line.strip()
        if clean and pattern.search(clean):
            return f'"{clean[:220]}"'
    return f'Mentioned as "{skill}".'


def _which_section(skill: str, projects_text: str, experience_text: str) -> str:
    in_proj = bool(re.search(re.escape(skill), projects_text, re.IGNORECASE))
    in_exp = bool(re.search(re.escape(skill), experience_text, re.IGNORECASE))
    if in_proj and in_exp:
        return "Projects & Experience"
    if in_proj:
        return "Projects"
    if in_exp:
        return "Work Experience"
    return "Resume Content"


def verify_resume_skills(
    resume_id: str | None,
    resume_name: str,
    resume_text: str,
    job_title: str = "",
    company: str = "",
    job_description: str = "",
) -> SkillVerificationResponse:
    """
    Compare Skills section vs Projects & Work Experience (plus optional JD gaps).
    Returns needs_verification=True whenever inconsistencies or reviewable items exist.
    """
    sections = split_sections(resume_text)
    skills_text = sections.get("skills", "").strip()
    projects_text = sections.get("projects", "").strip()
    experience_text = sections.get("experience", "").strip()
    applied_text = "\n".join(part for part in (projects_text, experience_text) if part).strip()

    section_warnings: list[str] = []
    if not skills_text:
        section_warnings.append(
            "No dedicated 'Skills' section header was detected. Comparison used general resume text where available."
        )
    if not applied_text:
        section_warnings.append(
            "No dedicated 'Projects' or 'Experience' section headers were detected. Consider adding clear headings so skills can be cross-checked accurately."
        )

    listed_skills = find_skills_in_text(skills_text) if skills_text else []
    evidenced_skills = find_skills_in_text(applied_text) if applied_text else []

    # Fallback: if there is no Skills section header, inspect overall skills for JD check
    all_resume_skills = find_skills_in_text(resume_text)

    listed_set = set(listed_skills)
    evidenced_set = set(evidenced_skills)
    consistent_skills = [s for s in listed_skills if s in evidenced_set]

    items: list[SkillVerificationItem] = []

    # 1. Evidenced in Projects/Experience, MISSING from Skills section
    for skill in evidenced_skills:
        if skill not in listed_set:
            source = _which_section(skill, projects_text, experience_text)
            evidence = _find_evidence_line(applied_text, skill)
            items.append(
                SkillVerificationItem(
                    id=f"sv-unlisted-{uuid.uuid4().hex[:7]}",
                    skill=skill,
                    issue_type="unlisted_in_skills",
                    severity="High",
                    in_skills_section=False,
                    in_projects_or_experience=True,
                    source_section=source,
                    evidence=evidence,
                    ai_recommendation=(
                        f"'{skill}' appears in your {source} section, but is missing from your Skills section. "
                        "Adding it improves clarity and prevents ATS/recruiter oversight."
                    ),
                    suggested_action="Approve to include as a verified skill in your Skills section and final analysis.",
                    status="pending",
                )
            )

    # 2. Listed in Skills section, NO evidence found in Projects/Experience
    if applied_text:
        for skill in listed_skills:
            if skill not in evidenced_set:
                evidence = _find_evidence_line(skills_text, skill)
                items.append(
                    SkillVerificationItem(
                        id=f"sv-unverified-{uuid.uuid4().hex[:7]}",
                        skill=skill,
                        issue_type="unverified_in_experience",
                        severity="Medium",
                        in_skills_section=True,
                        in_projects_or_experience=False,
                        source_section="Skills Section",
                        evidence=evidence,
                        ai_recommendation=(
                            f"'{skill}' is listed in your Skills section, but no supporting project or "
                            "work experience was detected. Confirm if you applied it (and add brief evidence) or reject it."
                        ),
                        suggested_action="Edit with factual project context, Approve if accurate, or Reject if outdated.",
                        status="pending",
                    )
                )

    # 3. AI-inferred hidden skills implied by project/experience wording
    check_text = applied_text or resume_text
    lower_explicit = {s.lower() for s in all_resume_skills}
    for skill_name, pattern, relevance in HIDDEN_SKILL_RULES:
        if skill_name.lower() in lower_explicit:
            continue
        if any(item.skill.lower() == skill_name.lower() for item in items):
            continue
        for line in check_text.splitlines():
            clean = line.strip()
            if len(clean) >= 20 and re.search(pattern, clean, re.IGNORECASE):
                items.append(
                    SkillVerificationItem(
                        id=f"sv-inferred-{uuid.uuid4().hex[:7]}",
                        skill=skill_name,
                        issue_type="ai_inferred",
                        severity="Medium",
                        in_skills_section=False,
                        in_projects_or_experience=True,
                        source_section="Projects / Experience Context",
                        evidence=f'"{clean[:220]}"',
                        ai_recommendation=(
                            f"AI inferred '{skill_name}' from your project wording. {relevance}"
                        ),
                        suggested_action="Confirm only if you genuinely performed this work; otherwise Reject.",
                        status="pending",
                    )
                )
                break

    # 4. JD gap sanity check (HITL for catching skills AI may mark as missing)
    if job_description and job_description.strip():
        jd_info = analyze_job_description(
            job_title or "Target Role", company or "", job_description
        )
        known_lower = {s.lower() for s in all_resume_skills}
        item_skills_lower = {i.skill.lower() for i in items}
        for skill in jd_info.mandatory_skills:
            if skill.lower() not in known_lower and skill.lower() not in item_skills_lower:
                items.append(
                    SkillVerificationItem(
                        id=f"sv-jdgap-{uuid.uuid4().hex[:7]}",
                        skill=skill,
                        issue_type="jd_gap_check",
                        severity="High",
                        in_skills_section=False,
                        in_projects_or_experience=False,
                        source_section="Job Requirement Cross-Check",
                        evidence=(
                            f"Required by '{job_title or 'target role'}', but not detected in your uploaded resume."
                        ),
                        ai_recommendation=(
                            f"AI flagged '{skill}' as missing. If you actually have hands-on experience with {skill} "
                            "(AI missed it or you forgot to list it), choose Edit/Approve and provide real evidence."
                        ),
                        suggested_action="Reject to confirm it's truly missing, or Edit with factual evidence if you have it.",
                        status="pending",
                    )
                )

    needs_verification = len(items) > 0

    if needs_verification:
        unlisted_count = sum(1 for i in items if i.issue_type == "unlisted_in_skills")
        unverified_count = sum(1 for i in items if i.issue_type == "unverified_in_experience")
        inferred_count = sum(1 for i in items if i.issue_type == "ai_inferred")
        gap_count = sum(1 for i in items if i.issue_type == "jd_gap_check")
        parts = []
        if unlisted_count:
            parts.append(f"{unlisted_count} missing from Skills section")
        if unverified_count:
            parts.append(f"{unverified_count} listed without project evidence")
        if inferred_count:
            parts.append(f"{inferred_count} AI-inferred")
        if gap_count:
            parts.append(f"{gap_count} required JD skill(s) flagged missing")
        summary = (
            f"Human-in-the-Loop review needed: detected {len(items)} item(s) "
            f"({', '.join(parts)}). Please verify before final analysis."
        )
    else:
        summary = (
            "No skill inconsistencies or missing items were detected between your Skills "
            "section and Projects/Experience. Ready for final analysis."
        )

    return SkillVerificationResponse(
        verification_id=f"ver-{uuid.uuid4().hex[:10]}",
        resume_id=resume_id,
        resume_name=resume_name,
        needs_verification=needs_verification,
        summary=summary,
        listed_skills=listed_skills,
        evidenced_skills=evidenced_skills,
        consistent_skills=consistent_skills,
        section_warnings=section_warnings,
        items=items,
        analysis_mode="gemini_ai" if settings.is_gemini_configured else "demo_heuristic",
        mode_notice=(
            "Cross-checked Skills section vs. Projects & Work Experience "
            "(heuristic consistency check; Gemini semantic analysis runs after verification)."
        ),
    )


def apply_verification_decisions(
    record: dict, decisions: list[SkillVerificationDecision]
) -> SkillVerificationConfirmResponse:
    """Apply candidate Approve / Edit / Reject decisions and produce verified_skills_context."""
    decision_map = {d.item_id: d for d in decisions}
    approved_skills: list[str] = []
    rejected_skills: list[str] = []
    human_notes: dict[str, str] = {}

    approved_count = 0
    edited_count = 0
    rejected_count = 0

    for item in record.get("items", []):
        dec = decision_map.get(item["id"])
        if dec:
            item["status"] = dec.status
            if dec.edited_skill is not None and dec.edited_skill.strip():
                item["edited_skill"] = dec.edited_skill.strip()
            if dec.user_note is not None:
                item["user_note"] = dec.user_note.strip()

        final_skill = (item.get("edited_skill") or item["skill"]).strip()
        status = item.get("status", "pending")

        if status == "approved":
            approved_count += 1
            if final_skill not in approved_skills:
                approved_skills.append(final_skill)
            if item.get("user_note"):
                human_notes[final_skill] = item["user_note"]
        elif status == "edited":
            edited_count += 1
            if final_skill not in approved_skills:
                approved_skills.append(final_skill)
            human_notes[final_skill] = (
                item.get("user_note")
                or f"Edited from '{item['skill']}' during HITL Skill Verification."
            )
        elif status == "rejected":
            rejected_count += 1
            if final_skill not in rejected_skills:
                rejected_skills.append(final_skill)

    now = datetime.now(timezone.utc).isoformat()
    record["confirmed_at"] = now
    record["status"] = "confirmed"

    context = VerifiedSkillsContext(
        verification_id=record["verification_id"],
        approved_skills=approved_skills,
        rejected_skills=rejected_skills,
        human_notes=human_notes,
    )

    return SkillVerificationConfirmResponse(
        verification_id=record["verification_id"],
        status="confirmed",
        approved_count=approved_count,
        edited_count=edited_count,
        rejected_count=rejected_count,
        verified_skills_context=context,
        updated_at=now,
        message=(
            f"Verification saved: {approved_count} approved, {edited_count} edited, "
            f"{rejected_count} rejected. Proceeding with human-verified context."
        ),
    )
