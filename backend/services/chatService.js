import prisma from '../config/prisma.js';
import { generateAnswer } from '../utils/ai.js';
import { searchChunksForQuestion } from '../utils/qdrant.js';

// Create a new chat thread for a user and a repository
export async function createChatThread(userId, repositoryId, title) {
  if (!userId || !repositoryId) {
    throw new Error('userId and repositoryId are required.');
  }

  return prisma.chat.create({
    data: {
      userId,
      repositoryId,
      title: title || 'New chat',
    },
  });
}

// Get one chat thread along with its messages and repository details
export async function getChatThread(chatId) {
  return prisma.chat.findUnique({
    where: { id: chatId },
    include: { messages: true, repository: true },
  });
}

// Get all chat threads for a specific user
export async function getChatsForUser(userId) {
  return prisma.chat.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: { repository: true },
  });
}

// Delete a chat thread
export async function deleteChatThread(chatId) {
  return prisma.chat.delete({
    where: { id: chatId },
  });
}

// List all messages in a specific chat thread
export async function listChatMessages(chatId) {
  return prisma.message.findMany({
    where: { chatId },
    orderBy: { createdAt: 'asc' },
  });
}

// Answer a user's message using repository code chunks and AI
export async function answerChatMessage(chatId, message) {
  if (!message) {
    throw new Error('message is required.');
  }

  const chat = await getChatThread(chatId);
  if (!chat) {
    throw new Error('Chat not found.');
  }

  await prisma.message.create({
    data: { chatId, role: 'user', content: message },
  });

  const chunks = await searchChunksForQuestion(chat.repositoryId, message);
  const answer = await generateAnswer(message, chunks, chat.repository.githubUrl);

  const assistantMessage = await prisma.message.create({
    data: {
      chatId,
      role: 'assistant',
      content: answer.text,
      sourcesJson: answer.sources,
    },
  });

  return {
    message: assistantMessage,
    answer: answer.text,
    sources: answer.sources,
  };
}