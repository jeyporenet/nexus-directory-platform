
import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';

const AdminPanel = () => {
  const { isAuthenticated, isAdmin } = useAuth();

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-gray-600 mt-2">Manage your directory platform</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Total Listings</h3>
            <div className="text-2xl font-bold text-blue-600">2</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Active Users</h3>
            <div className="text-2xl font-bold text-green-600">1</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Categories</h3>
            <div className="text-2xl font-bold text-purple-600">8</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Reviews</h3>
            <div className="text-2xl font-bold text-orange-600">0</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full p-3 border rounded-lg hover:bg-gray-50 text-left">
                <h4 className="font-medium text-gray-900">Manage Categories</h4>
                <p className="text-sm text-gray-600">Add, edit, or delete categories</p>
              </button>
              <button className="w-full p-3 border rounded-lg hover:bg-gray-50 text-left">
                <h4 className="font-medium text-gray-900">Review Listings</h4>
                <p className="text-sm text-gray-600">Approve or reject pending listings</p>
              </button>
              <button className="w-full p-3 border rounded-lg hover:bg-gray-50 text-left">
                <h4 className="font-medium text-gray-900">Manage Users</h4>
                <p className="text-sm text-gray-600">View and manage user accounts</p>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              <div className="text-sm">
                <p className="text-gray-900">New listing submitted</p>
                <p className="text-gray-500">Tony's Italian Kitchen - 2 hours ago</p>
              </div>
              <div className="text-sm">
                <p className="text-gray-900">User registered</p>
                <p className="text-gray-500">business@nexus.com - 1 day ago</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminPanel;
