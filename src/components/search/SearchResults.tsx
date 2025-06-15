
import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Clock, Phone, Search } from 'lucide-react';
import { Listing } from '@/contexts/ListingContext';

interface SearchResultsProps {
  results: Listing[];
  query: string;
  location: string;
}

export const SearchResults: React.FC<SearchResultsProps> = ({ results, query, location }) => {
  if (results.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 mb-4">
          <Search className="w-16 h-16 mx-auto" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No results found</h3>
        <p className="text-gray-600 mb-6">
          We couldn't find any matches for "{query}" {location && `in ${location}`}.
        </p>
        <div className="text-sm text-gray-500">
          <p>Suggestions:</p>
          <ul className="mt-2 space-y-1">
            <li>• Try checking your spelling</li>
            <li>• Search a larger area</li>
            <li>• Try more general keywords</li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Search Results
        </h1>
        <p className="text-gray-600 mt-1">
          Found {results.length} result{results.length !== 1 ? 's' : ''} 
          {query && ` for "${query}"`}
          {location && ` in ${location}`}
        </p>
      </div>

      <div className="space-y-6">
        {results.map((listing) => (
          <div key={listing.id} className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="md:w-48 h-32 bg-gradient-to-br from-blue-100 to-teal-100 rounded-lg flex-shrink-0">
                {listing.primary_photo ? (
                  <img 
                    src={listing.primary_photo} 
                    alt={listing.name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-3xl text-blue-600">{listing.name.charAt(0)}</span>
                  </div>
                )}
              </div>

              <div className="flex-1">
                <div className="flex justify-between items-start mb-2">
                  <Link 
                    to={`/listing/${listing.slug}`}
                    className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors"
                  >
                    {listing.name}
                  </Link>
                  {listing.is_featured && (
                    <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2 py-1 rounded-full">
                      Featured
                    </span>
                  )}
                </div>

                <div className="flex items-center mb-2">
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="ml-1 text-sm font-medium">
                      {listing.average_rating || 'New'}
                    </span>
                    <span className="ml-1 text-sm text-gray-500">
                      ({listing.review_count} reviews)
                    </span>
                  </div>
                </div>

                <div className="flex items-center text-gray-600 mb-2">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span className="text-sm">{listing.address}, {listing.city}, {listing.state}</span>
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
                  {listing.phone && (
                    <>
                      <span className="mx-2">•</span>
                      <Phone className="w-4 h-4 mr-1" />
                      <span className="text-sm">{listing.phone}</span>
                    </>
                  )}
                </div>

                <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                  {listing.description}
                </p>

                <Link 
                  to={`/listing/${listing.slug}`}
                  className="inline-flex items-center text-blue-600 hover:text-blue-700 font-semibold text-sm"
                >
                  View Details →
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
