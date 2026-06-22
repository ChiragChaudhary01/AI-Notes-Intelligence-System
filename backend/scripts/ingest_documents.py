import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))

from services.pdf_service import load_pdfs_from_folder, chunk_documents, log_loaded_pdf_pages
from repositories.vector_repository import save_vectorstore
from config.settings import PDF_FOLDER

# Optional: Check GPU availability
try:
    import torch
    print(f"GPU Available: {torch.cuda.is_available()}")
    if torch.cuda.is_available():
        print(f"Device: {torch.cuda.get_device_name(0)}")
except Exception:
    # Ignore broken or missing torch install
    pass


def ingest():
    print(f"Scanning PDFs in: {PDF_FOLDER}\n")
    docs = load_pdfs_from_folder(PDF_FOLDER)

    log_loaded_pdf_pages(
    docs,
    start_page=1,
    end_page=3,
    content_chars=50,
    show_content=True,
    show_metadata=True,
    )

    if not docs:
        print("No PDFs found! Add PDFs to backend/data subfolders.")
        return

    print(f"\nLoaded {len(docs)} pages")

    chunks = chunk_documents(docs)
    print(f"Created {len(chunks)} chunks")

    print("Embedding & saving to vector store...")
    save_vectorstore(chunks)
    print("Done! Vector store is ready.")


if __name__ == "__main__":
    ingest()