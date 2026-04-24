import os
from typing import Iterable

import faiss
import numpy as np
from dotenv import load_dotenv
from google import genai
from google.genai import types


load_dotenv()

EMBEDDING_MODEL = "gemini-embedding-001"


def _get_client() -> genai.Client:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set. Copy .env.example to .env and add your key.")
    return genai.Client(api_key=api_key)


def _document_text(content: str) -> str:
    return f"title: none | text: {content}"


def _query_text(content: str, language: str) -> str:
    return f"task: code retrieval | query: {language} code analysis request: {content}"


def create_embeddings(chunks: Iterable[str]) -> np.ndarray:
    chunk_list = list(chunks)
    if not chunk_list:
        raise ValueError("No chunks were provided for embedding.")

    client = _get_client()
    response = client.models.embed_content(
        model=EMBEDDING_MODEL,
        contents=[_document_text(chunk) for chunk in chunk_list],
        config=types.EmbedContentConfig(task_type="RETRIEVAL_DOCUMENT"),
    )
    vectors = [embedding.values for embedding in response.embeddings]
    return np.array(vectors, dtype="float32")


def build_faiss_index(vectors: np.ndarray) -> faiss.IndexFlatL2:
    if vectors.size == 0:
        raise ValueError("No vectors were provided to build the index.")

    dimensions = vectors.shape[1]
    index = faiss.IndexFlatL2(dimensions)
    index.add(vectors)
    return index


def retrieve_context(
    query: str,
    index: faiss.IndexFlatL2,
    chunks: list[str],
    top_k: int = 3,
    language: str = "General",
) -> str:
    if not query.strip():
        raise ValueError("A non-empty query is required for retrieval.")
    if not chunks:
        raise ValueError("Chunks are required for retrieval.")

    client = _get_client()
    query_embedding = client.models.embed_content(
        model=EMBEDDING_MODEL,
        contents=_query_text(query, language),
        config=types.EmbedContentConfig(task_type="CODE_RETRIEVAL_QUERY"),
    )
    query_vector = np.array([query_embedding.embeddings[0].values], dtype="float32")

    k = min(top_k, len(chunks))
    _, indices = index.search(query_vector, k)

    selected_chunks: list[str] = []
    for idx in indices[0]:
        if 0 <= idx < len(chunks):
            selected_chunks.append(chunks[idx])

    return "\n\n".join(selected_chunks)
