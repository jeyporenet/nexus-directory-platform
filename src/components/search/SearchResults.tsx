
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Clock, Phone, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Listing } from '@/contexts/ListingContext';

interface SearchResultsProps {
  results: Listing[];
  query: string;
  location: string;
}

type SortOption = 'relevance' | 'distance' | 'rating' | 'name';

export const SearchResults: React.FC<SearchResultsProps> = ({ results, query, location }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const itemsPerPage = 10;

  // Sort results
  const sortedResults = [...results].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'rating':
        return (b.average_rating || 0) - (a.average_rating || 0);
      case 'distance':
        // Placeholder - in real app would calculate actual distance
        return 0;
      default: // relevance
        return 0;
    }
  });

  // Pagination
  const totalPages = Math.ceil(sortedResults.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentResults = sortedResults.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
        <div className="text-sm text-gray-500 max-w-md mx-auto">
          <p className="font-medium mb-2">Suggestions:</p>
          <ul className="space-y-1 text-left">
            <li>• Try checking your spelling</li>
            <li>• Search a larger area</li>
            <li>• Try more general keywords</li>
            <li>• Remove some filters</li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Results Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Search Results
          </h1>
          <p className="text-gray-600 mt-1">
            Found {results.length} result{results.length !== 1 ? 's' : ''} 
            {query && ` for "${query}"`}
            {location && ` in ${location}`}
          </p>
          {currentPage > 1 && (
            <p className="text-sm text-gray-500">
              Showing {startIndex + 1}-{Math.min(endIndex, results.length)} of {results.length}
            </p>
          )}
        </div>

        {/* Sort Options */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Sort by:</span>
          <Select value={sortBy} onValueChange={(value: SortOption) => setSortBy(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="distance">Distance</SelectItem>
              <SelectItem value="rating">Rating</SelectItem>
              <SelectItem value="name">Name A-Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results List */}
      <div className="space-y-6">
        {currentResults.map((listing) => (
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
                      {listing.average_rating ? listing.average_rating.toFixed(1) : 'New'}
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

                <div className="flex items-center justify-between">
                  <Link 
                    to={`/listing/${listing.slug}`}
                    className="inline-flex items-center text-blue-600 hover:text-blue-700 font-semibold text-sm"
                  >
                    View Details →
                  </Link>
                  {listing.phone && (
                    <Button size="sm" variant="outline">
                      <Phone className="w-4 h-4 mr-1" />
                      Call
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }

              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? "default" : "outline"}
                  size="sm"
                  onClick={() => goToPage(pageNum)}
                  className="w-8 h-8 p-0"
                >
                  {pageNum}
                </Button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
};
