import User from './User.js';
import Wallet from './Wallet.js';
import Transaction from './Transaction.js';
import Budget from './Budget.js';
import sequelize from '../config/database.js';

// Initialize database and sync models
export const initDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    // Sync all models
    await sequelize.sync({ alter: true });
    console.log('Database models synchronized.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    throw error;
  }
};

export { User, Wallet, Transaction, Budget };

