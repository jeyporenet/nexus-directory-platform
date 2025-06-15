
import React from 'react';
import { useListings } from '@/contexts/ListingContext';
import { ListingCard } from '@/components/listings/ListingCard';
import { Card, CardContent } from '@/components/ui/card';
import { Building2 } from 'lucide-react';

export const FeaturedListings = () => {
  const { getFeaturedListings, getActiveListings, loading } = useListings();
  
  let displayListings = getFeaturedListings();
  let sectionTitle = "Featured Listings";
  
  // If no featured listings, show recent active listings
  if (displayListings.length === 0) {
    displayListings = getActiveListings().slice(0, 6);
    sectionTitle = "Recent Listings";
  }

  if (loading) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Loading...</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
                <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (displayListings.length === 0) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Business Listings</h2>
            <p className="text-lg text-gray-600">Discover amazing businesses in your area</p>
          </div>
          <Card className="max-w-md mx-auto">
            <CardContent className="p-12 text-center">
              <Building2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-4">No Listings Yet</h3>
              <p className="text-gray-600">
                Be the first to add your business to our directory!
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">{sectionTitle}</h2>
          <p className="text-lg text-gray-600">
            {sectionTitle === "Featured Listings" 
              ? "Discover premium businesses in your area"
              : "Check out the latest businesses that joined our directory"
            }
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </div>
    </section>
  );
};
