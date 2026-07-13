import {
  createChatThread,
  getChatThread,
  listChatMessages,
  answerChatMessage,
  getChatsForUser,
  deleteChatThread,
} from '../services/chatService.js';

// Create a new chat thread
export async function createChat(req, res, next) {
  try {
    const chat = await createChatThread(req.user.id, req.body.repositoryId, req.body.title);
    res.status(201).json(chat);
  } catch (error) {
    next(error);
  }
}

// Get one specific chat thread
export async function getChat(req, res, next) {
  try {
    const chat = await getChatThread(req.params.chatId);
    res.json(chat);
  } catch (error) {
    next(error);
  }
}

// List all chat threads for the logged-in user
export async function listUserChats(req, res, next) {
  try {
    const chats = await getChatsForUser(req.user.id);
    res.json(chats);
  } catch (error) {
    next(error);
  }
}

// Delete a specific chat thread
export async function deleteChat(req, res, next) {
  try {
    await deleteChatThread(req.params.chatId);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

// List all messages inside a chat
export async function listMessages(req, res, next) {
  try {
    const messages = await listChatMessages(req.params.chatId);
    res.json(messages);
  } catch (error) {
    next(error);
  }
}

// Send a new message and wait for the AI answer
export async function sendMessage(req, res, next) {
  try {
    const result = await answerChatMessage(req.params.chatId, req.body.message);
    res.json(result);
  } catch (error) {
    next(error);
  }
}