
import React, { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { CategoryList } from '@/components/admin/CategoryList';
import { CategoryForm } from '@/components/admin/CategoryForm';
import { CategorySearch } from '@/components/admin/CategorySearch';
import { CategoryAnalytics } from '@/components/admin/CategoryAnalytics';
import { CategoryBreadcrumbs } from '@/components/admin/CategoryBreadcrumbs';
import { useCategories } from '@/contexts/CategoryContext';
import { useListings } from '@/contexts/ListingContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Download, Upload, BarChart3, Filter } from 'lucide-react';

const CategoryManagement = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const { categories } = useCategories();
  const { listings } = useListings();
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('categories');

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  const totalListings = listings.length;
  const categorizedListings = listings.filter(listing => listing.category_id).length;
  const rootCategories = categories.filter(cat => !cat.parent_id);
  const subCategories = categories.filter(cat => cat.parent_id);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <CategoryBreadcrumbs />
        
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Category Management</h1>
            <p className="text-gray-600 mt-2">Manage directory categories and their hierarchy</p>
          </div>
          <Button onClick={() => setShowAddForm(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{categories.length}</div>
              <p className="text-sm text-gray-600">Total Categories</p>
              <div className="text-xs text-gray-500 mt-1">
                {rootCategories.length} root + {subCategories.length} sub
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{categorizedListings}</div>
              <p className="text-sm text-gray-600">Categorized Listings</p>
              <div className="text-xs text-gray-500 mt-1">
                {totalListings > 0 ? Math.round((categorizedListings / totalListings) * 100) : 0}% of all listings
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">
                {categories.length > 0 ? Math.round(categorizedListings / categories.length) : 0}
              </div>
              <p className="text-sm text-gray-600">Avg Listings/Category</p>
              <div className="text-xs text-gray-500 mt-1">
                Distribution efficiency
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">
                {Math.max(...categories.map(cat => 
                  listings.filter(l => l.category_id === cat.id).length
                ), 0)}
              </div>
              <p className="text-sm text-gray-600">Most Popular</p>
              <div className="text-xs text-gray-500 mt-1">
                Highest listing count
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="tools">Tools</TabsTrigger>
          </TabsList>

          <TabsContent value="categories" className="space-y-6">
            <CategorySearch 
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />

            {showAddForm && (
              <div className="mb-8">
                <CategoryForm 
                  onSuccess={() => setShowAddForm(false)}
                  onCancel={() => setShowAddForm(false)}
                />
              </div>
            )}

            <CategoryList searchQuery={searchQuery} />
          </TabsContent>

          <TabsContent value="analytics">
            <CategoryAnalytics />
          </TabsContent>

          <TabsContent value="tools">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg mb-4">Import/Export</h3>
                  <div className="space-y-4">
                    <Button variant="outline" className="w-full flex items-center gap-2">
                      <Download className="h-4 w-4" />
                      Export Categories
                    </Button>
                    <Button variant="outline" className="w-full flex items-center gap-2">
                      <Upload className="h-4 w-4" />
                      Import Categories
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg mb-4">Maintenance</h3>
                  <div className="space-y-4">
                    <Button variant="outline" className="w-full">
                      Validate Hierarchy
                    </Button>
                    <Button variant="outline" className="w-full">
                      Rebuild Tree Structure
                    </Button>
                    <Button variant="outline" className="w-full">
                      Clean Orphaned Categories
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  );
};

export default CategoryManagement;
