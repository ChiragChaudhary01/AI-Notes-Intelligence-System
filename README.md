# AI Notes Intelligence System

This project is a Retrieval-Augmented Generation (RAG) application that lets users upload PDF documents, index them with semantic embeddings, and ask natural language questions. The backend is built with FastAPI and Groq/Llama integration, while the frontend is a React + TypeScript app running on Vite.

## Project Structure

- `backend/` - Python API, services, data ingestion, and vector search logic
- `frontend/` - React + TypeScript UI
- `backend/config/settings.py` - loads environment variables and model configuration
- `backend/api/v1/routes.py` - exposes `/api/v1/ask` and `/api/v1/upload`
- `backend/services/` - contains QA, LLM, ingestion, PDF, and embedding services
- `backend/repositories/vector_repository.py` - vector search integration with ChromaDB
- `backend/data/` - sample PDF folders used for ingestion
- `backend/vectorstore/` - persistent vector database storage

## Features

- Upload PDF documents and index them for semantic search
- Ask questions and receive AI-generated answers
- Returns source citations for referenced PDF pages
- Uses local or online embeddings with `sentence-transformers`
- Supports Groq LLM model configuration through `.env`

## Prerequisites

- Python 3.11+ or 3.12+
- Node.js 18+ and npm
- Git (optional, for cloning and pushing to remote)

## Setup Instructions

### 1. Clone or download the repository

```bash
git clone "https://github.com/ChiragChaudhary01/AI-Notes-Intelligence-System.git"
cd "RAG Project"
```

### 2. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 3. Create `.env`

Create `backend/.env` with these values:

```env
GROQ_API_KEY=your_groq_api_key_here
VECTOR_DB_PATH=vectorstore
PDF_FOLDER=data
EMBEDDING_MODEL=all-MiniLM-L6-v2
EMBEDDING_MODEL_LOCAL_ONLY=true
LLM_MODEL=llama-3.1-8b-instant
```

> You must replace `your_groq_api_key_here` with your actual Groq API key.

### 4. Frontend setup

```bash
cd ../frontend
npm install
```

### 5. Run the backend and frontend

Start backend:

```bash
cd ../backend
source venv/bin/activate
uvicorn main:app --reload
```

Start frontend:

```bash
cd ../frontend
npm run dev
```

### 6. Open the app

Visit `http://localhost:5173` to use the frontend UI.

## Notes

- The backend currently allows CORS for `http://localhost:5173`.
- Uploaded PDFs are indexed into ChromaDB and stored under `backend/vectorstore/`.
- If you want to reset the vector index, remove the `backend/vectorstore/` directory and re-run ingestion.

## Ready to Push?

Yes — the project is ready for Git once you:
- initialize Git in the root folder
- keep local files out of source control using `.gitignore`
- avoid committing `backend/venv/`, `frontend/node_modules/`, `.env`, and `backend/vectorstore/`

## How to Initialize Git

```bash
git init
git add .
git commit -m "Initial project import"
```

Then push to your remote repository.
