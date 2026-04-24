# DevCopilot

DevCopilot is a full-stack AI code debugging assistant that accepts pasted code, builds a lightweight retrieval context with Gemini embeddings and FAISS, and runs an MCP-style pipeline to explain the code, identify bugs, and suggest improvements.

## Features

- FastAPI backend with a single `/analyze` endpoint
- Lightweight RAG pipeline using Gemini embeddings and FAISS vector search
- MCP-style orchestration with separate explainer, bug detector, and improvement tools
- React + Vite frontend with a polished split-screen interface
- End-to-end JSON API response with explanation, bugs, and improvements

## Tech Stack

- Backend: FastAPI, Gemini API, FAISS, NumPy, Python Dotenv
- Frontend: React, Vite, Axios
- AI Models: `gemini-embedding-001` for embeddings and `gemini-2.5-flash` for analysis

## Project Structure

```text
devcopilot/
├── backend/
│   ├── .env.example
│   ├── main.py
│   ├── requirements.txt
│   ├── routes/
│   │   └── analyze.py
│   ├── services/
│   │   ├── llm.py
│   │   ├── mcp.py
│   │   └── rag.py
│   └── utils/
│       └── chunking.py
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── components/
│   │       ├── CodeInput.jsx
│   │       └── OutputPanel.jsx
│   └── vite.config.js
└── README.md
```

## Setup

### Backend

1. Open a terminal in `devcopilot/backend`.
2. Create a local environment file:
   - Copy `.env.example` to `.env`
   - Set `GEMINI_API_KEY` to your real Gemini API key
3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Start the API:

```bash
uvicorn main:app --reload
```

The backend will run at [http://localhost:8000](http://localhost:8000).

### Frontend

1. Open a second terminal in `devcopilot/frontend`.
2. Install dependencies:

```bash
npm install
```

3. Start the Vite dev server:

```bash
npm run dev
```

The frontend will run at [http://localhost:5173](http://localhost:5173).

## Example Usage

1. Paste code into the left-side editor.
2. Click `Analyze Code`.
3. Review the generated:
   - Explanation
   - Bugs
   - Improvements

Example request payload:

```json
{
  "code": "def divide(a, b):\n    return a / b\n\nprint(divide(10, 0))"
}
```

Example response shape:

```json
{
  "explanation": "Summary of what the code does...",
  "bugs": "Potential divide-by-zero issue...",
  "improvements": "Suggested input validation and error handling..."
}
```

## Notes

- The backend loads environment variables via `python-dotenv`.
- The RAG pipeline embeds code chunks with Gemini, indexes them in FAISS, and retrieves relevant context before analysis.
- The frontend is preconfigured to call `http://localhost:8000/analyze`.
