
import React from 'react';
import { useListings } from '@/contexts/ListingContext';
import { useCategories, Category } from '@/contexts/CategoryContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { BarChart3, TrendingUp, Users, Star } from 'lucide-react';

interface CategoryStatsModalProps {
  category: Category;
  onClose: () => void;
}

export const CategoryStatsModal: React.FC<CategoryStatsModalProps> = ({
  category,
  onClose,
}) => {
  const { listings } = useListings();
  const { categories, getSubCategories } = useCategories();

  const directListings = listings.filter(listing => listing.category_id === category.id);
  const subCategories = getSubCategories(category.id);
  
  const subCategoryStats = subCategories.map(subCat => {
    const subListings = listings.filter(listing => listing.category_id === subCat.id);
    return {
      category: subCat,
      listingCount: subListings.length,
      averageRating: subListings.length > 0 
        ? subListings.reduce((acc, listing) => acc + (listing.average_rating || 0), 0) / subListings.length
        : 0,
    };
  });

  const totalListings = directListings.length + subCategoryStats.reduce((acc, stat) => acc + stat.listingCount, 0);
  const averageRating = directListings.length > 0 
    ? directListings.reduce((acc, listing) => acc + (listing.average_rating || 0), 0) / directListings.length
    : 0;

  const statusBreakdown = {
    active: directListings.filter(l => l.status === 'active').length,
    pending: directListings.filter(l => l.status === 'pending').length,
    suspended: directListings.filter(l => l.status === 'suspended').length,
    expired: directListings.filter(l => l.status === 'expired').length,
  };

  const featuredCount = directListings.filter(l => l.is_featured).length;
  const premiumCount = directListings.filter(l => l.is_premium).length;

  // Calculate category popularity compared to others
  const allCategoryListingCounts = categories.map(cat => ({
    id: cat.id,
    count: listings.filter(l => l.category_id === cat.id).length,
  }));
  
  const sortedCounts = allCategoryListingCounts.sort((a, b) => b.count - a.count);
  const categoryRank = sortedCounts.findIndex(item => item.id === category.id) + 1;
  const popularityPercentile = ((categories.length - categoryRank + 1) / categories.length) * 100;

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Category Statistics: {category.name}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{totalListings}</div>
              <p className="text-sm text-gray-600">Total Listings</p>
              <div className="text-xs text-gray-500 mt-1">
                {directListings.length} direct + {totalListings - directListings.length} in subcategories
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{subCategories.length}</div>
              <p className="text-sm text-gray-600">Subcategories</p>
              <div className="text-xs text-gray-500 mt-1">
                Rank #{categoryRank} of {categories.length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-600">{averageRating.toFixed(1)}</div>
              <p className="text-sm text-gray-600">Avg Rating</p>
              <div className="flex items-center justify-center mt-1">
                <Star className="h-3 w-3 text-yellow-400 fill-current" />
                <span className="text-xs text-gray-500 ml-1">
                  {directListings.filter(l => l.average_rating).length} rated
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">{popularityPercentile.toFixed(0)}%</div>
              <p className="text-sm text-gray-600">Popularity</p>
              <div className="text-xs text-gray-500 mt-1">
                <TrendingUp className="h-3 w-3 inline mr-1" />
                Percentile
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Listing Status Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm">Active</span>
                  <span className="text-sm font-medium">{statusBreakdown.active}</span>
                </div>
                <Progress value={(statusBreakdown.active / directListings.length) * 100} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm">Pending</span>
                  <span className="text-sm font-medium">{statusBreakdown.pending}</span>
                </div>
                <Progress value={(statusBreakdown.pending / directListings.length) * 100} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm">Suspended</span>
                  <span className="text-sm font-medium">{statusBreakdown.suspended}</span>
                </div>
                <Progress value={(statusBreakdown.suspended / directListings.length) * 100} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm">Expired</span>
                  <span className="text-sm font-medium">{statusBreakdown.expired}</span>
                </div>
                <Progress value={(statusBreakdown.expired / directListings.length) * 100} className="h-2" />
              </div>

              <div className="pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Featured Listings</span>
                  <Badge variant={featuredCount > 0 ? "default" : "secondary"}>
                    {featuredCount}
                  </Badge>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-sm">Premium Listings</span>
                  <Badge variant={premiumCount > 0 ? "default" : "secondary"}>
                    {premiumCount}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Subcategory Performance</CardTitle>
            </CardHeader>
            <CardContent>
              {subCategoryStats.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No subcategories</p>
              ) : (
                <div className="space-y-3">
                  {subCategoryStats
                    .sort((a, b) => b.listingCount - a.listingCount)
                    .map(stat => (
                      <div key={stat.category.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                        <div>
                          <div className="font-medium text-sm">{stat.category.name}</div>
                          <div className="text-xs text-gray-500">{stat.category.slug}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">{stat.listingCount} listings</div>
                          {stat.averageRating > 0 && (
                            <div className="text-xs text-gray-500 flex items-center">
                              <Star className="h-3 w-3 text-yellow-400 fill-current mr-1" />
                              {stat.averageRating.toFixed(1)}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {directListings
                .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                .slice(0, 5)
                .map(listing => (
                  <div key={listing.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <div className="font-medium text-sm">{listing.name}</div>
                      <div className="text-xs text-gray-500">{listing.city}, {listing.state}</div>
                    </div>
                    <div className="text-right">
                      <Badge variant={listing.status === 'active' ? 'default' : 'secondary'}>
                        {listing.status}
                      </Badge>
                      <div className="text-xs text-gray-500 mt-1">
                        {new Date(listing.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              {directListings.length === 0 && (
                <p className="text-gray-500 text-center py-4">No listings in this category</p>
              )}
            </div>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
};
