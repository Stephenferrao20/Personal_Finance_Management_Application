import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import Layout from '../components/Layout';

const Budgets = () => {
  const [showForm, setShowForm] = useState(false);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [formData, setFormData] = useState({
    category: '',
    amount: '',
    month: new Date().toISOString().slice(0, 7),
  });

  const queryClient = useQueryClient();

  const { data: budgetsData, isLoading } = useQuery({
    queryKey: ['budgets', month],
    queryFn: async () => {
      const res = await api.get(`/budgets?month=${month}`);
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const res = await api.post('/budgets', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['budgets']);
      setFormData({
        category: '',
        amount: '',
        month: new Date().toISOString().slice(0, 7),
      });
      setShowForm(false);
    },
  });

  const categories = [
    'Food',
    'Transport',
    'Shopping',
    'Bills',
    'Entertainment',
    'Healthcare',
    'Education',
    'Other',
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const getStatusColor = (budget) => {
    if (budget.isExceeded) return 'bg-red-100 text-red-800';
    if (budget.isApproaching) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  const getStatusText = (budget) => {
    if (budget.isExceeded) return 'Exceeded';
    if (budget.isApproaching) return 'Approaching Limit';
    return 'On Track';
  };

  return (
    <Layout>
      <div className="px-4 py-6 sm:px-0">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Budgets</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
          >
            {showForm ? 'Cancel' : '+ New Budget'}
          </button>
        </div>

        {/* Month Selector */}
        <div className="bg-white shadow rounded-lg p-4 mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Month
          </label>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {/* Form */}
        {showForm && (
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h3 className="text-lg font-medium mb-4">New Budget</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Month *
                  </label>
                  <input
                    type="month"
                    value={formData.month}
                    onChange={(e) =>
                      setFormData({ ...formData, month: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={createMutation.isLoading}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
              >
                {createMutation.isLoading ? 'Creating...' : 'Create Budget'}
              </button>
            </form>
          </div>
        )}

        {/* Budgets List */}
        {isLoading ? (
          <div className="text-center py-8">Loading...</div>
        ) : budgetsData?.budgets?.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {budgetsData.budgets.map((budget) => (
              <div
                key={budget.id}
                className="bg-white shadow rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {budget.category}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Budget: ₹{parseFloat(budget.amount).toFixed(2)}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                      budget
                    )}`}
                  >
                    {getStatusText(budget)}
                  </span>
                </div>
                <div className="mb-2">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Spent</span>
                    <span className="font-medium">
                      ₹{budget.spending.toFixed(2)} / ₹
                      {parseFloat(budget.amount).toFixed(2)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        budget.isExceeded
                          ? 'bg-red-500'
                          : budget.isApproaching
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                      }`}
                      style={{
                        width: `${
                          Math.min(
                            (budget.spending / parseFloat(budget.amount)) * 100,
                            100
                          ) || 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Remaining</span>
                  <span
                    className={`font-medium ${
                      budget.remaining >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    ₹{budget.remaining.toFixed(2)}
                  </span>
                </div>
                {budget.isApproaching && !budget.isExceeded && (
                  <div className="mt-3 text-sm text-yellow-700 bg-yellow-50 p-2 rounded">
                    ⚠️ You're approaching your budget limit!
                  </div>
                )}
                {budget.isExceeded && (
                  <div className="mt-3 text-sm text-red-700 bg-red-50 p-2 rounded">
                    ⚠️ You've exceeded your budget limit!
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg p-8 text-center">
            <p className="text-gray-500">
              No budgets set for this month. Create a budget to track your spending!
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Budgets;

