#!/usr/bin/env python3
"""PDF to Text Converter using PyMuPDF"""

import sys
import json
import fitz  # PyMuPDF


def convert_pdf_to_text(pdf_path: str, page_separator: bool = True) -> dict:
    """
    Convert PDF file to text
    
    Args:
        pdf_path: Path to the PDF file
        page_separator: Whether to add page separators
    
    Returns:
        dict with text content and metadata
    """
    try:
        doc = fitz.open(pdf_path)
        
        text_content = []
        for page_num in range(len(doc)):
            page = doc[page_num]
            text = page.get_text()
            
            if page_separator:
                text_content.append(f"\n--- Page {page_num + 1} ---\n{text}")
            else:
                text_content.append(text)
        
        result = {
            "success": True,
            "text": ''.join(text_content),
            "metadata": {
                "pages": len(doc),
                "title": doc.metadata.get("title", ""),
                "author": doc.metadata.get("author", ""),
                "subject": doc.metadata.get("subject", ""),
                "creator": doc.metadata.get("creator", "")
            }
        }
        
        doc.close()
        return result
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "text": "",
            "metadata": {}
        }


def main():
    if len(sys.argv) < 2:
        print(json.dumps({
            "success": False,
            "error": "Usage: python pdf_converter.py <pdf_path> [--no-separator]"
        }))
        sys.exit(1)
    
    pdf_path = sys.argv[1]
    page_separator = "--no-separator" not in sys.argv
    
    result = convert_pdf_to_text(pdf_path, page_separator)
    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()

