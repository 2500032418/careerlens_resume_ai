# CareerLens AI — Architecture & Phased Plan

## Core Product Principle
> "A candidate may already possess the skills required for a role, but their resume may not communicate those abilities effectively."

## Phase Roadmap
1. **Phase 1 (Complete — Frontend):** Complete responsive React + Vite + Tailwind CSS SaaS frontend with Landing Page, Authentication UI, Dashboard, Resume Upload & JD Input, AI Analysis Dashboard, Hidden Skill Discovery, Resume Improvement Studio, 7/15/30-Day Roadmap, Analysis History, My Resumes, and Settings running in explicitly labeled **DEMO MODE**.
2. **Phase 2 (Next — FastAPI & Document Processing):** Build FastAPI endpoints (`/api/resume/upload`, `/api/resume/extract`, `/api/job/analyze`, `/api/match/analyze`, `/api/match/{id}`, `/api/resume/improve`, `/api/roadmap/generate`, `/api/feedback/confirm`) with PyMuPDF and python-docx parsing plus file validation.
3. **Phase 3 (Gemini API Contextual Matching):** Structured Pydantic JSON outputs using the weighted scoring model (Technical Skills 35%, Project Relevance 25%, Experience Relevance 20%, Education 10%, Tools 10%).
4. **Phase 4 (Skill Gaps, Hidden Skill Discovery & Truth Guard):** Prompt guardrails and verification checks preventing fabricated metrics, skills, or experience.
5. **Phase 5 (Personalized Recommendations & Roadmap):** Dynamic 7/15/30-day learning plan generation tied to verified gaps.
6. **Phase 6 (Supabase Auth & Persistence):** PostgreSQL schema with Row-Level Security (RLS) so users access only their own resumes and reports.
7. **Phase 7 (Testing & Deployment):** Frontend on Vercel, backend on Render, end-to-end validation.

## Planned Database Schema (Supabase PostgreSQL)
- `users`
- `resumes`
- `job_descriptions`
- `analysis_results`
- `extracted_skills`
- `skill_gaps`
- `resume_improvement_suggestions`
- `learning_roadmap_tasks`
- `user_feedback`
