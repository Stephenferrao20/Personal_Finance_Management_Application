import { Transaction, Wallet } from '../models/index.js';
import { Op } from 'sequelize';

export const createTransaction = async (req, res) => {
  try {
    const { walletId, type, amount, category, date, description } = req.body;
    const userId = req.user.userId;

    if (!walletId || !type || !amount || !category || !date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ error: 'Type must be income or expense' });
    }

    // Verify wallet belongs to user
    const wallet = await Wallet.findOne({
      where: { id: walletId, userId },
    });

    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }

    // Create transaction
    const transaction = await Transaction.create({
      walletId,
      type,
      amount: parseFloat(amount),
      category,
      date,
      description: description || null,
    });

    // Update wallet balance
    const balanceChange = type === 'income' 
      ? parseFloat(amount) 
      : -parseFloat(amount);
    
    await wallet.increment('balance', { by: balanceChange });

    res.status(201).json({
      message: 'Transaction created successfully',
      transaction,
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getTransactions = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { walletId, startDate, endDate } = req.query;

    // Get user's wallets
    const userWallets = await Wallet.findAll({
      where: { userId },
      attributes: ['id'],
    });
    const walletIds = userWallets.map(w => w.id);

    // Build where clause
    const where = {
      walletId: { [Op.in]: walletIds },
    };

    if (walletId) {
      if (!walletIds.includes(parseInt(walletId))) {
        return res.status(403).json({ error: 'Access denied to this wallet' });
      }
      where.walletId = parseInt(walletId);
    }

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = startDate;
      if (endDate) where.date[Op.lte] = endDate;
    }

    const transactions = await Transaction.findAll({
      where,
      include: [
        {
          model: Wallet,
          attributes: ['id', 'name'],
        },
      ],
      order: [['date', 'DESC'], ['createdAt', 'DESC']],
    });

    res.json({ transactions });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { walletId, type, amount, category, date, description } = req.body;

    // Get transaction with wallet
    const transaction = await Transaction.findOne({
      where: { id },
      include: [
        {
          model: Wallet,
          where: { userId },
        },
      ],
    });

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const oldWallet = transaction.Wallet;
    const oldAmount = parseFloat(transaction.amount);
    const oldType = transaction.type;

    // Update transaction
    const updateData = {};
    if (walletId !== undefined) updateData.walletId = walletId;
    if (type !== undefined) updateData.type = type;
    if (amount !== undefined) updateData.amount = parseFloat(amount);
    if (category !== undefined) updateData.category = category;
    if (date !== undefined) updateData.date = date;
    if (description !== undefined) updateData.description = description;

    await transaction.update(updateData);

    // Revert old wallet balance
    const oldBalanceChange = oldType === 'income' ? -oldAmount : oldAmount;
    await oldWallet.increment('balance', { by: oldBalanceChange });

    // Update new wallet balance if changed
    if (walletId && walletId !== oldWallet.id) {
      const newWallet = await Wallet.findOne({
        where: { id: walletId, userId },
      });
      if (!newWallet) {
        return res.status(404).json({ error: 'New wallet not found' });
      }
      const newAmount = parseFloat(updateData.amount || amount);
      const newType = updateData.type || type;
      const newBalanceChange = newType === 'income' ? newAmount : -newAmount;
      await newWallet.increment('balance', { by: newBalanceChange });
    } else {
      // Same wallet, update balance with difference
      const newAmount = parseFloat(updateData.amount || amount);
      const newType = updateData.type || type;
      const newBalanceChange = newType === 'income' ? newAmount : -newAmount;
      await oldWallet.increment('balance', { by: newBalanceChange });
    }

    res.json({
      message: 'Transaction updated successfully',
      transaction,
    });
  } catch (error) {
    console.error('Update transaction error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Get transaction with wallet
    const transaction = await Transaction.findOne({
      where: { id },
      include: [
        {
          model: Wallet,
          where: { userId },
        },
      ],
    });

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const wallet = transaction.Wallet;
    const amount = parseFloat(transaction.amount);
    const type = transaction.type;

    // Revert wallet balance
    const balanceChange = type === 'income' ? -amount : amount;
    await wallet.increment('balance', { by: balanceChange });

    // Delete transaction
    await transaction.destroy();

    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

