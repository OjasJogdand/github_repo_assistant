import express from 'express';
import {
  indexRepository,
  listRepositories,
  getRepository,
  getRepositoryStatus,
  deleteRepository,
} from '../controllers/repositoryController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/repositories/index', authMiddleware, indexRepository);
router.get('/repositories', authMiddleware, listRepositories);
router.get('/repositories/:repositoryId', authMiddleware, getRepository);
router.delete('/repositories/:repositoryId', authMiddleware, deleteRepository);
router.get('/repositories/:repositoryId/status', authMiddleware, getRepositoryStatus);

export default router;