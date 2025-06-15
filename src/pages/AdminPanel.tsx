
import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { useCategories } from '@/contexts/CategoryContext';
import { useListings } from '@/contexts/ListingContext';
import { UserManagement } from '@/components/admin/UserManagement';
import { AdminUserActions } from '@/components/admin/AdminUserActions';
import { AdminLoginInfo } from '@/components/admin/AdminLoginInfo';

const AdminPanel = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const { categories } = useCategories();
  const { listings } = useListings();

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  const activeListings = listings.filter(listing => listing.status === 'active');
  const pendingListings = listings.filter(listing => listing.status === 'pending');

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
            <div className="text-2xl font-bold text-blue-600">{listings.length}</div>
            <p className="text-sm text-gray-500 mt-1">{pendingListings.length} pending</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Active Listings</h3>
            <div className="text-2xl font-bold text-green-600">{activeListings.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Categories</h3>
            <div className="text-2xl font-bold text-purple-600">{categories.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Reviews</h3>
            <div className="text-2xl font-bold text-orange-600">0</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2 space-y-6">
            <AdminLoginInfo />
            <UserManagement />
          </div>
          <div>
            <AdminUserActions />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link to="/admin/categories" className="block">
                <div className="w-full p-3 border rounded-lg hover:bg-gray-50 text-left transition-colors">
                  <h4 className="font-medium text-gray-900">Manage Categories</h4>
                  <p className="text-sm text-gray-600">Add, edit, or delete categories</p>
                </div>
              </Link>
              <button className="w-full p-3 border rounded-lg hover:bg-gray-50 text-left">
                <h4 className="font-medium text-gray-900">Review Listings</h4>
                <p className="text-sm text-gray-600">Approve or reject pending listings</p>
              </button>
              <button className="w-full p-3 border rounded-lg hover:bg-gray-50 text-left">
                <h4 className="font-medium text-gray-900">System Analytics</h4>
                <p className="text-sm text-gray-600">View platform performance metrics</p>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {pendingListings.slice(0, 3).map((listing) => (
                <div key={listing.id} className="text-sm">
                  <p className="text-gray-900">New listing submitted</p>
                  <p className="text-gray-500">{listing.name} - {new Date(listing.created_at).toLocaleDateString()}</p>
                </div>
              ))}
              {pendingListings.length === 0 && (
                <div className="text-sm text-gray-500">
                  <p>No recent activity</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminPanel;
