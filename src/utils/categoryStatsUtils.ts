
import { Category } from '@/contexts/CategoryContext';
import { Listing } from '@/contexts/ListingContext';

export interface CategoryStats {
  directListings: number;
  totalListings: number;
  subcategories: number;
  averageRating: number;
  ratedListingsCount: number;
  statusBreakdown: {
    active: number;
    pending: number;
    suspended: number;
    expired: number;
  };
  featuredCount: number;
  premiumCount: number;
  categoryRank: number;
  popularityPercentile: number;
}

export interface SubCategoryStat {
  category: Category;
  listingCount: number;
  averageRating: number;
}

export const calculateCategoryStats = (
  category: Category,
  listings: Listing[],
  categories: Category[],
  getSubCategories: (parentId: string) => Category[]
): CategoryStats => {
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

  return {
    directListings: directListings.length,
    totalListings,
    subcategories: subCategories.length,
    averageRating,
    ratedListingsCount: directListings.filter(l => l.average_rating).length,
    statusBreakdown,
    featuredCount,
    premiumCount,
    categoryRank,
    popularityPercentile,
  };
};

export const calculateSubCategoryStats = (
  parentCategoryId: string,
  listings: Listing[],
  getSubCategories: (parentId: string) => Category[]
): SubCategoryStat[] => {
  const subCategories = getSubCategories(parentCategoryId);
  
  return subCategories.map(subCat => {
    const subListings = listings.filter(listing => listing.category_id === subCat.id);
    return {
      category: subCat,
      listingCount: subListings.length,
      averageRating: subListings.length > 0 
        ? subListings.reduce((acc, listing) => acc + (listing.average_rating || 0), 0) / subListings.length
        : 0,
    };
  });
};
