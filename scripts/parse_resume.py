#!/usr/bin/env python3
"""Extract plain text from a PDF resume using PyMuPDF (fitz) or pdftotext fallback."""
import sys
import subprocess


def extract_text(pdf_path: str) -> str:
    try:
        import fitz  # PyMuPDF

        doc = fitz.open(pdf_path)
        pages = [page.get_text("text") for page in doc]
        return "\n".join(pages).strip()
    except ImportError:
        pass

    result = subprocess.run(
        ["pdftotext", "-layout", pdf_path, "-"],
        capture_output=True,
        text=True,
        check=True,
    )
    return result.stdout.strip()


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: parse_resume.py <pdf_path>", file=sys.stderr)
        sys.exit(1)
    print(extract_text(sys.argv[1]))
