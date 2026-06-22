# backend/services/embedding_service.py
from langchain_community.embeddings import HuggingFaceEmbeddings
from config.settings import EMBEDDING_MODEL, EMBEDDING_MODEL_LOCAL_ONLY


_embeddings = None


def get_embeddings():
    global _embeddings

    if _embeddings is None:
        _embeddings = HuggingFaceEmbeddings(
            model_name=EMBEDDING_MODEL,
            model_kwargs={"local_files_only": EMBEDDING_MODEL_LOCAL_ONLY},
        )

    return _embeddings
