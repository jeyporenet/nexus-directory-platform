
import React from 'react';
import { Routes, Route, BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import Index from '@/pages/Index';
import Browse from '@/pages/Browse';
import Search from '@/pages/Search';
import CategoryView from '@/pages/CategoryView';
import ListingDetail from '@/pages/ListingDetail';
import AddListing from '@/pages/AddListing';
import EditListing from '@/pages/EditListing';
import MyListings from '@/pages/MyListings';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import Dashboard from '@/pages/Dashboard';
import AdminPanel from '@/pages/AdminPanel';
import AdminListings from '@/pages/AdminListings';
import AdminUsers from '@/pages/AdminUsers';
import AdminSettings from '@/pages/AdminSettings';
import CategoryManagement from '@/pages/CategoryManagement';
import NotFound from '@/pages/NotFound';
import { AuthProvider } from '@/contexts/AuthContext';
import { CategoryProvider } from '@/contexts/CategoryContext';
import { ListingProvider } from '@/contexts/ListingContext';

// Create a client
const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <CategoryProvider>
            <ListingProvider>
              <div className="min-h-screen bg-background">
                <Toaster />
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/browse" element={<Browse />} />
                  <Route path="/search" element={<Search />} />
                  <Route path="/category/:slug" element={<CategoryView />} />
                  <Route path="/listing/:slug" element={<ListingDetail />} />
                  <Route path="/add-listing" element={<AddListing />} />
                  <Route path="/listing/:id/edit" element={<EditListing />} />
                  <Route path="/my-listings" element={<MyListings />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/admin" element={<AdminPanel />} />
                  <Route path="/admin/listings" element={<AdminListings />} />
                  <Route path="/admin/users" element={<AdminUsers />} />
                  <Route path="/admin/settings" element={<AdminSettings />} />
                  <Route path="/admin/categories" element={<CategoryManagement />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </div>
            </ListingProvider>
          </CategoryProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
