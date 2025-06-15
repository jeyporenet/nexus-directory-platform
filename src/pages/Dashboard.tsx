
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { useListings } from '@/contexts/ListingContext';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Building2, Eye, Star, Plus, Settings } from 'lucide-react';

const Dashboard = () => {
  const { isAuthenticated, profile, loading, isAdmin, user } = useAuth();
  const { getUserListings } = useListings();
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

  const userListings = user ? getUserListings(user.id) : [];
  const activeListings = userListings.filter(l => l.status === 'active');
  const totalReviews = userListings.reduce((sum, listing) => sum + listing.review_count, 0);
  const averageRating = userListings.length > 0 
    ? userListings.reduce((sum, listing) => sum + (listing.average_rating || 0), 0) / userListings.length 
    : 0;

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
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-lg text-gray-900 mb-2">My Listings</h3>
                <p className="text-gray-600 text-sm mb-4">
                  {activeListings.length} active of {userListings.length} total
                </p>
                <div className="text-2xl font-bold text-blue-600">{userListings.length}</div>
              </div>
              <Building2 className="h-8 w-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-lg text-gray-900 mb-2">Reviews</h3>
                <p className="text-gray-600 text-sm mb-4">Total reviews received</p>
                <div className="text-2xl font-bold text-green-600">{totalReviews}</div>
              </div>
              <Star className="h-8 w-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-lg text-gray-900 mb-2">Average Rating</h3>
                <p className="text-gray-600 text-sm mb-4">Across all listings</p>
                <div className="text-2xl font-bold text-purple-600">
                  {averageRating > 0 ? averageRating.toFixed(1) : '0.0'}
                </div>
              </div>
              <Eye className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-lg shadow-sm border p-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link to="/add-listing">
              <div className="p-4 border rounded-lg hover:bg-gray-50 text-left cursor-pointer transition-colors">
                <div className="flex items-center gap-3 mb-2">
                  <Plus className="h-5 w-5 text-blue-600" />
                  <h4 className="font-medium text-gray-900">Add New Listing</h4>
                </div>
                <p className="text-sm text-gray-600">Create a new business listing</p>
              </div>
            </Link>
            <Link to="/my-listings">
              <div className="p-4 border rounded-lg hover:bg-gray-50 text-left cursor-pointer transition-colors">
                <div className="flex items-center gap-3 mb-2">
                  <Settings className="h-5 w-5 text-green-600" />
                  <h4 className="font-medium text-gray-900">Manage Listings</h4>
                </div>
                <p className="text-sm text-gray-600">Edit and manage your existing listings</p>
              </div>
            </Link>
          </div>
        </div>

        {userListings.length === 0 && (
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-blue-900 mb-2">Get Started</h3>
            <p className="text-blue-800 mb-4">
              You haven't created any listings yet. Start by adding your first business listing.
            </p>
            <Link to="/add-listing">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Listing
              </Button>
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;
