
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { useListings } from '@/contexts/ListingContext';
import { Button } from '@/components/ui/button';
import { Eye, BarChart3, CheckCircle, Users, Settings } from 'lucide-react';

export const AdminQuickActions = () => {
  const { listings } = useListings();
  const pendingListings = listings.filter(listing => listing.status === 'pending');

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="font-semibold text-lg text-gray-900 mb-4">Quick Actions</h3>
        <div className="space-y-3">
          <Link to="/admin/categories" className="block">
            <Button variant="outline" className="w-full justify-start">
              <Eye className="h-4 w-4 mr-2" />
              Manage Categories
            </Button>
          </Link>
          
          <Link to="/admin/listings" className="block">
            <Button variant="outline" className="w-full justify-start">
              <CheckCircle className="h-4 w-4 mr-2" />
              Review Listings ({pendingListings.length} pending)
            </Button>
          </Link>

          <Link to="/admin/users" className="block">
            <Button variant="outline" className="w-full justify-start">
              <Users className="h-4 w-4 mr-2" />
              Manage Users
            </Button>
          </Link>
          
          <Link to="/admin/settings" className="block">
            <Button variant="outline" className="w-full justify-start">
              <Settings className="h-4 w-4 mr-2" />
              Platform Settings
            </Button>
          </Link>
          
          <Button variant="outline" className="w-full justify-start" disabled>
            <BarChart3 className="h-4 w-4 mr-2" />
            System Analytics
          </Button>
        </div>
        
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            Analytics and advanced features are coming soon and will be enabled in future updates.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
