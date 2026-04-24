from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from services.mcp import run_pipeline
from services.rag import build_faiss_index, create_embeddings, retrieve_context
from utils.chunking import chunk_code


router = APIRouter()


class AnalyzeRequest(BaseModel):
    code: str = Field(..., min_length=1, description="Source code to inspect.")
    language: str = Field(default="General", description="Programming language for analysis context.")


class AnalyzeResponse(BaseModel):
    explanation: str
    bugs: str
    improvements: str
    fixed_code: str


def _to_user_facing_error(message: str) -> tuple[int, str]:
    normalized = message.lower()

    if "503" in normalized or "unavailable" in normalized or "high demand" in normalized:
        return 503, "Gemini is temporarily busy right now. Please try again in a moment."
    if "429" in normalized or "rate limit" in normalized or "quota" in normalized:
        return 429, "Gemini usage limit reached. Please wait a bit or check your API plan."
    if "api key" in normalized or "gemini_api_key" in normalized or "permission" in normalized:
        return 500, "Gemini API key is missing or invalid. Update backend/.env and try again."

    return 500, "Code analysis failed due to an AI provider error. Please try again."


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze_code(payload: AnalyzeRequest) -> AnalyzeResponse:
    code = payload.code.strip()
    language = payload.language.strip() or "General"
    if not code:
        raise HTTPException(status_code=400, detail="Code input cannot be empty.")

    chunks = chunk_code(code)
    if not chunks:
        raise HTTPException(status_code=400, detail="Unable to derive code chunks.")

    try:
        vectors = create_embeddings(chunks)
        index = build_faiss_index(vectors)
        context = retrieve_context(code, index, chunks, language=language)
        return AnalyzeResponse(**run_pipeline(context, language=language))
    except ValueError as exc:
        status_code, detail = _to_user_facing_error(str(exc))
        raise HTTPException(status_code=status_code, detail=detail) from exc
    except Exception as exc:
        status_code, detail = _to_user_facing_error(str(exc))
        raise HTTPException(status_code=status_code, detail=detail) from exc
