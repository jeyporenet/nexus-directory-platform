
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useCategories } from '@/contexts/CategoryContext';
import { useListings } from '@/contexts/ListingContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Search, Grid, List, ChevronRight, Building2 } from 'lucide-react';

const Browse = () => {
  const { categories, getRootCategories, getSubCategories } = useCategories();
  const { getListingsByCategory } = useListings();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const rootCategories = getRootCategories();
  const currentCategory = selectedCategory ? categories.find(c => c.id === selectedCategory) : null;
  const subcategories = selectedCategory ? getSubCategories(selectedCategory) : [];
  const categoryListings = selectedCategory ? getListingsByCategory(selectedCategory) : [];

  const filteredCategories = rootCategories.filter(category =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCategoryStats = (categoryId: string) => {
    const listings = getListingsByCategory(categoryId);
    const subs = getSubCategories(categoryId);
    return {
      listingCount: listings.length,
      subcategoryCount: subs.length
    };
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Browse Categories</h1>
              <p className="text-gray-600 mt-2">Discover businesses by category</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Breadcrumbs */}
          {currentCategory && (
            <Breadcrumb className="mb-4">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink 
                    onClick={() => setSelectedCategory(null)}
                    className="cursor-pointer"
                  >
                    Browse
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{currentCategory.name}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          )}

          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Category View */}
        {!selectedCategory ? (
          // Root Categories View
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {filteredCategories.map((category) => {
              const stats = getCategoryStats(category.id);
              return (
                <Card key={category.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{category.name}</CardTitle>
                      <ChevronRight className="h-5 w-5 text-gray-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    {category.description && (
                      <p className="text-gray-600 text-sm mb-4">{category.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Building2 className="h-4 w-4" />
                        <span>{stats.listingCount} businesses</span>
                      </div>
                      {stats.subcategoryCount > 0 && (
                        <div className="flex items-center gap-1">
                          <Grid className="h-4 w-4" />
                          <span>{stats.subcategoryCount} subcategories</span>
                        </div>
                      )}
                    </div>
                    <div className="mt-4">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setSelectedCategory(category.id)}
                        className="w-full"
                      >
                        Explore Category
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          // Selected Category View
          <div className="space-y-8">
            {/* Category Header */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{currentCategory?.name}</h2>
              {currentCategory?.description && (
                <p className="text-gray-600">{currentCategory.description}</p>
              )}
            </div>

            {/* Subcategories */}
            {subcategories.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Subcategories</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                  {subcategories.map((subcategory) => {
                    const stats = getCategoryStats(subcategory.id);
                    return (
                      <Link
                        key={subcategory.id}
                        to={`/category/${subcategory.slug}`}
                        className="block p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900">{subcategory.name}</h4>
                            <p className="text-sm text-gray-500">{stats.listingCount} businesses</p>
                          </div>
                          <ChevronRight className="h-4 w-4 text-gray-400" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Category Listings */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Businesses in {currentCategory?.name} ({categoryListings.length})
                </h3>
                <Link to={`/category/${currentCategory?.slug}`}>
                  <Button variant="outline" size="sm">
                    View All
                  </Button>
                </Link>
              </div>

              {categoryListings.length === 0 ? (
                <div className="text-center py-8">
                  <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No businesses found in this category yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {categoryListings.slice(0, 6).map((listing) => (
                    <Link
                      key={listing.id}
                      to={`/listing/${listing.slug}`}
                      className="block border rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-gray-900">{listing.name}</h4>
                        {listing.is_featured && (
                          <Badge variant="secondary">Featured</Badge>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mb-2 line-clamp-2">{listing.description}</p>
                      <p className="text-gray-500 text-sm">{listing.city}, {listing.state}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Browse;
