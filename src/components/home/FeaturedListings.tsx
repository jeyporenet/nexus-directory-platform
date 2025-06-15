
import React from 'react';
import { Star, MapPin, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useListings } from '@/contexts/ListingContext';

export const FeaturedListings = () => {
  const { listings } = useListings();
  
  // Get featured listings (premium tier)
  const featuredListings = listings.filter(listing => listing.is_featured).slice(0, 6);

  if (featuredListings.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Businesses</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover top-rated businesses that our community loves and recommends.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredListings.map((listing) => (
            <Link
              key={listing.id}
              to={`/listing/${listing.slug}`}
              className="group"
            >
              <div className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
                <div className="relative h-48 bg-gradient-to-br from-blue-100 to-teal-100">
                  {listing.primary_photo ? (
                    <img 
                      src={listing.primary_photo} 
                      alt={listing.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-4xl text-blue-600">{listing.name.charAt(0)}</span>
                    </div>
                  )}
                  <div className="absolute top-4 right-4 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-semibold">
                    Featured
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="font-bold text-lg text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {listing.name}
                  </h3>
                  
                  <div className="flex items-center mb-2">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="ml-1 text-sm font-medium">{listing.average_rating || 'New'}</span>
                      <span className="ml-1 text-sm text-gray-500">({listing.review_count || 0} reviews)</span>
                    </div>
                  </div>

                  <div className="flex items-center text-gray-600 mb-2">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span className="text-sm">{listing.city}, {listing.state}</span>
                  </div>

                  <div className="flex items-center text-gray-600 mb-4">
                    <Clock className="w-4 h-4 mr-1" />
                    <span className="text-sm">
                      {listing.is_open_now ? (
                        <span className="text-green-600">Open Now</span>
                      ) : (
                        <span className="text-red-600">Closed</span>
                      )}
                    </span>
                  </div>

                  <p className="text-gray-600 text-sm line-clamp-2">
                    {listing.description}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link to="/search">
            <button className="border border-blue-600 text-blue-600 px-8 py-3 rounded-lg hover:bg-blue-600 hover:text-white transition-all duration-300 font-semibold">
              View All Listings
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
};
