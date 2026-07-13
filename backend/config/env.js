import 'dotenv/config';

// Read a string environment variable, returning a default if not found
function readStringEnv(name, fallback = '') {
  return process.env[name] || fallback;
}

// Read a number environment variable, returning a default if not found
function readNumberEnv(name, fallback) {
  const value = Number(process.env[name]);
  if (Number.isFinite(value)) {
    return value;
  }
  return fallback;
}

// Read a list of allowed origins from the environment
function readOriginsEnv(name, fallback) {
  const rawValue = process.env[name];
  if (!rawValue) {
    return fallback;
  }
  // Try to parse it as JSON, or just split by comma
  try {
    const parsed = JSON.parse(rawValue);
    if (Array.isArray(parsed)) return parsed;
  } catch (error) {
    return rawValue.split(',').map(item => item.trim()).filter(Boolean);
  }
  return fallback;
}

export const port = readNumberEnv('PORT', 8000);
export const nodeEnv = readStringEnv('NODE_ENV', 'development');
export const corsOrigin = readOriginsEnv('CORS_ORIGIN', ['http://localhost:5173']);
export const databaseUrl = readStringEnv('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5432/github_repo_assistant');
export const geminiApiKey = readStringEnv('GEMINI_API_KEY');
export const geminiModel = readStringEnv('GEMINI_MODEL', 'gemini-3.5-flash');
export const geminiEmbeddingModel = readStringEnv('GEMINI_EMBEDDING_MODEL', 'text-embedding-004');
export const qdrantUrl = readStringEnv('QDRANT_URL', 'http://localhost:6333');
export const qdrantApiKey = readStringEnv('QDRANT_API_KEY');
export const qdrantCollection = readStringEnv('QDRANT_COLLECTION', 'repository_chunks');
export const repositoryStoragePath = readStringEnv('REPOSITORY_STORAGE_PATH', './storage/repos');
export const jwtSecret = readStringEnv('JWT_SECRET', 'super-secret-demo-key');
