import { QdrantClient } from '@qdrant/js-client-rest';
import { randomUUID } from 'crypto';
import { qdrantApiKey, qdrantCollection, qdrantUrl } from '../config/env.js';
import { embedMany, embedText } from './embedding.js';

// Create a Qdrant client connection
export function createQdrantClient() {
  return new QdrantClient({ url: qdrantUrl, apiKey: qdrantApiKey });
}

// Make sure the Qdrant collection exists before using it
export async function ensureCollection() {
  const client = createQdrantClient();

  try {
    await client.getCollection(qdrantCollection);
    return client;
  } catch (error) {
    await client.createCollection(qdrantCollection, {
      vectors: { size: 768, distance: 'Cosine' },
    });
    return client;
  }
}

// Store repository code chunks in Qdrant as vectors
export async function createRepositoryChunks(repositoryId, chunks) {
  const client = await ensureCollection();
  const vectors = await embedMany(chunks.map((chunk) => chunk.content));

  const payloadPoints = chunks.map((chunk, index) => ({
    id: randomUUID(),
    vector: vectors[index],
    payload: {
      repositoryId,
      filePath: chunk.path || chunk.filePath,
      language: chunk.language,
      startLine: chunk.startLine,
      endLine: chunk.endLine,
      chunkType: chunk.chunkType,
      content: chunk.content,
      repositoryUrl: chunk.repositoryUrl,
      repositoryName: chunk.repositoryName,
      fileName: chunk.fileName,
      chunkIndex: chunk.chunkIndex,
      totalChunks: chunk.totalChunks
    },
  }));

  if (payloadPoints.length > 0) {
    console.log('DEBUG: metadata of the first stored chunk =', JSON.stringify({ ...payloadPoints[0].payload, content: '[TRUNCATED]' }));
  }

  console.log('DEBUG: payload sent to Qdrant (first point) =', JSON.stringify(payloadPoints[0]).substring(0, 300));

  await client.upsert(qdrantCollection, {
    wait: true,
    points: payloadPoints,
  });
}

// Search Qdrant for chunks that match the user's question
export async function searchChunksForQuestion(repositoryId, question) {
  const client = await ensureCollection();
  const queryVector = await embedText(question);

  const response = await client.search(qdrantCollection, {
    vector: queryVector,
    limit: 5,
    with_payload: true,
    filter: {
      must: [{ key: 'repositoryId', match: { value: repositoryId } }],
    },
  });

  if (response.length > 0) {
    console.log('DEBUG: metadata of the top retrieved chunk =', JSON.stringify({ ...response[0].payload, content: '[TRUNCATED]' }));
  }

  return response.map((point) => point.payload);
}

// Delete all chunks for a specific repository
export async function deleteRepositoryChunks(repositoryId) {
  const client = await ensureCollection();
  
  await client.delete(qdrantCollection, {
    wait: true,
    filter: {
      must: [{ key: 'repositoryId', match: { value: repositoryId } }],
    },
  });
}