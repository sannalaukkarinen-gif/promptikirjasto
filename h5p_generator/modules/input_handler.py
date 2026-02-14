"""
Input Handler Module
Handles all input sources: URL, text, file (PDF/Word/PowerPoint), and topic-only.
"""

import io
import re
import chardet
import requests
from bs4 import BeautifulSoup
from typing import Optional


def fetch_url_content(url: str, timeout: int = 15) -> dict:
    """
    Fetch and extract readable text from a URL.
    Strips navigation, ads, scripts, styles etc.

    Returns:
        dict with keys: success, text, title, error, source_url
    """
    if not url or not url.strip():
        return {"success": False, "text": "", "title": "", "error": "Tyhjä URL", "source_url": url}

    url = url.strip()
    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    try:
        headers = {
            "User-Agent": "Mozilla/5.0 (compatible; H5PGenerator/1.0; Educational Content Tool)"
        }
        response = requests.get(url, headers=headers, timeout=timeout, allow_redirects=True)
        response.raise_for_status()

        detected = chardet.detect(response.content)
        encoding = detected.get("encoding", "utf-8") or "utf-8"
        html_text = response.content.decode(encoding, errors="replace")

        soup = BeautifulSoup(html_text, "lxml")

        # Remove unwanted elements
        for tag in soup(["script", "style", "nav", "header", "footer",
                         "aside", "iframe", "noscript", "form", "button"]):
            tag.decompose()

        # Remove common ad/nav classes
        for el in soup.find_all(class_=re.compile(
            r"(sidebar|menu|nav|footer|header|ad|banner|cookie|popup|modal)",
            re.IGNORECASE
        )):
            el.decompose()

        title = ""
        title_tag = soup.find("title")
        if title_tag:
            title = title_tag.get_text(strip=True)

        # Try to find main content area
        main_content = (
            soup.find("main")
            or soup.find("article")
            or soup.find(role="main")
            or soup.find("div", class_=re.compile(r"(content|article|post|entry)", re.IGNORECASE))
            or soup.body
        )

        if main_content is None:
            main_content = soup

        text = main_content.get_text(separator="\n", strip=True)
        text = _clean_text(text)

        if len(text) < 50:
            return {
                "success": False,
                "text": text,
                "title": title,
                "error": "Sivulta ei löytynyt riittävästi tekstisisältöä. Kopioi ja liitä teksti manuaalisesti.",
                "source_url": url,
            }

        return {
            "success": True,
            "text": text,
            "title": title,
            "error": None,
            "source_url": url,
        }

    except requests.exceptions.Timeout:
        return {"success": False, "text": "", "title": "", "error": "Sivun lataus aikakatkaistiin.", "source_url": url}
    except requests.exceptions.ConnectionError:
        return {"success": False, "text": "", "title": "", "error": "Yhteyttä sivulle ei saatu.", "source_url": url}
    except requests.exceptions.HTTPError as e:
        code = e.response.status_code if e.response is not None else "tuntematon"
        if code in (401, 403):
            return {"success": False, "text": "", "title": "", "error": "Sivu vaatii kirjautumisen. Kopioi ja liitä teksti.", "source_url": url}
        return {"success": False, "text": "", "title": "", "error": f"HTTP-virhe {code}.", "source_url": url}
    except Exception as e:
        return {"success": False, "text": "", "title": "", "error": f"Virhe: {str(e)}", "source_url": url}


def parse_uploaded_file(file_bytes: bytes, filename: str) -> dict:
    """
    Parse uploaded file (PDF, DOCX, PPTX) and extract text.

    Returns:
        dict with keys: success, text, title, error, source_file
    """
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    if ext == "pdf":
        return _parse_pdf(file_bytes, filename)
    elif ext == "docx":
        return _parse_docx(file_bytes, filename)
    elif ext == "pptx":
        return _parse_pptx(file_bytes, filename)
    else:
        return {
            "success": False,
            "text": "",
            "title": filename,
            "error": f"Tiedostotyyppiä '.{ext}' ei tueta. Käytä PDF, DOCX tai PPTX.",
            "source_file": filename,
        }


def _parse_pdf(file_bytes: bytes, filename: str) -> dict:
    """Extract text from PDF using pdfplumber (better than PyPDF2 for layout)."""
    try:
        import pdfplumber

        text_parts = []
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(page_text)

        text = "\n\n".join(text_parts)
        text = _clean_text(text)

        if not text.strip():
            return {
                "success": False,
                "text": "",
                "title": filename,
                "error": "PDF-tiedostosta ei saatu tekstiä. Se voi olla skannattu kuva.",
                "source_file": filename,
            }

        return {
            "success": True,
            "text": text,
            "title": filename.replace(".pdf", ""),
            "error": None,
            "source_file": filename,
        }
    except Exception as e:
        return {
            "success": False,
            "text": "",
            "title": filename,
            "error": f"PDF-lukuvirhe: {str(e)}",
            "source_file": filename,
        }


def _parse_docx(file_bytes: bytes, filename: str) -> dict:
    """Extract text from DOCX."""
    try:
        from docx import Document

        doc = Document(io.BytesIO(file_bytes))
        text_parts = []
        for para in doc.paragraphs:
            if para.text.strip():
                text_parts.append(para.text)

        # Also extract from tables
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                if row_text:
                    text_parts.append(row_text)

        text = "\n\n".join(text_parts)
        text = _clean_text(text)

        if not text.strip():
            return {
                "success": False,
                "text": "",
                "title": filename,
                "error": "DOCX-tiedostosta ei löytynyt tekstisisältöä.",
                "source_file": filename,
            }

        return {
            "success": True,
            "text": text,
            "title": filename.replace(".docx", ""),
            "error": None,
            "source_file": filename,
        }
    except Exception as e:
        return {
            "success": False,
            "text": "",
            "title": filename,
            "error": f"DOCX-lukuvirhe: {str(e)}",
            "source_file": filename,
        }


