# backend/services/pdf_service.py

import re
from collections import defaultdict
from pathlib import Path

import fitz  # PyMuPDF
from langchain_community.document_loaders import DirectoryLoader, PyMuPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter


def load_pdfs_from_folder(folder_path: str) -> list:
    """
    Loads all PDFs recursively from folder_path.
    Adds metadata:
    - source: PDF filename
    - domain: subfolder name, like python, machine_learning, oops
    - actual_page_label: true page number from PDF
    """

    loader = DirectoryLoader(
        path=folder_path,
        glob="**/*.pdf",
        loader_cls=PyMuPDFLoader,
        show_progress=True,
        use_multithreading=True,
    )

    docs = loader.load()

    for doc in docs:
        pdf_path = Path(doc.metadata.get("source", ""))

        doc.metadata["source"] = pdf_path.name
        doc.metadata["domain"] = pdf_path.parent.name
        
        # Extract actual page label from PDF
        try:
            pdf_doc = fitz.open(str(pdf_path))
            page_idx = doc.metadata.get("page", 0)
            actual_label = pdf_doc.get_page_label(page_idx)
            doc.metadata["actual_page_label"] = actual_label
            pdf_doc.close()
        except Exception as e:
            # Fallback if page label extraction fails
            doc.metadata["actual_page_label"] = str(doc.metadata.get("page", 0) + 1)

    print(f"Total pages loaded: {len(docs)}")

    return docs


def load_pdf_file(file_path: str, source: str | None = None, domain: str | None = None) -> list:
    """
    Load a PDF and enrich page documents with source, domain,
    and actual page label metadata.
    """
    loader = PyMuPDFLoader(file_path)
    docs = loader.load()
    pdf_path = Path(file_path)

    pdf_doc = fitz.open(file_path)

    labels = pdf_doc.get_page_labels()
    page_labels = {}

    for page_idx in range(len(pdf_doc)):
        label = str(page_idx + 1)

        for rule in labels:
            startpage = rule.get("startpage", 0)
            prefix = rule.get("prefix", "")
            firstpagenum = rule.get("firstpagenum", 1)

            if page_idx >= startpage:
                label = f"{prefix}{firstpagenum + (page_idx - startpage)}"

        page_labels[page_idx] = label

    pdf_doc.close()

    for doc in docs:
        doc.metadata["source"] = source or pdf_path.name
        doc.metadata["domain"] = domain or pdf_path.parent.name

        page_idx = doc.metadata.get("page", 0)
        actual_label = page_labels.get(page_idx, str(page_idx + 1))
        doc.metadata["actual_page_label"] = actual_label

    return docs


def chunk_documents(docs: list, chunk_size=800, chunk_overlap=100) -> list:
    """
    Splits PDF pages into smaller chunks.
    Pages from the same PDF are joined before splitting, so paragraphs that
    continue across a page boundary can still end up in the same/overlapping
    chunk. Metadata keeps the source, domain, and page range.
    """

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n\n", "\n", ". ", " ", ""],
        add_start_index=True,
    )

    chunks = []

    for group_docs in _group_pages_by_pdf(docs).values():
        text, metadata, page_spans = _join_pages(group_docs)

        if not text.strip():
            continue

        file_chunks = splitter.create_documents([text], metadatas=[metadata])

        for chunk in file_chunks:
            start_index = chunk.metadata.pop("start_index", 0)
            end_index = start_index + len(chunk.page_content)
            page_start, page_end = _page_range_for_span(
                page_spans,
                start_index,
                end_index,
            )

            chunk.metadata["page"] = page_start - 1
            chunk.metadata["page_start"] = page_start
            chunk.metadata["page_end"] = page_end
            chunks.append(chunk)

    print(f"Total chunks created: {len(chunks)}")

    return chunks


