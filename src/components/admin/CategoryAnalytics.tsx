
import React from 'react';
import { useCategories } from '@/contexts/CategoryContext';
import { useListings } from '@/contexts/ListingContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export const CategoryAnalytics = () => {
  const { categories, getRootCategories, getSubCategories } = useCategories();
  const { listings } = useListings();

  const getCategoryListingCount = (categoryId: string) => {
    return listings.filter(listing => listing.category_id === categoryId).length;
  };

  const rootCategories = getRootCategories();
  const categoryStats = rootCategories.map(category => {
    const directListings = getCategoryListingCount(category.id);
    const subcategories = getSubCategories(category.id);
    const totalSubListings = subcategories.reduce((sum, subCat) => 
      sum + getCategoryListingCount(subCat.id), 0
    );
    
    return {
      ...category,
      directListings,
      totalListings: directListings + totalSubListings,
      subcategoryCount: subcategories.length
    };
  }).sort((a, b) => b.totalListings - a.totalListings);

  const totalListings = listings.length;
  const maxListings = Math.max(...categoryStats.map(cat => cat.totalListings), 1);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Category Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {categoryStats.map((category) => (
              <div key={category.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-medium">{category.name}</span>
                    <div className="text-sm text-gray-500">
                      {category.totalListings} listings • {category.subcategoryCount} subcategories
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{category.totalListings}</div>
                    <div className="text-sm text-gray-500">
                      {totalListings > 0 ? Math.round((category.totalListings / totalListings) * 100) : 0}%
                    </div>
                  </div>
                </div>
                <Progress 
                  value={(category.totalListings / maxListings) * 100} 
                  className="h-2"
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Root Categories</span>
                <span className="font-medium">{rootCategories.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Subcategories</span>
                <span className="font-medium">{categories.length - rootCategories.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Empty Categories</span>
                <span className="font-medium">
                  {categories.filter(cat => getCategoryListingCount(cat.id) === 0).length}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Avg Depth</span>
                <span className="font-medium">
                  {rootCategories.length > 0 ? 
                    (categories.length / rootCategories.length).toFixed(1) : '0'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Health Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Categories with Listings</span>
                <span className="font-medium">
                  {categories.filter(cat => getCategoryListingCount(cat.id) > 0).length}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Categorization Rate</span>
                <span className="font-medium">
                  {totalListings > 0 ? 
                    Math.round((listings.filter(l => l.category_id).length / totalListings) * 100) : 0}%
                </span>
              </div>
              <div className="flex justify-between">
                <span>Avg Listings per Category</span>
                <span className="font-medium">
                  {categories.length > 0 ? 
                    Math.round(listings.filter(l => l.category_id).length / categories.length) : 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Most Popular Category</span>
                <span className="font-medium text-sm">
                  {categoryStats[0]?.name.substring(0, 15) || 'N/A'}
                  {categoryStats[0]?.name.length > 15 ? '...' : ''}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