def _parse_pptx(file_bytes: bytes, filename: str) -> dict:
    """Extract text from PowerPoint PPTX."""
    try:
        from pptx import Presentation

        prs = Presentation(io.BytesIO(file_bytes))
        text_parts = []

        for slide_num, slide in enumerate(prs.slides, 1):
            slide_texts = []
            for shape in slide.shapes:
                if shape.has_text_frame:
                    for paragraph in shape.text_frame.paragraphs:
                        para_text = paragraph.text.strip()
                        if para_text:
                            slide_texts.append(para_text)
                if shape.has_table:
                    for row in shape.table.rows:
                        row_text = " | ".join(
                            cell.text.strip() for cell in row.cells if cell.text.strip()
                        )
                        if row_text:
                            slide_texts.append(row_text)

            if slide_texts:
                text_parts.append(f"--- Dia {slide_num} ---\n" + "\n".join(slide_texts))

        text = "\n\n".join(text_parts)
        text = _clean_text(text)

        if not text.strip():
            return {
                "success": False,
                "text": "",
                "title": filename,
                "error": "PPTX-tiedostosta ei löytynyt tekstisisältöä.",
                "source_file": filename,
            }

        return {
            "success": True,
            "text": text,
            "title": filename.replace(".pptx", ""),
            "error": None,
            "source_file": filename,
        }
    except Exception as e:
        return {
            "success": False,
            "text": "",
            "title": filename,
            "error": f"PPTX-lukuvirhe: {str(e)}",
            "source_file": filename,
        }


def process_raw_text(text: str, title: Optional[str] = None) -> dict:
    """
    Process raw pasted text input.

    Returns:
        dict with keys: success, text, title, error
    """
    if not text or not text.strip():
        return {"success": False, "text": "", "title": title or "", "error": "Tyhjä teksti."}

    text = _clean_text(text)

    if len(text) < 20:
        return {
            "success": False,
            "text": text,
            "title": title or "",
            "error": "Teksti on liian lyhyt (vähintään 20 merkkiä).",
        }

    return {
        "success": True,
        "text": text,
        "title": title or _extract_title_from_text(text),
        "error": None,
    }


def process_topic_only(topic: str) -> dict:
    """
    Process topic-only input (no source material).

    Returns:
        dict with keys: success, topic, title, error, is_topic_only
    """
    if not topic or not topic.strip():
        return {"success": False, "topic": "", "title": "", "error": "Tyhjä aihe.", "is_topic_only": True}

    topic = topic.strip()
    return {
        "success": True,
        "topic": topic,
        "title": topic,
        "text": "",
        "error": None,
        "is_topic_only": True,
    }


def _clean_text(text: str) -> str:
    """Clean text: normalize whitespace, remove control characters."""
    # Remove control characters except newlines and tabs
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", text)
    # Normalize line endings
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    # Remove excessive blank lines
    text = re.sub(r"\n{3,}", "\n\n", text)
    # Remove excessive spaces
    text = re.sub(r"[ \t]{2,}", " ", text)
    # Strip each line
    lines = [line.strip() for line in text.split("\n")]
    text = "\n".join(lines)
    return text.strip()


def _extract_title_from_text(text: str) -> str:
    """Try to extract a title from the first line of text."""
    first_line = text.split("\n")[0].strip()
    if len(first_line) <= 100:
        return first_line
    return first_line[:97] + "..."


def split_into_sections(text: str) -> list:
    """
    Split text into logical sections based on headings or paragraph breaks.

    Returns list of dicts: [{"heading": str, "content": str}, ...]
    """
    lines = text.split("\n")
    sections = []
    current_heading = "Johdanto"
    current_content = []

    for line in lines:
        line_stripped = line.strip()
        if not line_stripped:
            current_content.append("")
            continue

        # Detect headings: lines that are short, possibly capitalized, with no trailing period
        is_heading = (
            len(line_stripped) <= 120
            and not line_stripped.endswith(".")
            and not line_stripped.endswith(",")
            and (
                line_stripped.isupper()
                or line_stripped.startswith("#")
                or (len(line_stripped) <= 80 and line_stripped[0].isupper()
                    and len(current_content) > 2)
            )
        )

        # Markdown headings
        if line_stripped.startswith("#"):
            if current_content:
                content_text = "\n".join(current_content).strip()
                if content_text:
                    sections.append({"heading": current_heading, "content": content_text})
            current_heading = line_stripped.lstrip("#").strip()
            current_content = []
        elif is_heading and len(current_content) > 3:
            content_text = "\n".join(current_content).strip()
            if content_text:
                sections.append({"heading": current_heading, "content": content_text})
            current_heading = line_stripped
            current_content = []
        else:
            current_content.append(line_stripped)

    # Last section
    if current_content:
        content_text = "\n".join(current_content).strip()
        if content_text:
            sections.append({"heading": current_heading, "content": content_text})

    # If no sections found, create one section from all text
    if not sections:
        sections = [{"heading": "Sisältö", "content": text.strip()}]

    return sections
