import io
import re
from dataclasses import dataclass
from typing import Optional

import fitz  # PyMuPDF
from docx import Document
from fastapi import HTTPException, status

# Optional OCR fallback only used if pytesseract + pillow are installed
try:
    import pytesseract  # type: ignore
    from PIL import Image  # type: ignore

    OCR_AVAILABLE = True
except ImportError:
    OCR_AVAILABLE = False


@dataclass
class ExtractionResult:
    text: str
    page_count: int
    extraction_method: str
    warning: Optional[str] = None


def extract_text_from_pdf(content: bytes) -> ExtractionResult:
    """Extract text from PDF bytes using PyMuPDF, with optional OCR fallback for scanned PDFs."""
    try:
        doc = fitz.open(stream=content, filetype="pdf")
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to read PDF file. It may be corrupted or encrypted.",
        ) from exc

    if doc.needs_pass:
        doc.close()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password-protected PDFs are not supported. Please upload an unlocked copy.",
        )

    page_count = len(doc)
    pages_text: list[str] = []

    for page in doc:
        text = page.get_text("text") or ""
        if text.strip():
            pages_text.append(text.strip())

    combined = "\n\n".join(pages_text).strip()
    if len(combined) >= 40:
        doc.close()
        return ExtractionResult(
            text=combined,
            page_count=page_count,
            extraction_method="pymupdf",
        )

    # Low text extracted -> likely a scanned PDF
    if OCR_AVAILABLE:
        ocr_pages: list[str] = []
        try:
            for page in doc:
                pix = page.get_pixmap(dpi=200)
                img = Image.open(io.BytesIO(pix.tobytes("png")))
                ocr_text = pytesseract.image_to_string(img) or ""
                if ocr_text.strip():
                    ocr_pages.append(ocr_text.strip())
            ocr_combined = "\n\n".join(ocr_pages).strip()
            doc.close()
            if ocr_combined:
                return ExtractionResult(
                    text=ocr_combined,
                    page_count=page_count,
                    extraction_method="pymupdf",
                    warning="Scanned PDF detected: text was extracted using OCR fallback. Please verify accuracy.",
                )
        except Exception:
            doc.close()
    else:
        doc.close()

    return ExtractionResult(
        text=combined,
        page_count=page_count,
        extraction_method="ocr_unavailable",
        warning=(
            "Very little selectable text was found in this PDF (it may be scanned or image-based). "
            "Install Tesseract OCR + pytesseract/Pillow or upload a text-based PDF/DOCX for accurate parsing."
        ),
    )


def extract_text_from_docx(content: bytes) -> ExtractionResult:
    """Extract paragraph and table text from DOCX bytes using python-docx."""
    try:
        doc = Document(io.BytesIO(content))
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to read DOCX file. Please upload a valid Word document.",
        ) from exc

    blocks: list[str] = []
    for para in doc.paragraphs:
        if para.text and para.text.strip():
            blocks.append(para.text.strip())

    # Include table content (common in two-column resumes)
    for table in doc.tables:
        for row in table.rows:
            row_cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if row_cells:
                # Deduplicate merged cells while preserving order
                unique_cells = list(dict.fromkeys(row_cells))
                blocks.append(" | ".join(unique_cells))

    combined = "\n".join(blocks).strip()
    estimated_pages = max(1, (len(combined) // 2500) + 1)

    warning = None
    if len(combined) < 40:
        warning = "Very little text was extracted from this DOCX file. Check whether it uses embedded images."

    return ExtractionResult(
        text=combined,
        page_count=estimated_pages,
        extraction_method="python-docx",
        warning=warning,
    )


def extract_resume_text(content: bytes, file_type: str) -> ExtractionResult:
    if file_type == "PDF":
        return extract_text_from_pdf(content)
    if file_type == "DOCX":
        return extract_text_from_docx(content)
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail=f"Unsupported file type: {file_type}",
    )


SECTION_HEADERS = {
    "summary": r"^(summary|professional summary|objective|profile|about me)$",
    "skills": r"^(skills|technical skills|core competencies|technologies|tools)$",
    "experience": r"^(experience|work experience|internships?|employment)$",
    "projects": r"^(projects|academic projects|personal projects|key projects)$",
    "education": r"^(education|academic background|qualifications)$",
    "certifications": r"^(certifications?|certificates?|licenses?|achievements?)$",
}


def split_sections(text: str) -> dict[str, str]:
    """Heuristically split resume text into standard sections."""
    sections: dict[str, list[str]] = {"general": []}
    current = "general"

    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        normalized = re.sub(r"[:\-–|]+$", "", line).strip().lower()
        matched_section = None
        for key, pattern in SECTION_HEADERS.items():
            if len(normalized) <= 40 and re.match(pattern, normalized):
                matched_section = key
                break
        if matched_section:
            current = matched_section
            sections.setdefault(current, [])
            continue
        sections.setdefault(current, []).append(line)

    return {k: "\n".join(v).strip() for k, v in sections.items() if v}


def extract_bullets(text: str) -> list[str]:
    """Extract bullet-like lines suitable for Resume Improvement Studio."""
    bullets: list[str] = []
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if re.match(r"^[•\-\*▪◦]\s+", line):
            clean = re.sub(r"^[•\-\*▪◦]\s+", "", line).strip()
            if len(clean) >= 20:
                bullets.append(clean)
    # Fallback to substantive lines if the PDF stripped bullet glyphs
    if not bullets:
        for raw_line in text.splitlines():
            line = raw_line.strip()
            if 35 <= len(line) <= 260 and any(ch.isalpha() for ch in line):
                bullets.append(line)
            if len(bullets) >= 12:
                break
    return bullets[:20]
