# GitHub Repository AI Assistant

## 1. Overview
The GitHub Repository AI Assistant is an intelligent, repository-aware conversational AI that empowers developers to "chat with their codebase." By leveraging advanced Retrieval-Augmented Generation (RAG), the application automatically clones public GitHub repositories, parses the code syntax deeply using Tree-sitter, chunks the structure meaningfully, and stores everything in a Qdrant vector database. When a user asks a question, the system intelligently searches the repository and uses Google's Gemini models to provide precise, context-aware answers, complete with filename citations.

## 2. Tech Stack

| Category         | Technologies |
|------------------|--------------|
| **Frontend**     | React, Vite, Tailwind CSS, Axios |
| **Backend**      | Node.js, Express, Prisma, JWT, bcrypt, CORS, dotenv |
| **AI / RAG**     | LangChain, Google Gemini, Tree-sitter |
| **Database**     | PostgreSQL |
| **Vector DB**    | Qdrant |
| **Other**        | simple-git, Docker (for local Qdrant/Postgres development) |

## 3. Project Structure

The project is divided into two main components: `frontend` and `backend`.

```text
github_repo_assistant/
├── frontend/             # React SPA built with Vite
│   ├── src/
│   │   ├── components/   # Auth, Chat, and Landing UI components
│   │   ├── styles/       # Tailwind and global CSS
│   │   └── main.jsx      # React entry point
│   └── package.json
└── backend/              # Express API Server
    ├── config/           # Environment and Prisma setups
    ├── controllers/      # Route handlers for business logic
    ├── middleware/       # Error handling, Not Found, and JWT Auth middleware
    ├── prisma/           # Prisma schema definition
    ├── routes/           # Express routers (Auth, Chat, Repository, Health)
    ├── services/         # Core business logic (chatService, repositoryService)
    ├── utils/            # Helpers (ai, chunking, embedding, github, qdrant, treeSitter)
    ├── server.js         # Entry point (start script)
    └── package.json
```

## 4. Major Modules

*   **Authentication**: Implemented with bcrypt (for secure password hashing) and JWT (JSON Web Tokens) for session management.
*   **Repository Indexing**: The core pipeline that orchestrates downloading, parsing, and storing repository code for RAG.
*   **Repository Cloning**: Uses `simple-git` to locally clone public repositories into a `storage/repos` directory.
*   **Recursive File Traversal**: A robust file walker that filters out non-code directories (like `.git` and `node_modules`) and only selects explicitly supported code extensions (C, C++, JS, Python, Java, etc.).
*   **Tree-sitter Parser**: Provides syntax-aware parsing to break code down into logical blocks (functions, classes) instead of blind line-splitting.
*   **Chunking**: Splits parsed syntax nodes (or large files) into manageable text chunks that fit within the embedding model's context window.
*   **Embedding Service**: Uses direct HTTP integrations with Google's Gemini REST API (`gemini-embedding-2`) to generate 768-dimensional vector representations of code chunks.
*   **Qdrant Service**: Interfaces with the Qdrant vector database to store code chunks along with rich metadata (repository URL, file name, line numbers) and perform cosine similarity searches.
*   **Repository Service**: Manages the database records of tracked repositories and coordinates the indexing flow.
*   **Chat Service**: Manages persistent chat threads and message history in PostgreSQL.
*   **Prompt Builder**: Formats retrieved context with detailed metadata to guide the Gemini chat model (`gemini-3.5-flash`) into producing accurate, hallucination-free answers.
*   **Frontend Components**: Clean, modern React UI for logging in, importing repositories, and conversing with the AI.

## 5. Complete RAG Pipeline

1.  **GitHub URL**: The user submits a public repository URL.
2.  **Clone Repository**: The backend locally clones the repository.
3.  **Recursive File Discovery**: The codebase is traversed; ignored folders are skipped, and supported code files are collected.
4.  **Tree-sitter Parsing**: Code files are parsed into an Abstract Syntax Tree (AST) to identify logical structures.
5.  **Chunking**: The AST is converted into chunks enriched with metadata (relative paths, line numbers).
6.  **Gemini Embeddings**: Chunks are sent to the Gemini API to generate dense vector embeddings (truncated to 768 dimensions).
7.  **Store in Qdrant**: The vectors and metadata payload are upserted into the Qdrant vector database.
8.  **User Question**: The user types a question in the chat interface.
9.  **Question Embedding**: The question is embedded using the exact same Gemini model.
10. **Vector Search**: Qdrant performs a similarity search to find the top 5 most relevant code chunks.
11. **Prompt Construction**: The retrieved chunks and their metadata are injected into a strict system prompt.
12. **Gemini Response**: The LLM synthesizes an answer directly grounded in the repository context and cites specific filenames.

## 6. Features

*   **Repository Import**: Seamlessly ingest any public GitHub repository.
*   **Smart Code Chunking**: Syntax-aware chunking using Tree-sitter prevents cutting functions in half.
*   **Rich Context Retrieval**: Qdrant stores file paths and line numbers alongside code, enabling highly accurate AI answers.
*   **Conversational Memory**: Chat threads are persisted in PostgreSQL, allowing users to return to previous conversations.
*   **User Authentication**: Fully secure JWT-based login system.
*   **Error Resiliency**: Direct REST API integration prevents invisible SDK errors and manages dynamic vector dimensionality.

