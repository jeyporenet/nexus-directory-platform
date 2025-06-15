
import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate, useLocation } from 'react-router-dom';
import { useCategories } from '@/contexts/CategoryContext';
import { useListings } from '@/contexts/ListingContext';
import { UserManagement } from '@/components/admin/UserManagement';
import { AdminUserActions } from '@/components/admin/AdminUserActions';
import { AdminLoginInfo } from '@/components/admin/AdminLoginInfo';
import { AdminStats } from '@/components/admin/AdminStats';
import { AdminQuickActions } from '@/components/admin/AdminQuickActions';
import { AdminNavigation } from '@/components/admin/AdminNavigation';

const AdminPanel = () => {
  const { isAuthenticated, isAdmin, loading: authLoading } = useAuth();
  const { categories } = useCategories();
  const { listings } = useListings();
  const location = useLocation();

  // Show loading while auth is being determined
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  // Redirect if not authenticated or not admin
  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-gray-600 mt-2">Manage your directory platform</p>
        </div>

        <AdminNavigation />

        <AdminStats listings={listings} categories={categories} />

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
          <AdminQuickActions />

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              {listings
                .filter(listing => listing.status === 'pending')
                .slice(0, 3)
                .map((listing) => (
                  <div key={listing.id} className="text-sm">
                    <p className="text-gray-900">New listing submitted</p>
                    <p className="text-gray-500">
                      {listing.name} - {new Date(listing.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              {listings.filter(listing => listing.status === 'pending').length === 0 && (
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
