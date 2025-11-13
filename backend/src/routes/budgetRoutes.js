import express from 'express';
import { createBudget, getBudgets } from '../controllers/budgetController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/', createBudget);
router.get('/', getBudgets);

export default router;

