# backend/api/v1/routes.py
from fastapi import APIRouter, UploadFile, File, HTTPException

from services.ingestion_service import index_uploaded_pdf
from services.llm_service import LLMServiceError
from services.qa_service import answer_question

from schema.req_res_models import QuestionRequest, AnswerResponse

router = APIRouter()

# ---------- Routes ----------

@router.post("/ask", response_model=AnswerResponse)
def ask(request: QuestionRequest):
    try:
        result = answer_question(request.question)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except LLMServiceError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    return AnswerResponse(**result)


@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        return index_uploaded_pdf(file.filename, contents)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
