
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Listing } from '@/contexts/ListingContext';

interface RecentActivityCardProps {
  listings: Listing[];
}

export const RecentActivityCard: React.FC<RecentActivityCardProps> = ({
  listings,
}) => {
  const recentListings = listings
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {recentListings.map(listing => (
            <div key={listing.id} className="flex items-center justify-between p-2 border rounded">
              <div>
                <div className="font-medium text-sm">{listing.name}</div>
                <div className="text-xs text-gray-500">{listing.city}, {listing.state}</div>
              </div>
              <div className="text-right">
                <Badge variant={listing.status === 'active' ? 'default' : 'secondary'}>
                  {listing.status}
                </Badge>
                <div className="text-xs text-gray-500 mt-1">
                  {new Date(listing.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
          {listings.length === 0 && (
            <p className="text-gray-500 text-center py-4">No listings in this category</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
