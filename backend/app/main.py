from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routes import analysis, resume
from app.schemas.models import HealthResponse

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "Backend API for CareerLens AI — context-aware resume intelligence, "
        "document parsing (PyMuPDF + python-docx), Hidden Skill Discovery, "
        "Resume Truth Guard, and learning roadmap generation."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume.router)
app.include_router(analysis.router)


@app.get("/", tags=["Health"])
async def root():
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    return HealthResponse(
        status="ok",
        app=settings.APP_NAME,
        version=settings.APP_VERSION,
        gemini_configured=settings.is_gemini_configured,
        supabase_configured=settings.is_supabase_configured,
        analysis_mode="gemini_ai" if settings.is_gemini_configured else "demo_heuristic",
    )
