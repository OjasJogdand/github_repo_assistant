import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { geminiApiKey, geminiEmbeddingModel } from '../config/env.js';

// Embed one piece of text
export async function embedText(text) {
  const result = await embedMany([text]);
  return result[0];
}

// Embed many pieces of text
export async function embedMany(texts) {
  console.log('DEBUG: embedding model being used =', geminiEmbeddingModel);

  if (!texts || texts.length === 0) {
    return [];
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${geminiEmbeddingModel}:batchEmbedContents?key=${geminiApiKey}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requests: texts.map((text) => ({
        model: `models/${geminiEmbeddingModel}`,
        content: { parts: [{ text }] },
        outputDimensionality: 768
      }))
    })
  });
  
  const data = await response.json();
  console.log('DEBUG: Gemini response =', JSON.stringify(data).substring(0, 300));

  if (!response.ok || data.error) {
    console.error('DEBUG: Gemini API actual error:', JSON.stringify(data.error, null, 2));
    throw new Error(`Gemini API Error: ${data.error?.message || response.statusText}`);
  }

  const vectors = data.embeddings.map((e) => e.values);
  console.log('DEBUG: embedding array length =', vectors.length);
  console.log('DEBUG: first embedding length =', vectors.length > 0 ? vectors[0].length : 0);
  
  return vectors;
}