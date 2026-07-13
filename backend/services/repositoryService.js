import path from 'node:path';
import fs from 'node:fs/promises';
import prisma from '../config/prisma.js';
import { cloneRepository, parseGitHubUrl } from '../utils/github.js';
import { readRepositoryFiles } from '../utils/files.js';
import { chunkRepositoryFile } from '../utils/treeSitter.js';
import { createRepositoryChunks, deleteRepositoryChunks } from '../utils/qdrant.js';
import { hasRealAiConfig } from '../utils/ai.js';

import { ensureDirectory } from '../utils/fs.js';
import { repositoryStoragePath } from '../config/env.js';

// Clone and index a new repository for a specific user
export async function indexRepositoryForUser(userId, githubUrl) {
  if (!userId) {
    throw new Error('userId is required.');
  }

  if (!githubUrl) {
    throw new Error('githubUrl is required.');
  }

  const existingUser = await prisma.user.findUnique({ where: { id: userId } });
  if (!existingUser) {
    throw new Error('User not found.');
  }

  const parsed = parseGitHubUrl(githubUrl);
  const ownerName = parsed.ownerName;
  const repoName = parsed.repoName;
  const storageRoot = path.resolve(process.cwd(), repositoryStoragePath);
  await ensureDirectory(storageRoot);

  const repository = await prisma.repository.upsert({
    where: { githubUrl },
    update: {
      status: 'processing',
      errorMessage: null,
      ownerName,
      repoName,
      userId,
    },
    create: {
      userId,
      githubUrl,
      ownerName,
      repoName,
      status: 'processing',
    },
  });

  try {
    const clonePath = path.join(storageRoot, repository.id);
    await fs.rm(clonePath, { recursive: true, force: true });
    const localClonePath = await cloneRepository(githubUrl, clonePath);
    const files = await readRepositoryFiles(localClonePath);
    const chunks = [];

    for (const file of files) {
      const fileChunks = chunkRepositoryFile(file);
      const totalChunks = fileChunks.length;
      const fileName = path.basename(file.path);
      const relativePath = path.relative(localClonePath, file.path);
      
      chunks.push(...fileChunks.map((chunk, index) => ({
        ...chunk,
        repositoryId: repository.id,
        repositoryUrl: repository.githubUrl,
        repositoryName: repository.repoName,
        fileName: fileName,
        path: relativePath,
        chunkIndex: index + 1,
        totalChunks: totalChunks
      })));
    }

    console.log('DEBUG: number of files parsed =', files.length);
    console.log('DEBUG: number of chunks created =', chunks.length);
    console.log('DEBUG: first chunk length =', chunks.length > 0 ? chunks[0].content.length : 0);

    if (hasRealAiConfig()) {
      await createRepositoryChunks(repository.id, chunks);
    }

    await prisma.repository.update({
      where: { id: repository.id },
      data: {
        localClonePath,
        fileCount: files.length,
        chunkCount: chunks.length,
        status: hasRealAiConfig() ? 'ready' : 'ready_no_ai',
        errorMessage: hasRealAiConfig() ? null : 'Gemini or Qdrant is not configured yet.',
      },
    });
  } catch (error) {
    await prisma.repository.update({
      where: { id: repository.id },
      data: {
        status: 'failed',
        errorMessage: error.message,
      },
    });
    throw error;
  }

  return prisma.repository.findUnique({ where: { id: repository.id } });
}

// Get all repositories for a specific user
export async function getRepositoriesForUser(userId) {
  return prisma.repository.findMany({
    where: userId ? { userId } : {},
    orderBy: { createdAt: 'desc' },
  });
}

// Get one specific repository by its database ID
export async function getRepositoryById(repositoryId) {
  return prisma.repository.findUnique({ where: { id: repositoryId } });
}

// Get the current status of a repository by its database ID
export async function getRepositoryStatusById(repositoryId) {
  const repository = await getRepositoryById(repositoryId);
  if (!repository) {
    throw new Error('Repository not found.');
  }

  return {
    id: repository.id,
    status: repository.status,
    fileCount: repository.fileCount,
    chunkCount: repository.chunkCount,
    errorMessage: repository.errorMessage,
  };
}

// Delete a repository
export async function deleteRepository(repositoryId) {
  const repository = await getRepositoryById(repositoryId);
  if (!repository) {
    throw new Error('Repository not found.');
  }

  // Delete Qdrant vectors if AI is configured
  if (hasRealAiConfig()) {
    try {
      await deleteRepositoryChunks(repositoryId);
    } catch (error) {
      console.error('Failed to delete Qdrant chunks:', error);
    }
  }

  // Delete local files
  if (repository.localClonePath) {
    try {
      await fs.rm(path.resolve(process.cwd(), repositoryStoragePath, repositoryId), { recursive: true, force: true });
    } catch (error) {
      console.error('Failed to delete local files:', error);
    }
  }

  // Delete from DB
  return prisma.repository.delete({
    where: { id: repositoryId },
  });
}