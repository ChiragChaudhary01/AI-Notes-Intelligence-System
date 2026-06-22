# backend/services/qa_service.py

from repositories.vector_repository import search
from services.llm_service import get_answer


NO_RELEVANT_CONTENT_ANSWER = "I couldn't find relevant content in the uploaded PDFs."
DEFAULT_RETRIEVAL_K = 5


def answer_question(question: str, k: int = DEFAULT_RETRIEVAL_K) -> dict:
    clean_question = question.strip()

    if not clean_question:
        raise ValueError("Question cannot be empty")

    docs = search(clean_question, k=k)

    if not docs:
        return {
            "answer": NO_RELEVANT_CONTENT_ANSWER,
            "sources": [],
        }

    context = _format_context(docs)
    sources = _unique_sources(docs)

    answer = get_answer(clean_question, context)

    if is_no_info_answer(answer):
        return {
            "answer": NO_RELEVANT_CONTENT_ANSWER,
            "sources": [],
        }

    return {
        "answer": answer,
        "sources": sources,
    }

def is_no_info_answer(answer: str) -> bool:
    return answer.strip().strip('"').strip("'") == NO_RELEVANT_CONTENT_ANSWER


def _unique_sources(docs: list) -> list[dict]:
    sources = []

    for doc in docs:
        metadata = doc.metadata

        source = metadata.get("source", "Unknown")
        page_start = metadata.get("page_start")
        page_end = metadata.get("page_end")

        if page_start is None or page_end is None:
            page = metadata.get("page")
            if page is not None:
                page_start = page + 1
                page_end = page + 1

        source_item = {
            "pdf_name": source,
            "start_page": page_start,
            "end_page": page_end,
        }

        if source_item not in sources:
            sources.append(source_item)

    return sources


def _format_context(docs: list) -> str:
    context_blocks = []

    for index, doc in enumerate(docs, start=1):
        metadata = doc.metadata
        source = metadata.get("source", "Unknown")
        page_label = _format_page_label(metadata)

        context_blocks.append(
            f"[Context {index}]\n"
            f"Source: {source}\n"
            f"Pages: {page_label}\n"
            f"Content:\n{doc.page_content.strip()}"
        )

    return "\n\n---\n\n".join(context_blocks)


def _format_page_label(metadata: dict) -> str:
    page_start = metadata.get("page_start")
    page_end = metadata.get("page_end")

    if page_start and page_end:
        if page_start == page_end:
            return str(page_start)

        return f"{page_start}-{page_end}"

    page = metadata.get("page")

    if page is not None:
        return str(page + 1)

    return "Unknown"
