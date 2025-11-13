import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';
import Layout from '../components/Layout';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { data: walletsData } = useQuery({
    queryKey: ['wallets'],
    queryFn: async () => {
      const res = await api.get('/wallets');
      return res.data;
    },
  });

  const { data: reportData } = useQuery({
    queryKey: ['report'],
    queryFn: async () => {
      const res = await api.get('/report');
      return res.data;
    },
  });

  const totalBalance = walletsData?.wallets?.reduce(
    (sum, wallet) => sum + parseFloat(wallet.balance || 0),
    0
  ) || 0;

  return (
    <Layout>
      <div className="px-4 py-6 sm:px-0">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h1>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="text-2xl">💰</div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Balance
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      ₹{totalBalance.toFixed(2)}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="text-2xl">📈</div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Income
                    </dt>
                    <dd className="text-lg font-medium text-green-600">
                      ₹{reportData?.totalIncome?.toFixed(2) || '0.00'}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="text-2xl">📉</div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Expenses
                    </dt>
                    <dd className="text-lg font-medium text-red-600">
                      ₹{reportData?.totalExpenses?.toFixed(2) || '0.00'}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="text-2xl">💵</div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Net Savings
                    </dt>
                    <dd
                      className={`text-lg font-medium ${
                        (reportData?.netSavings || 0) >= 0
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}
                    >
                      ₹{reportData?.netSavings?.toFixed(2) || '0.00'}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Wallets
              </h3>
              {walletsData?.wallets?.length > 0 ? (
                <div className="space-y-3">
                  {walletsData.wallets.slice(0, 5).map((wallet) => (
                    <div
                      key={wallet.id}
                      className="flex justify-between items-center p-3 bg-gray-50 rounded"
                    >
                      <span className="font-medium">{wallet.name}</span>
                      <span className="text-gray-600">
                        ₹{parseFloat(wallet.balance || 0).toFixed(2)}
                      </span>
                    </div>
                  ))}
                  <Link
                    to="/wallets"
                    className="block text-center text-indigo-600 hover:text-indigo-500 mt-4"
                  >
                    View all wallets →
                  </Link>
                </div>
              ) : (
                <p className="text-gray-500">No wallets yet. Create one to get started!</p>
              )}
            </div>
          </div>

          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Quick Actions
              </h3>
              <div className="space-y-3">
                <Link
                  to="/wallets"
                  className="block w-full text-left px-4 py-2 bg-indigo-50 text-indigo-700 rounded hover:bg-indigo-100"
                >
                  ➕ Create Wallet
                </Link>
                <Link
                  to="/transactions"
                  className="block w-full text-left px-4 py-2 bg-indigo-50 text-indigo-700 rounded hover:bg-indigo-100"
                >
                  ➕ Add Transaction
                </Link>
                <Link
                  to="/budgets"
                  className="block w-full text-left px-4 py-2 bg-indigo-50 text-indigo-700 rounded hover:bg-indigo-100"
                >
                  📊 Set Budget
                </Link>
                <Link
                  to="/report"
                  className="block w-full text-left px-4 py-2 bg-indigo-50 text-indigo-700 rounded hover:bg-indigo-100"
                >
                  📈 View Report
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;

