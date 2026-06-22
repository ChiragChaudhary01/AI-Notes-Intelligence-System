# backend/config/settings.py
from dotenv import load_dotenv
from pathlib import Path
import os

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
VECTOR_DB_PATH = os.getenv("VECTOR_DB_PATH", str(BASE_DIR / "vectorstore"))
PDF_FOLDER = Path(os.getenv("PDF_FOLDER", str(BASE_DIR / "data")))
if not PDF_FOLDER.is_absolute():
    PDF_FOLDER = BASE_DIR / PDF_FOLDER
PDF_FOLDER = str(PDF_FOLDER)
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2")
EMBEDDING_MODEL_LOCAL_ONLY = os.getenv("EMBEDDING_MODEL_LOCAL_ONLY", "true").lower() == "true"
LLM_MODEL = os.getenv("LLM_MODEL", "llama-3.1-8b-instant")
