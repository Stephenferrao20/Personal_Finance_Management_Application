import { Wallet } from '../models/index.js';

export const createWallet = async (req, res) => {
  try {
    const { name } = req.body;
    const userId = req.user.userId;

    if (!name) {
      return res.status(400).json({ error: 'Wallet name is required' });
    }

    const wallet = await Wallet.create({
      name,
      userId,
      balance: 0.00,
    });

    res.status(201).json({
      message: 'Wallet created successfully',
      wallet,
    });
  } catch (error) {
    console.error('Create wallet error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getWallets = async (req, res) => {
  try {
    const userId = req.user.userId;
    const wallets = await Wallet.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });

    res.json({ wallets });
  } catch (error) {
    console.error('Get wallets error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteWallet = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const wallet = await Wallet.findOne({
      where: { id, userId },
    });

    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }

    await wallet.destroy();

    res.json({ message: 'Wallet deleted successfully' });
  } catch (error) {
    console.error('Delete wallet error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

