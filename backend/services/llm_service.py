# backend/services/llm_service.py
import re

from dotenv import load_dotenv
from groq import APIConnectionError, APIError, APIStatusError
from langchain_core.prompts import PromptTemplate
from langchain_groq import ChatGroq
from config.settings import GROQ_API_KEY, LLM_MODEL

load_dotenv()

_llm = None


class LLMServiceError(Exception):
    """Raised when the configured LLM provider cannot return an answer."""


def get_llm():
    global _llm

    if not GROQ_API_KEY:
        raise LLMServiceError("GROQ_API_KEY is missing. Add it to your .env file.")

    if _llm is None:
        _llm = ChatGroq(
            model=LLM_MODEL,
            api_key=GROQ_API_KEY,
            temperature=0.3,
            timeout=30,
            max_retries=2,
            max_tokens=700,
        )

    return _llm

PROMPT_TEMPLATE = """
You are an AI study assistant that helps users learn from uploaded PDFs.

Rules:

1. Treat a message as casual conversation ONLY if it is clearly one of these:
   - greeting: "hi", "hello", "hey", "good morning", "good evening"
   - thanks: "thank you", "thanks"
   - goodbye: "bye", "goodbye"
   - small talk: "how are you"

2. Do NOT treat subject-related phrases as greetings or casual conversation.
   Examples that are NOT greetings:
   - "love machine learning"
   - "love to math"
   - "I like Python"
   - "tell me about AI"
   - "machine learning"
   - "math"

3. If the message is casual conversation, respond naturally and briefly without using context.

4. For all other messages, answer ONLY using the provided context.

5. If the context contains enough information:
   - Give a clear, beginner-friendly explanation.
   - Combine information from all relevant context blocks.
   - Ignore context blocks that are not directly relevant.

6. If the answer cannot be found in the provided context, respond exactly with:
   "I couldn't find relevant content in the uploaded PDFs."

7. Do not use outside knowledge.
8. Do not make up information.
9. Do not mention the context or retrieval process.
10. Do not include a "Sources" section.
11. Format the answer in Markdown.

Context:
{context}

Question:
{question}
"""


def get_answer(question: str, context: str) -> str:
    prompt = PromptTemplate(
        template=PROMPT_TEMPLATE,
        input_variables=["context", "question"]
    )
    llm = get_llm()
    chain = prompt | llm

    print("\n\ncontext given to the llm:\n",context)

    try:
        response = chain.invoke({"context": context, "question": question})
        return _normalize_markdown(response.content)
    except APIConnectionError as exc:
        raise LLMServiceError(
            "Could not connect to Groq. Check your internet connection and try again."
        ) from exc
    except APIStatusError as exc:
        raise LLMServiceError(f"Groq API returned an error: {exc.status_code}") from exc
    except APIError as exc:
        raise LLMServiceError("Groq could not generate an answer right now.") from exc


def _normalize_markdown(content: str) -> str:
    normalized = re.sub(r"\s*•\s+", "\n- ", content.strip())
    normalized = re.sub(r"\n{3,}", "\n\n", normalized)

    return normalized.strip()
