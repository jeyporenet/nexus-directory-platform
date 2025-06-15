
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Star, TrendingUp } from 'lucide-react';
import { Category } from '@/contexts/CategoryContext';

interface CategoryStatsCardsProps {
  totalListings: number;
  directListings: number;
  subCategoriesCount: number;
  averageRating: number;
  ratedListingsCount: number;
  categoryRank: number;
  totalCategories: number;
  popularityPercentile: number;
}

export const CategoryStatsCards: React.FC<CategoryStatsCardsProps> = ({
  totalListings,
  directListings,
  subCategoriesCount,
  averageRating,
  ratedListingsCount,
  categoryRank,
  totalCategories,
  popularityPercentile,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{totalListings}</div>
          <p className="text-sm text-gray-600">Total Listings</p>
          <div className="text-xs text-gray-500 mt-1">
            {directListings} direct + {totalListings - directListings} in subcategories
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{subCategoriesCount}</div>
          <p className="text-sm text-gray-600">Subcategories</p>
          <div className="text-xs text-gray-500 mt-1">
            Rank #{categoryRank} of {totalCategories}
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
              {ratedListingsCount} rated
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
  );
};
