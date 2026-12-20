"""
Temporary in-memory store for Phase 2 local development.
Phase 6 will replace these dictionaries with Supabase PostgreSQL queries
protected by Row-Level Security (RLS).
"""

from datetime import datetime, timezone
from typing import Any, Optional


class InMemoryStore:
    def __init__(self) -> None:
        self.resumes: dict[str, dict[str, Any]] = {}
        self.jobs: dict[str, dict[str, Any]] = {}
        self.matches: dict[str, dict[str, Any]] = {}
        self.verifications: dict[str, dict[str, Any]] = {}
        self.feedback: dict[str, dict[str, Any]] = {}

    def save_resume(self, resume_id: str, record: dict[str, Any]) -> None:
        self.resumes[resume_id] = record

    def get_resume(self, resume_id: str) -> Optional[dict[str, Any]]:
        return self.resumes.get(resume_id)

    def delete_resume(self, resume_id: str) -> bool:
        return self.resumes.pop(resume_id, None) is not None

    def save_job(self, job_id: str, record: dict[str, Any]) -> None:
        self.jobs[job_id] = record

    def save_match(self, match_id: str, record: dict[str, Any]) -> None:
        self.matches[match_id] = record

    def get_match(self, match_id: str) -> Optional[dict[str, Any]]:
        return self.matches.get(match_id)

    def save_verification(self, verification_id: str, record: dict[str, Any]) -> None:
        self.verifications[verification_id] = record

    def get_verification(self, verification_id: str) -> Optional[dict[str, Any]]:
        return self.verifications.get(verification_id)

    def record_feedback(
        self,
        item_type: str,
        item_id: str,
        status: str,
        user_note: str = "",
        edited_text: Optional[str] = None,
    ) -> dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        key = f"{item_type}:{item_id}"
        entry = {
            "item_type": item_type,
            "item_id": item_id,
            "status": status,
            "user_note": user_note,
            "edited_text": edited_text,
            "updated_at": now,
        }
        self.feedback[key] = entry

        # Propagate confirmed/edited/rejected status onto any stored match hidden_skills
        if item_type == "hidden_skill":
            for match in self.matches.values():
                for hs in match.get("hidden_skills", []):
                    if hs.get("id") == item_id:
                        hs["status"] = status
                        if user_note:
                            hs["user_note"] = user_note

        # Propagate decisions onto stored HITL verification items
        if item_type == "skill_verification":
            for ver in self.verifications.values():
                for item in ver.get("items", []):
                    if item.get("id") == item_id:
                        item["status"] = status
                        if user_note:
                            item["user_note"] = user_note
                        if edited_text:
                            item["edited_skill"] = edited_text

        return entry


store = InMemoryStore()
