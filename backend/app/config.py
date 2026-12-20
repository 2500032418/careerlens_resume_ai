import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


class Settings:
    APP_NAME: str = "CareerLens AI API"
    APP_VERSION: str = "0.2.0"

    # Gemini API (Phase 3: live semantic analysis with safe heuristic fallback)
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
    _RAW_GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-3.8-flash").strip()
    GEMINI_MODEL: str = (
        "gemini-3.8-flash"
        if not _RAW_GEMINI_MODEL
        or _RAW_GEMINI_MODEL.startswith(("gemini-2.5-", "gemini-2.0-", "gemini-1.5-"))
        else _RAW_GEMINI_MODEL
    )

    # Supabase (used in Phase 6+)
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "").strip()
    SUPABASE_SERVICE_ROLE_KEY: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()

    # CORS
    ALLOWED_ORIGINS: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ]

    # File Upload Controls
    MAX_UPLOAD_MB: int = int(os.getenv("MAX_UPLOAD_MB", "5"))
    MAX_UPLOAD_BYTES: int = MAX_UPLOAD_MB * 1024 * 1024
    ALLOWED_EXTENSIONS: set[str] = {".pdf", ".docx"}
    UPLOAD_DIR: Path = BASE_DIR / "uploads_private"

    # Configurable prototype scoring weights (must sum to 100)
    SCORING_WEIGHTS: dict[str, int] = {
        "technical_skills": 35,
        "project_relevance": 25,
        "experience_relevance": 20,
        "education": 10,
        "tools": 10,
    }

    @property
    def is_gemini_configured(self) -> bool:
        return bool(self.GEMINI_API_KEY)

    @property
    def is_supabase_configured(self) -> bool:
        return bool(self.SUPABASE_URL and self.SUPABASE_SERVICE_ROLE_KEY)


settings = Settings()
