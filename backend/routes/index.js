import express from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import repositoryRoutes from './repository.routes.js';
import chatRoutes from './chat.routes.js';

const router = express.Router();

router.use(healthRoutes);
router.use(authRoutes);
router.use(repositoryRoutes);
router.use(chatRoutes);

export default router;
