import { Transaction, Wallet } from '../models/index.js';
import { Op } from 'sequelize';

export const getReport = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { month } = req.query;

    // Default to current month if not provided
    const targetMonth = month || new Date().toISOString().slice(0, 7);
    const startDate = `${targetMonth}-01`;
    const endDate = `${targetMonth}-31`;

    // Get user's wallets
    const userWallets = await Wallet.findAll({
      where: { userId },
      attributes: ['id'],
    });
    const walletIds = userWallets.map(w => w.id);

    // Get all transactions for the month
    const transactions = await Transaction.findAll({
      where: {
        walletId: { [Op.in]: walletIds },
        date: {
          [Op.gte]: startDate,
          [Op.lte]: endDate,
        },
      },
    });

    // Calculate totals
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(transaction => {
      const amount = parseFloat(transaction.amount);
      if (transaction.type === 'income') {
        totalIncome += amount;
      } else {
        totalExpenses += amount;
      }
    });

    const netSavings = totalIncome - totalExpenses;

    // Get expenses by category
    const expensesByCategory = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const category = t.category;
        const amount = parseFloat(t.amount);
        expensesByCategory[category] = (expensesByCategory[category] || 0) + amount;
      });

    res.json({
      month: targetMonth,
      totalIncome: Math.round(totalIncome * 100) / 100,
      totalExpenses: Math.round(totalExpenses * 100) / 100,
      netSavings: Math.round(netSavings * 100) / 100,
      expensesByCategory,
      transactionCount: transactions.length,
    });
  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

