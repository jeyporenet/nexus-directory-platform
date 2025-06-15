
import React, { createContext, useContext, useState } from 'react';

export interface Listing {
  id: string;
  name: string;
  slug: string;
  description: string;
  category_id: string;
  owner_id: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  phone?: string;
  email?: string;
  website?: string;
  latitude?: number;
  longitude?: number;
  primary_photo?: string;
  is_featured: boolean;
  is_premium: boolean;
  status: 'pending' | 'active' | 'suspended' | 'expired';
  average_rating?: number;
  review_count: number;
  is_open_now: boolean;
  created_at: string;
  updated_at: string;
}

interface ListingContextType {
  listings: Listing[];
  getListing: (id: string) => Listing | undefined;
  getListingBySlug: (slug: string) => Listing | undefined;
  getListingsByCategory: (categoryId: string) => Listing[];
  getFeaturedListings: () => Listing[];
  searchListings: (query: string, location?: string) => Listing[];
  addListing: (listing: Omit<Listing, 'id' | 'created_at' | 'updated_at'>) => void;
  updateListing: (id: string, updates: Partial<Listing>) => void;
  deleteListing: (id: string) => void;
  loading: boolean;
}

const ListingContext = createContext<ListingContextType | undefined>(undefined);

export const useListings = () => {
  const context = useContext(ListingContext);
  if (context === undefined) {
    throw new Error('useListings must be used within a ListingProvider');
  }
  return context;
};

// Mock data for demonstration
const mockListings: Listing[] = [
  {
    id: '1',
    name: 'Tony\'s Italian Kitchen',
    slug: 'tonys-italian-kitchen',
    description: 'Authentic Italian cuisine with fresh ingredients and traditional recipes.',
    category_id: '1',
    owner_id: 'user1',
    address: '123 Main St',
    city: 'New York',
    state: 'NY',
    country: 'USA',
    postal_code: '10001',
    phone: '(555) 123-4567',
    website: 'https://tonysitalian.com',
    is_featured: true,
    is_premium: true,
    status: 'active',
    average_rating: 4.5,
    review_count: 127,
    is_open_now: true,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'Downtown Medical Center',
    slug: 'downtown-medical-center',
    description: 'Comprehensive healthcare services with experienced professionals.',
    category_id: '2',
    owner_id: 'user2',
    address: '456 Health Blvd',
    city: 'New York',
    state: 'NY',
    country: 'USA',
    postal_code: '10002',
    phone: '(555) 987-6543',
    is_featured: true,
    is_premium: true,
    status: 'active',
    average_rating: 4.8,
    review_count: 89,
    is_open_now: false,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  }
];

export const ListingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [listings, setListings] = useState<Listing[]>(mockListings);
  const [loading, setLoading] = useState(false);

  const getListing = (id: string) => {
    return listings.find(listing => listing.id === id);
  };

  const getListingBySlug = (slug: string) => {
    return listings.find(listing => listing.slug === slug);
  };

  const getListingsByCategory = (categoryId: string) => {
    return listings.filter(listing => listing.category_id === categoryId && listing.status === 'active');
  };

  const getFeaturedListings = () => {
    return listings.filter(listing => listing.is_featured && listing.status === 'active');
  };

  const searchListings = (query: string, location?: string) => {
    return listings.filter(listing => {
      const matchesQuery = listing.name.toLowerCase().includes(query.toLowerCase()) ||
                          listing.description.toLowerCase().includes(query.toLowerCase());
      const matchesLocation = !location || 
                             listing.city.toLowerCase().includes(location.toLowerCase()) ||
                             listing.state.toLowerCase().includes(location.toLowerCase());
      return matchesQuery && matchesLocation && listing.status === 'active';
    });
  };

  const addListing = (listingData: Omit<Listing, 'id' | 'created_at' | 'updated_at'>) => {
    const newListing: Listing = {
      ...listingData,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    setListings(prev => [...prev, newListing]);
  };

  const updateListing = (id: string, updates: Partial<Listing>) => {
    setListings(prev => 
      prev.map(listing => 
        listing.id === id 
          ? { ...listing, ...updates, updated_at: new Date().toISOString() }
          : listing
      )
    );
  };

  const deleteListing = (id: string) => {
    setListings(prev => prev.filter(listing => listing.id !== id));
  };

  const value = {
    listings,
    getListing,
    getListingBySlug,
    getListingsByCategory,
    getFeaturedListings,
    searchListings,
    addListing,
    updateListing,
    deleteListing,
    loading
  };

  return <ListingContext.Provider value={value}>{children}</ListingContext.Provider>;
};
