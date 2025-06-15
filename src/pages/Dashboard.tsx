
import React, { useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { isAuthenticated, profile, loading, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Redirect admins to admin panel
  useEffect(() => {
    if (!loading && isAuthenticated && isAdmin) {
      console.log('Redirecting admin user to admin panel');
      navigate('/admin', { replace: true });
    }
  }, [loading, isAuthenticated, isAdmin, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Don't render dashboard for admins (they'll be redirected)
  if (isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-lg">Redirecting to admin panel...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back, {profile?.name}!</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-2">My Listings</h3>
            <p className="text-gray-600 text-sm mb-4">Manage your business listings</p>
            <div className="text-2xl font-bold text-blue-600">0</div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Reviews</h3>
            <p className="text-gray-600 text-sm mb-4">Total reviews received</p>
            <div className="text-2xl font-bold text-green-600">0</div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="font-semibold text-lg text-gray-900 mb-2">Views</h3>
            <p className="text-gray-600 text-sm mb-4">Profile views this month</p>
            <div className="text-2xl font-bold text-purple-600">0</div>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-lg shadow-sm border p-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button className="p-4 border rounded-lg hover:bg-gray-50 text-left">
              <h4 className="font-medium text-gray-900">Add New Listing</h4>
              <p className="text-sm text-gray-600">Create a new business listing</p>
            </button>
            <button className="p-4 border rounded-lg hover:bg-gray-50 text-left">
              <h4 className="font-medium text-gray-900">Manage Reviews</h4>
              <p className="text-sm text-gray-600">Respond to customer reviews</p>
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;
