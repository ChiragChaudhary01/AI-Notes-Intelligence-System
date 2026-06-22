import os
import tempfile

from repositories.vector_repository import add_documents
from services.pdf_service import chunk_documents, load_pdf_file


def index_uploaded_pdf(filename: str | None, contents: bytes) -> dict:
    """
    Loads an uploaded PDF, chunks it, and stores the chunks in the vector DB.
    """

    if not filename or not filename.lower().endswith(".pdf"):
        raise ValueError("Only PDF files are allowed")

    if not contents:
        raise ValueError("Uploaded PDF is empty")

    tmp_path = None

    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
            tmp.write(contents)
            tmp_path = tmp.name

        docs = load_pdf_file(tmp_path, source=filename, domain="uploaded")
        chunks = chunk_documents(docs)
        add_documents(chunks)

        return {
            "message": f"'{filename}' uploaded and indexed successfully",
            "pages": len(docs),
            "chunks": len(chunks),
        }

    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)
