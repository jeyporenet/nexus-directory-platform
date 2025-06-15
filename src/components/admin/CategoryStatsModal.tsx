
import React from 'react';
import { useListings } from '@/contexts/ListingContext';
import { useCategories, Category } from '@/contexts/CategoryContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BarChart3 } from 'lucide-react';
import { CategoryStatsCards } from './stats/CategoryStatsCards';
import { StatusBreakdownCard } from './stats/StatusBreakdownCard';
import { SubcategoryPerformanceCard } from './stats/SubcategoryPerformanceCard';
import { RecentActivityCard } from './stats/RecentActivityCard';
import { calculateCategoryStats, calculateSubCategoryStats } from '@/utils/categoryStatsUtils';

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

  const stats = calculateCategoryStats(category, listings, categories, getSubCategories);
  const subCategoryStats = calculateSubCategoryStats(category.id, listings, getSubCategories);
  const directListings = listings.filter(listing => listing.category_id === category.id);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Category Statistics: {category.name}
          </DialogTitle>
        </DialogHeader>

        <CategoryStatsCards
          totalListings={stats.totalListings}
          directListings={stats.directListings}
          subCategoriesCount={stats.subcategories}
          averageRating={stats.averageRating}
          ratedListingsCount={stats.ratedListingsCount}
          categoryRank={stats.categoryRank}
          totalCategories={categories.length}
          popularityPercentile={stats.popularityPercentile}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <StatusBreakdownCard
            statusBreakdown={stats.statusBreakdown}
            totalListings={stats.directListings}
            featuredCount={stats.featuredCount}
            premiumCount={stats.premiumCount}
          />

          <SubcategoryPerformanceCard
            subCategoryStats={subCategoryStats}
          />
        </div>

        <RecentActivityCard listings={directListings} />
      </DialogContent>
    </Dialog>
  );
};
