import express from 'express';
import { getReport } from '../controllers/reportController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', getReport);

export default router;

