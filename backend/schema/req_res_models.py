from pydantic import BaseModel

class QuestionRequest(BaseModel):
    question: str

class SourceResponse(BaseModel):
    pdf_name: str
    start_page: int | None = None
    end_page: int | None = None


class AnswerResponse(BaseModel):
    answer: str
    sources: list[SourceResponse]