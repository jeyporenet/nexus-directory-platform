import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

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
  getActiveListings: () => Listing[];
  getUserListings: (userId: string) => Listing[];
  searchListings: (query: string, location?: string) => Listing[];
  addListing: (listing: Omit<Listing, 'id' | 'created_at' | 'updated_at'>) => Promise<Listing>;
  updateListing: (id: string, updates: Partial<Listing>) => Promise<void>;
  deleteListing: (id: string) => Promise<void>;
  refreshListing: (listingId: string) => Promise<void>;
  loading: boolean;
  refreshListings: () => Promise<void>;
}

const ListingContext = createContext<ListingContextType | undefined>(undefined);

export const useListings = () => {
  const context = useContext(ListingContext);
  if (context === undefined) {
    throw new Error('useListings must be used within a ListingProvider');
  }
  return context;
};

export const ListingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();

  const fetchListings = async () => {
    try {
      setLoading(true);
      console.log('Fetching listings, isAdmin:', isAdmin);
      
      // Admins can see all listings, regular users only see active ones
      let query = supabase
        .from('listings')
        .select('*')
        .order('created_at', { ascending: false });

      // Only filter by status for non-admin users
      if (!isAdmin) {
        query = query.eq('status', 'active');
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching listings:', error);
        return;
      }

      console.log('Fetched listings:', data?.length || 0);
      // Type assertion to ensure proper typing
      setListings((data as Listing[]) || []);
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [isAdmin]); // Re-fetch when admin status changes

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

  const getActiveListings = () => {
    return listings.filter(listing => listing.status === 'active');
  };

  const getUserListings = (userId: string) => {
    return listings.filter(listing => listing.owner_id === userId);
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

  const addListing = async (listingData: Omit<Listing, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('listings')
        .insert([listingData])
        .select()
        .single();

      if (error) {
        throw error;
      }

      const newListing = data as Listing;
      setListings(prev => [newListing, ...prev]);
      return newListing;
    } catch (error) {
      console.error('Error adding listing:', error);
      throw error;
    }
  };

  const updateListing = async (id: string, updates: Partial<Listing>) => {
    try {
      const { data, error } = await supabase
        .from('listings')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw error;
      }

      setListings(prev => 
        prev.map(listing => 
          listing.id === id ? { ...listing, ...(data as Listing) } : listing
        )
      );
    } catch (error) {
      console.error('Error updating listing:', error);
      throw error;
    }
  };

  const deleteListing = async (id: string) => {
    try {
      const { error } = await supabase
        .from('listings')
        .delete()
        .eq('id', id);

      if (error) {
        throw error;
      }

      setListings(prev => prev.filter(listing => listing.id !== id));
    } catch (error) {
      console.error('Error deleting listing:', error);
      throw error;
    }
  };

  const refreshListing = async (listingId: string) => {
    try {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('id', listingId)
        .single();

      if (error) {
        console.error('Error refreshing listing:', error);
        return;
      }

      setListings(prev => 
        prev.map(listing => 
          listing.id === listingId ? { ...listing, ...(data as Listing) } : listing
        )
      );
    } catch (error) {
      console.error('Error refreshing listing:', error);
    }
  };

  const refreshListings = async () => {
    await fetchListings();
  };

  const value = {
    listings,
    getListing,
    getListingBySlug,
    getListingsByCategory,
    getFeaturedListings,
    getActiveListings,
    getUserListings,
    searchListings,
    addListing,
    updateListing,
    deleteListing,
    refreshListing,
    loading,
    refreshListings,
  };

  return <ListingContext.Provider value={value}>{children}</ListingContext.Provider>;
};