def _group_pages_by_pdf(docs: list) -> dict:
    grouped = defaultdict(list)

    for doc in docs:
        key = (
            doc.metadata.get("domain", ""),
            doc.metadata.get("source", ""),
        )
        grouped[key].append(doc)

    for pages in grouped.values():
        pages.sort(key=lambda doc: doc.metadata.get("page", 0))

    return grouped


def _join_pages(docs: list) -> tuple[str, dict, list[tuple[int, int, int]]]:
    text = ""
    page_spans = []
    first_doc = docs[0]
    metadata = {
        "source": first_doc.metadata.get("source", "Unknown"),
        "domain": first_doc.metadata.get("domain", "Unknown"),
    }
    total_pages = first_doc.metadata.get("total_pages")

    if total_pages is not None:
        metadata["total_pages"] = total_pages

    for doc in docs:
        page_text = _clean_page_text(doc.page_content)

        if not page_text:
            continue

        if text and not text.endswith((" ", "\n")):
            text += " "

        start = len(text)
        text += page_text
        end = len(text)
        
        # Use actual page label from PDF, fallback to index+1
        page_label = doc.metadata.get("actual_page_label")
        if page_label and page_label.isdigit():
            page_number = int(page_label)
        else:
            page_number = doc.metadata.get("page", 0) + 1
        
        page_spans.append((start, end, page_number))

    return text, metadata, page_spans


def _clean_page_text(text: str) -> str:
    lines = []

    for line in text.splitlines():
        stripped = line.strip()

        if re.fullmatch(r"\d{1,4}", stripped):
            continue

        if re.fullmatch(r"page\s+\d+(\s+of\s+\d+)?", stripped, re.IGNORECASE):
            continue

        lines.append(line.rstrip())

    return "\n".join(lines).strip()


def _page_range_for_span(
    page_spans: list[tuple[int, int, int]],
    start_index: int,
    end_index: int,
) -> tuple[int, int]:
    pages = [
        page_number
        for start, end, page_number in page_spans
        if start < end_index and end > start_index
    ]

    if not pages:
        return 1, 1

    return min(pages), max(pages)

def log_loaded_pdf_pages(
    docs: list,
    source: str | None = None,
    start_page: int | None = None,
    end_page: int | None = None,
    content_chars: int = 400,
    show_content: bool = True,
    show_metadata: bool = True,
) -> None:
    """
    Debug loaded PDF pages/chunks.

    Use this to verify:
    - metadata
    - allocated page numbers
    - actual page labels
    - small content preview

    start_page/end_page use allocated page number, not zero-based index.
    """

    print("\n========== PDF LOAD DEBUG LOG ==========\n")
    print(f"Total docs received: {len(docs)}")

    for i, doc in enumerate(docs, start=1):
        metadata = doc.metadata

        doc_source = metadata.get("source", "Unknown")
        domain = metadata.get("domain", "Unknown")

        if source and doc_source != source:
            continue

        loader_page_index = metadata.get("page", 0)
        allocated_page = metadata.get("page_start") or metadata.get("actual_page_label") or loader_page_index + 1

        try:
            allocated_page_int = int(allocated_page)
        except Exception:
            allocated_page_int = loader_page_index + 1

        if start_page is not None and allocated_page_int < start_page:
            continue

        if end_page is not None and allocated_page_int > end_page:
            continue

        print("\n----------------------------------------")
        print(f"Doc number        : {i}")
        print(f"PDF source        : {doc_source}")
        print(f"Domain            : {domain}")
        print(f"Loader page index : {loader_page_index}")
        print(f"Allocated page    : {allocated_page}")

        if "page_start" in metadata or "page_end" in metadata:
            print(f"Chunk page range  : {metadata.get('page_start')} - {metadata.get('page_end')}")

        if show_metadata:
            print("\nMetadata:")
            for key, value in metadata.items():
                print(f"  {key}: {value}")

        if show_content:
            preview = doc.page_content[:content_chars].replace("\n", " ")
            print("\nContent preview:")
            print(preview)

    print("\n========== END PDF LOAD DEBUG LOG ==========\n")