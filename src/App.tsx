import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import Index from '@/pages/Index';
import Search from '@/pages/Search';
import CategoryView from '@/pages/CategoryView';
import ListingDetail from '@/pages/ListingDetail';
import AddListing from '@/pages/AddListing';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import Dashboard from '@/pages/Dashboard';
import AdminPanel from '@/pages/AdminPanel';
import CategoryManagement from '@/pages/CategoryManagement';
import NotFound from '@/pages/NotFound';
import { AuthProvider } from '@/contexts/AuthContext';
import { CategoryProvider } from '@/contexts/CategoryContext';
import { ListingProvider } from '@/contexts/ListingContext';
import { QueryClient } from 'react-query';

function App() {
  return (
    <QueryClient>
      <AuthProvider>
        <CategoryProvider>
          <ListingProvider>
            <div className="min-h-screen bg-background">
              <Toaster />
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/search" element={<Search />} />
                <Route path="/category/:slug" element={<CategoryView />} />
                <Route path="/listing/:slug" element={<ListingDetail />} />
                <Route path="/add-listing" element={<AddListing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/admin" element={<AdminPanel />} />
                <Route path="/admin/categories" element={<CategoryManagement />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </ListingProvider>
        </CategoryProvider>
      </AuthProvider>
    </QueryClient>
  );
}

export default App;
