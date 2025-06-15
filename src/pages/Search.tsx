
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { AdvancedSearchForm } from '@/components/search/AdvancedSearchForm';
import { SearchFilters, SearchFilterState } from '@/components/search/SearchFilters';
import { SearchResults } from '@/components/search/SearchResults';
import { useListings } from '@/contexts/ListingContext';
import { Button } from '@/components/ui/button';
import { Filter, X } from 'lucide-react';

const Search = () => {
  const [searchParams] = useSearchParams();
  const { searchListings, listings } = useListings();
  const [showFilters, setShowFilters] = useState(false);
  const [filteredResults, setFilteredResults] = useState(searchListings(''));

  const query = searchParams.get('q') || '';
  const location = searchParams.get('location') || '';
  const category = searchParams.get('category') || '';

  const [filters, setFilters] = useState<SearchFilterState>({
    categories: category ? [category] : [],
    distance: 25,
    ratings: [],
    features: []
  });

  const handleSearch = (searchData: { query: string; location: string; category: string; radius: string }) => {
    // Update URL with search parameters
    const newSearchParams = new URLSearchParams();
    if (searchData.query) newSearchParams.set('q', searchData.query);
    if (searchData.location) newSearchParams.set('location', searchData.location);
    if (searchData.category) newSearchParams.set('category', searchData.category);
    
    window.history.pushState({}, '', `${window.location.pathname}?${newSearchParams}`);
    
    // Trigger search
    performSearch(searchData.query, searchData.location, searchData.category);
  };

  const performSearch = (searchQuery: string, searchLocation: string, searchCategory: string) => {
    let results = searchListings(searchQuery, searchLocation);
    
    // Apply category filter
    if (searchCategory) {
      results = results.filter(listing => listing.category_id === searchCategory);
    }
    
    // Apply additional filters
    results = applyFilters(results, filters);
    setFilteredResults(results);
  };

  const applyFilters = (results: typeof listings, currentFilters: SearchFilterState) => {
    let filtered = [...results];

    // Category filter
    if (currentFilters.categories.length > 0) {
      filtered = filtered.filter(listing => 
        currentFilters.categories.includes(listing.category_id || '')
      );
    }

    // Rating filter
    if (currentFilters.ratings.length > 0) {
      filtered = filtered.filter(listing => {
        const rating = listing.average_rating || 0;
        return currentFilters.ratings.some(minRating => rating >= minRating);
      });
    }

    // Features filter
    if (currentFilters.features.includes('Open now')) {
      filtered = filtered.filter(listing => listing.is_open_now);
    }
    if (currentFilters.features.includes('Featured listings')) {
      filtered = filtered.filter(listing => listing.is_featured);
    }

    return filtered;
  };

  const handleFiltersChange = (newFilters: SearchFilterState) => {
    setFilters(newFilters);
    
    // Re-apply search with new filters
    let results = searchListings(query, location);
    if (category) {
      results = results.filter(listing => listing.category_id === category);
    }
    results = applyFilters(results, newFilters);
    setFilteredResults(results);
  };

  useEffect(() => {
    performSearch(query, location, category);
  }, [query, location, category, searchListings]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Search Form */}
        <div className="mb-8">
          <AdvancedSearchForm
            onSearch={handleSearch}
            initialQuery={query}
            initialLocation={location}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Mobile Filter Toggle */}
          <div className="lg:hidden">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="w-full"
            >
              <Filter className="h-4 w-4 mr-2" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </Button>
          </div>

          {/* Filters Sidebar */}
          <aside className={`lg:col-span-1 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="lg:sticky lg:top-4">
              {showFilters && (
                <div className="lg:hidden flex justify-between items-center mb-4 p-4 bg-white rounded-lg shadow">
                  <h3 className="font-semibold">Filters</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowFilters(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
              <SearchFilters 
                onFiltersChange={handleFiltersChange}
                currentFilters={filters}
              />
            </div>
          </aside>

          {/* Results */}
          <div className="lg:col-span-3">
            <SearchResults 
              results={filteredResults} 
              query={query} 
              location={location} 
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Search;
