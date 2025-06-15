
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface AdminStatsProps {
  listings: any[];
  categories: any[];
}

export const AdminStats = ({ listings, categories }: AdminStatsProps) => {
  const [reviewCount, setReviewCount] = useState(0);
  const [userCount, setUserCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();

  useEffect(() => {
    if (isAdmin) {
      fetchStats();
    }
  }, [isAdmin]);

  const fetchStats = async () => {
    try {
      // Fetch review count
      const { count: reviews } = await supabase
        .from('reviews')
        .select('*', { count: 'exact', head: true });

      // Fetch user count
      const { count: users } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      setReviewCount(reviews || 0);
      setUserCount(users || 0);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const activeListings = listings.filter(listing => listing.status === 'active');
  const pendingListings = listings.filter(listing => listing.status === 'pending');

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-2">Total Listings</h3>
          <div className="text-2xl font-bold text-blue-600">{listings.length}</div>
          <p className="text-sm text-gray-500 mt-1">{pendingListings.length} pending</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-2">Active Listings</h3>
          <div className="text-2xl font-bold text-green-600">{activeListings.length}</div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-2">Categories</h3>
          <div className="text-2xl font-bold text-purple-600">{categories.length}</div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold text-lg text-gray-900 mb-2">Users</h3>
          <div className="text-2xl font-bold text-orange-600">{userCount}</div>
          <p className="text-sm text-gray-500 mt-1">{reviewCount} reviews</p>
        </CardContent>
      </Card>
    </div>
  );
};
