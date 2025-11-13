import express from 'express';
import { createWallet, getWallets, deleteWallet } from '../controllers/walletController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/', createWallet);
router.get('/', getWallets);
router.delete('/:id', deleteWallet);

export default router;

