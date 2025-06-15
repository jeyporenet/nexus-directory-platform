
import React from 'react';
import { useCategories } from '@/contexts/CategoryContext';
import { useListings } from '@/contexts/ListingContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { BarChart3, TrendingUp, Users, FileText } from 'lucide-react';

export const CategoryAnalytics = () => {
  const { categories } = useCategories();
  const { listings } = useListings();

  const totalListings = listings.length;
  const categorizedListings = listings.filter(listing => listing.category_id).length;
  const rootCategories = categories.filter(cat => !cat.parent_id);
  const subCategories = categories.filter(cat => cat.parent_id);

  const categoryStats = categories.map(category => {
    const categoryListings = listings.filter(listing => listing.category_id === category.id);
    return {
      ...category,
      listingCount: categoryListings.length,
      percentage: totalListings > 0 ? (categoryListings.length / totalListings) * 100 : 0,
    };
  }).sort((a, b) => b.listingCount - a.listingCount);

  const topCategories = categoryStats.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
              {totalListings > 0 ? Math.round((categorizedListings / totalListings) * 100) : 0}% coverage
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
              {topCategories.length > 0 ? topCategories[0].listingCount : 0}
            </div>
            <p className="text-sm text-gray-600">Most Popular</p>
            <div className="text-xs text-gray-500 mt-1">
              {topCategories.length > 0 ? topCategories[0].name : 'None'}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Top Categories by Listings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topCategories.map(category => (
                <div key={category.id} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{category.name}</span>
                    <Badge variant="outline">{category.listingCount} listings</Badge>
                  </div>
                  <Progress value={category.percentage} className="h-2" />
                  <div className="text-xs text-gray-500">
                    {category.percentage.toFixed(1)}% of all listings
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Category Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Active Categories</span>
                <Badge variant="default">
                  {categories.filter(cat => cat.status === 'active' || !cat.status).length}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Inactive Categories</span>
                <Badge variant="secondary">
                  {categories.filter(cat => cat.status === 'inactive').length}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Archived Categories</span>
                <Badge variant="outline">
                  {categories.filter(cat => cat.status === 'archived').length}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Empty Categories</span>
                <Badge variant="destructive">
                  {categories.filter(cat => 
                    !listings.some(listing => listing.category_id === cat.id)
                  ).length}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
