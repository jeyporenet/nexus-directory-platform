
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SearchFilters } from '@/components/search/SearchFilters';
import { SearchResults } from '@/components/search/SearchResults';
import { useListings } from '@/contexts/ListingContext';

const Search = () => {
  const [searchParams] = useSearchParams();
  const { searchListings } = useListings();
  const [results, setResults] = useState(searchListings(''));

  const query = searchParams.get('q') || '';
  const location = searchParams.get('location') || '';

  useEffect(() => {
    const searchResults = searchListings(query, location);
    setResults(searchResults);
  }, [query, location, searchListings]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <SearchFilters />
          </aside>
          <div className="lg:col-span-3">
            <SearchResults results={results} query={query} location={location} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Search;
