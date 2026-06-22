# backend/repositories/vector_repository.py
from langchain_chroma import Chroma
from services.embedding_service import get_embeddings
from config.settings import VECTOR_DB_PATH


def get_vectorstore():
    return Chroma(
        persist_directory=VECTOR_DB_PATH,
        embedding_function=get_embeddings()
    )


def save_vectorstore(docs: list):
    embeddings = get_embeddings()
    vectordb = Chroma.from_documents(
        documents=docs,
        embedding=embeddings,
        persist_directory=VECTOR_DB_PATH
    )
    _persist_if_supported(vectordb)
    return vectordb


def add_documents(docs: list):
    vectordb = get_vectorstore()
    vectordb.add_documents(docs)
    _persist_if_supported(vectordb)


def search(query: str, k: int = 8, fetch_k: int = 10) -> list:
    vectordb = get_vectorstore()
    return vectordb.max_marginal_relevance_search(
        query,
        k=k,
        fetch_k=max(fetch_k, k),
        lambda_mult=0.8,
    )


def _persist_if_supported(vectordb):
    persist = getattr(vectordb, "persist", None)

    if callable(persist):
        persist()
