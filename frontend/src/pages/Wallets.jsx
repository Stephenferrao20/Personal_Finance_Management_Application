import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import Layout from '../components/Layout';

const Wallets = () => {
  const [walletName, setWalletName] = useState('');
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['wallets'],
    queryFn: async () => {
      const res = await api.get('/wallets');
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (name) => {
      const res = await api.post('/wallets', { name });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['wallets']);
      setWalletName('');
      setShowForm(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/wallets/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['wallets']);
      queryClient.invalidateQueries(['transactions']);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (walletName.trim()) {
      createMutation.mutate(walletName);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this wallet?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <Layout>
      <div className="px-4 py-6 sm:px-0">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Wallets</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
          >
            {showForm ? 'Cancel' : '+ New Wallet'}
          </button>
        </div>

        {showForm && (
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label
                  htmlFor="walletName"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Wallet Name
                </label>
                <input
                  type="text"
                  id="walletName"
                  value={walletName}
                  onChange={(e) => setWalletName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="e.g., Cash, HDFC Bank"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={createMutation.isLoading}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
              >
                {createMutation.isLoading ? 'Creating...' : 'Create Wallet'}
              </button>
            </form>
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-8">Loading...</div>
        ) : data?.wallets?.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.wallets.map((wallet) => (
              <div
                key={wallet.id}
                className="bg-white shadow rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-semibold text-gray-900">
                    {wallet.name}
                  </h3>
                  <button
                    onClick={() => handleDelete(wallet.id)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Delete
                  </button>
                </div>
                <div className="text-2xl font-bold text-indigo-600">
                  ₹{parseFloat(wallet.balance || 0).toFixed(2)}
                </div>
                <div className="text-sm text-gray-500 mt-2">
                  Created: {new Date(wallet.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg p-8 text-center">
            <p className="text-gray-500">No wallets yet. Create your first wallet to get started!</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Wallets;