## 7. Installation

**Prerequisites:** Node.js (v18+), Docker (for local databases).

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/yourusername/github-repo-assistant.git
    cd github-repo-assistant
    ```

2.  **Install Dependencies**
    ```bash
    # Install backend dependencies
    cd backend
    npm install

    # Install frontend dependencies
    cd ../frontend
    npm install
    ```

3.  **Local Database Setup (Docker)**
    Ensure Docker is running, then start PostgreSQL and Qdrant locally (assuming you have a `docker-compose.yml` or run them manually):
    ```bash
    docker run -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres
    docker run -p 6333:6333 qdrant/qdrant
    ```

4.  **Environment Variables**
    Copy `.env.example` to `.env` in the `backend` folder and populate it (see section below).

5.  **Database Migration (Prisma)**
    ```bash
    cd backend
    npm run prisma:generate
    npm run prisma:push
    ```

6.  **Run the Application**
    ```bash
    # In the backend directory
    npm run dev

    # In a new terminal, in the frontend directory
    npm run dev
    ```

## 8. Environment Variables

Create a `.env` file in the `backend/` directory:

| Variable | Description |
|----------|-------------|
| `PORT` | The port the Express server runs on (default: `8000`). |
| `DATABASE_URL` | PostgreSQL connection string. |
| `JWT_SECRET` | Secret key used for signing authentication tokens. |
| `GEMINI_API_KEY` | Your Google Gemini API key (from Google AI Studio). |
| `GEMINI_MODEL` | Generative chat model to use (e.g., `gemini-3.5-flash`). |
| `GEMINI_EMBEDDING_MODEL` | Text embedding model to use (e.g., `gemini-embedding-2`). |
| `QDRANT_URL` | The URL for your Qdrant instance (e.g., `http://localhost:6333`). |
| `QDRANT_API_KEY` | Optional API key if Qdrant is secured. |
| `QDRANT_COLLECTION` | Name of the Qdrant collection (default: `repository_chunks`). |
| `REPOSITORY_STORAGE_PATH` | Local directory to temporarily store cloned repos (default: `./storage/repos`). |
| `CORS_ORIGIN` | Allowed frontend origins (e.g., `http://localhost:5173`). |

## 9. Database Schema

The PostgreSQL database uses Prisma with the following models:
*   **User**: Stores authentication credentials (`email`, `passwordHash`) and relations to repositories and chats.
*   **Repository**: Represents an imported GitHub repository. Tracks indexing `status`, `fileCount`, `chunkCount`, and ties back to the importing user.
*   **Chat**: Represents a conversation thread between a user and a specific repository.
*   **Message**: An individual message within a `Chat`. Tracks `role` (user vs assistant) and stores retrieved metadata in `sourcesJson`.

## 10. API Endpoints

| Method | Route | Purpose | Auth Required |
|--------|-------|---------|---------------|
| `GET`  | `/api/health` | Health check endpoint | No |
| `POST` | `/api/auth/register` | Create a new user account | No |
| `POST` | `/api/auth/login` | Authenticate and receive JWT | No |
| `POST` | `/api/repository/import` | Clone and index a new repository | Yes |
| `GET`  | `/api/repository` | List all repositories for the user | Yes |
| `GET`  | `/api/repository/:id` | Get status of a specific repository | Yes |
| `DELETE`| `/api/repository/:id` | Delete a repository and its vectors | Yes |
| `POST` | `/api/chat` | Create a new chat thread | Yes |
| `GET`  | `/api/chat` | Get user's chat history | Yes |
| `POST` | `/api/chat/:id/message` | Send a message to the AI and get response | Yes |
| `GET`  | `/api/chat/:id/messages` | Get all messages in a specific chat | Yes |

## 11. Deployment

The recommended production architecture is split across managed services:
*   **Frontend**: Deployed to **Vercel** or Netlify as a static bundle.
*   **Backend**: Deployed to **Render** or Heroku as a Node.js web service.
*   **Database**: Deployed to **Supabase** (managed PostgreSQL).
*   **Vector DB**: Deployed to **Qdrant Cloud** (managed vector database).

*Note: Ensure `CORS_ORIGIN`, `DATABASE_URL`, `QDRANT_URL`, and `QDRANT_API_KEY` are properly updated in your production environment variables.*

## 12. Future Improvements
*   **Streaming Responses**: Implement Server-Sent Events (SSE) to stream the Gemini LLM response to the frontend in real-time.
*   **Line-Number Citations**: Enhance frontend markdown rendering to display clickable line-number citations that link directly back to GitHub.
*   **Hybrid Search**: Combine dense vector search with sparse keyword search (BM25) in Qdrant for perfect exact-match keyword retrieval.
*   **Conversation Memory**: Pass the last N messages of chat history to the Gemini prompt context for multi-turn conversational reasoning.
*   **Multi-repository Support**: Allow users to query an organization or multiple repositories simultaneously.
