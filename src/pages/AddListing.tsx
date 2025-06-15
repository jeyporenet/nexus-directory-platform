
import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';

const AddListing = () => {
  const { isAuthenticated, isBusiness, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Add New Listing</h1>
          <p className="text-gray-600 mt-2">Create a new business listing to reach more customers</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-8">
          <div className="text-center py-12">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Coming Soon</h3>
            <p className="text-gray-600">
              The listing creation form is being built. This will include business details, 
              location information, category selection, and photo uploads.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AddListing;
