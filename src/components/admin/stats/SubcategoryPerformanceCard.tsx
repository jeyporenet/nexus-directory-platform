
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star } from 'lucide-react';
import { Category } from '@/contexts/CategoryContext';

interface SubCategoryStat {
  category: Category;
  listingCount: number;
  averageRating: number;
}

interface SubcategoryPerformanceCardProps {
  subCategoryStats: SubCategoryStat[];
}

export const SubcategoryPerformanceCard: React.FC<SubcategoryPerformanceCardProps> = ({
  subCategoryStats,
}) => {
  return (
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
  );
};
