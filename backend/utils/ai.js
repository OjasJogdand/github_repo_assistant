import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { geminiApiKey, geminiModel, qdrantUrl } from '../config/env.js';

// Check if Gemini and Qdrant are properly configured
export function hasRealAiConfig() {
  return Boolean(geminiApiKey && geminiModel && qdrantUrl);
}

// Create a Gemini chat client for LangChain
export function createChatClient() {
  return new ChatGoogleGenerativeAI({
    apiKey: geminiApiKey,
    model: geminiModel,
    temperature: 0.2,
  });
}

// Generate a final answer from repository chunks using Gemini
export async function generateAnswer(question, chunks, repositoryUrl) {
  if (!hasRealAiConfig()) {
    return generateSimpleAnswer(question, chunks, repositoryUrl);
  }

  const prompt = ChatPromptTemplate.fromTemplate(`
You are an expert software engineer helping explain a GitHub repository.

Repository:
{repositoryUrl}

Question:
{question}

You must answer ONLY using the retrieved context.

Rules:
- Do not invent information.
- If the answer is not present in the context, clearly say you don't have enough information.
- If filenames or metadata are available, mention them.
- Explain naturally like ChatGPT.
- Avoid README-style formatting.
- Use short paragraphs.
- Use bullet points only when they improve readability.

Retrieved Context:

{context}
`);

  const context = chunks.map((chunk) => {
    return `----------------------------------------
File: ${chunk.filePath || chunk.fileName || 'unknown'}
Language: ${chunk.language || 'unknown'}
Chunk: ${chunk.chunkIndex || '?'}/${chunk.totalChunks || '?'}

${chunk.content}`;
  }).join('\n\n');
  const model = createChatClient();
  const result = await prompt.pipe(model).invoke({ question, repositoryUrl, context });

  return {
    text: result.content,
    sources: chunks.map((chunk) => ({
      filePath: chunk.filePath,
      startLine: chunk.startLine,
      endLine: chunk.endLine,
      chunkType: chunk.chunkType,
    })),
  };
}

// Generate a simple fallback answer when AI keys are missing
function generateSimpleAnswer(question, chunks, repositoryUrl) {
  const topChunk = chunks[0];
  const message = topChunk
    ? `I found relevant code in ${topChunk.filePath}. This project is indexed from ${repositoryUrl}. Ask a more specific question for a deeper answer.`
    : `No matching chunks were found yet for ${repositoryUrl}.`;

  return {
    text: message,
    sources: chunks.map((chunk) => ({
      filePath: chunk.filePath,
      startLine: chunk.startLine,
      endLine: chunk.endLine,
      chunkType: chunk.chunkType,
    })),
  };
}