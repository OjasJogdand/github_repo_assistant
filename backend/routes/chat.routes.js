import express from 'express';
import {
  createChat,
  getChat,
  listMessages,
  sendMessage,
  listUserChats,
  deleteChat,
} from '../controllers/chatController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/chats', authMiddleware, createChat);
router.get('/chats', authMiddleware, listUserChats);
router.get('/chats/:chatId', authMiddleware, getChat);
router.delete('/chats/:chatId', authMiddleware, deleteChat);
router.get('/chats/:chatId/messages', authMiddleware, listMessages);
router.post('/chats/:chatId/messages', authMiddleware, sendMessage);

export default router;