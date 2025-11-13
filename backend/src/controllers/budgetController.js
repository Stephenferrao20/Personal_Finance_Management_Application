import { Budget, Transaction, Wallet } from '../models/index.js';
import { Op } from 'sequelize';

export const createBudget = async (req, res) => {
  try {
    const { category, amount, month } = req.body;
    const userId = req.user.userId;

    if (!category || !amount || !month) {
      return res.status(400).json({ error: 'Category, amount, and month are required' });
    }

    // Validate month format (YYYY-MM)
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ error: 'Month must be in YYYY-MM format' });
    }

    // Check if budget already exists for this category and month
    const existingBudget = await Budget.findOne({
      where: { userId, category, month },
    });

    if (existingBudget) {
      return res.status(400).json({ error: 'Budget already exists for this category and month' });
    }

    const budget = await Budget.create({
      userId,
      category,
      amount: parseFloat(amount),
      month,
    });

    res.status(201).json({
      message: 'Budget created successfully',
      budget,
    });
  } catch (error) {
    console.error('Create budget error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getBudgets = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { month } = req.query;

    // Default to current month if not provided
    const targetMonth = month || new Date().toISOString().slice(0, 7);

    const where = { userId, month: targetMonth };

    const budgets = await Budget.findAll({
      where,
      order: [['category', 'ASC']],
    });

    // Calculate spending for each budget
    const userWallets = await Wallet.findAll({
      where: { userId },
      attributes: ['id'],
    });
    const walletIds = userWallets.map(w => w.id);

    const startDate = `${targetMonth}-01`;
    const endDate = `${targetMonth}-31`;

    const transactions = await Transaction.findAll({
      where: {
        walletId: { [Op.in]: walletIds },
        type: 'expense',
        date: {
          [Op.gte]: startDate,
          [Op.lte]: endDate,
        },
      },
      attributes: ['category', 'amount'],
    });

    // Calculate spending per category
    const spendingByCategory = {};
    transactions.forEach(t => {
      const category = t.category;
      const amount = parseFloat(t.amount);
      spendingByCategory[category] = (spendingByCategory[category] || 0) + amount;
    });

    // Add spending info to budgets
    const budgetsWithSpending = budgets.map(budget => {
      const spending = spendingByCategory[budget.category] || 0;
      const remaining = parseFloat(budget.amount) - spending;
      const percentage = parseFloat(budget.amount) > 0 
        ? (spending / parseFloat(budget.amount)) * 100 
        : 0;

      return {
        ...budget.toJSON(),
        spending,
        remaining,
        percentage: Math.round(percentage * 100) / 100,
        isExceeded: spending > parseFloat(budget.amount),
        isApproaching: percentage >= 80 && percentage < 100,
      };
    });

    res.json({ budgets: budgetsWithSpending });
  } catch (error) {
    console.error('Get budgets error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

