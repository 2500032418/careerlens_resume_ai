# CareerLens AI — AI Resume Intelligence Platform

> **Understand Your Skills. Discover Your Gaps. Become Job-Ready.**

Built for **TECHSNAP Challenge 06: AI Resume Intelligence**.

CareerLens AI helps job seekers understand how relevant their resume is to a target job description, uncover hidden skills demonstrated inside projects, improve weak bullets without fabricating facts (**Resume Truth Guard**), and follow a personalized 7 / 15 / 30-day learning roadmap.

---

## Project Structure

```text
CAREERLENS-AI/
  frontend/
    src/
      components/    # Logo, ScoreRing, StatusBadge, ConfirmDialog, ToastContainer, DemoBanner
      context/       # AppContext state management (Demo Mode persisted in localStorage)
      data/          # Explicitly labeled sample data for Phase 1
      layouts/       # DashboardLayout with responsive sidebar
      pages/         # All 10+ navigable pages
      services/      # FastAPI client & JD skill preview extractor
      styles/        # Tailwind CSS design tokens & component utilities
    package.json
    vite.config.js
    tailwind.config.js
    vercel.json
    .env.example
  backend/
    requirements.txt # Ready for Phase 2 FastAPI + Gemini + PyMuPDF
    .env.example
  docs/
    ARCHITECTURE.md
  README.md
```

---

## Quick Start (Phase 1 — Frontend)

Open a terminal inside `D:\student tribe project\CAREERLENS-AI\frontend` and run:

1. **Install dependencies:**
   ```powershell
   npm install
   ```
   Installs React 18, Vite, Tailwind CSS, React Router DOM, Lucide React icons, and Recharts.

2. **Configure environment (optional for Demo Mode):**
   ```powershell
   copy .env.example .env
   ```
   Demo Mode stays active by default (`VITE_DEMO_MODE=true`) and displays an explicit banner explaining that sample data is being shown.

3. **Start the development server:**
   ```powershell
   npm run dev
   ```
   Open the local URL printed by Vite (typically `http://localhost:5173`).

4. **Create a production build:**
   ```powershell
   npm run build
   ```

---

## Pages Included in Phase 1

- **Landing Page (`/`)**: Dark navy AI SaaS hero with sample dashboard preview, problem statement, how it works, core features, Hidden Skill Discovery, Resume Truth Guard, benefits, FAQ accordion, and footer.
- **Authentication (`/login`, `/signup`, `/forgot-password`)**: Form validation and Supabase-ready Google OAuth entry (Demo Mode).
- **Dashboard (`/dashboard`)**: Summary metrics, Recharts match score trend, roadmap progress, recent analyses, and recommended next steps.
- **New Analysis (`/analyze`)**: Drag-and-drop PDF/DOCX upload with validation, file preview, progress indicator, sample JD loader, and live skill preview.
- **Analysis Report (`/analysis/:id`)**: Circular match score with non-hiring-probability disclaimer, weighted scoring breakdown chart, 4-category skill analysis, experience relevance, requirement comparison table, and AI explanations.
- **Hidden Skill Discovery (`/hidden-skills`)**: Review AI-inferred skills with source evidence and Confirm, Edit, or Reject actions.
- **Resume Improvement Studio (`/improve`)**: Split-view original vs. improved bullet editor protected by Resume Truth Guard.
- **Skill Development Roadmap (`/roadmap`)**: Interactive 7-day, 15-day, and 30-day plans with progress tracking and resource links.
- **Analysis History (`/history`)**: Searchable table with View Report and confirmation-guarded Delete.
- **My Resumes (`/resumes`)**: Manage uploaded documents, set default, and delete with confirmation.
- **Settings (`/settings`)**: Profile editing, privacy preferences, document deletion, Demo Mode status, Reset Demo Data, and Logout.

---

## Next Phase

Say **"Continue to Phase 2"** to build the FastAPI backend with PyMuPDF/python-docx document extraction, file validation, Pydantic schemas, and REST API routes.
