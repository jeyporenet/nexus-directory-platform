
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface StatusBreakdown {
  active: number;
  pending: number;
  suspended: number;
  expired: number;
}

interface StatusBreakdownCardProps {
  statusBreakdown: StatusBreakdown;
  totalListings: number;
  featuredCount: number;
  premiumCount: number;
}

export const StatusBreakdownCard: React.FC<StatusBreakdownCardProps> = ({
  statusBreakdown,
  totalListings,
  featuredCount,
  premiumCount,
}) => {
  const getProgressValue = (count: number) => {
    return totalListings > 0 ? (count / totalListings) * 100 : 0;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Listing Status Breakdown</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between mb-2">
            <span className="text-sm">Active</span>
            <span className="text-sm font-medium">{statusBreakdown.active}</span>
          </div>
          <Progress value={getProgressValue(statusBreakdown.active)} className="h-2" />
        </div>
        
        <div>
          <div className="flex justify-between mb-2">
            <span className="text-sm">Pending</span>
            <span className="text-sm font-medium">{statusBreakdown.pending}</span>
          </div>
          <Progress value={getProgressValue(statusBreakdown.pending)} className="h-2" />
        </div>
        
        <div>
          <div className="flex justify-between mb-2">
            <span className="text-sm">Suspended</span>
            <span className="text-sm font-medium">{statusBreakdown.suspended}</span>
          </div>
          <Progress value={getProgressValue(statusBreakdown.suspended)} className="h-2" />
        </div>

        <div>
          <div className="flex justify-between mb-2">
            <span className="text-sm">Expired</span>
            <span className="text-sm font-medium">{statusBreakdown.expired}</span>
          </div>
          <Progress value={getProgressValue(statusBreakdown.expired)} className="h-2" />
        </div>

        <div className="pt-4 border-t">
          <div className="flex justify-between items-center">
            <span className="text-sm">Featured Listings</span>
            <Badge variant={featuredCount > 0 ? "default" : "secondary"}>
              {featuredCount}
            </Badge>
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="text-sm">Premium Listings</span>
            <Badge variant={premiumCount > 0 ? "default" : "secondary"}>
              {premiumCount}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
