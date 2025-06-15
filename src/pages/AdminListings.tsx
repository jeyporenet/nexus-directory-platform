
import React, { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { useListings } from '@/contexts/ListingContext';
import { Navigate, useLocation } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { AdminNavigation } from '@/components/admin/AdminNavigation';
import { 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertCircle,
  Star,
  Eye,
  Edit
} from 'lucide-react';

const AdminListings = () => {
  const { isAuthenticated, isAdmin, loading: authLoading } = useAuth();
  const { listings, updateListing } = useListings();
  const { toast } = useToast();
  const location = useLocation();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const filteredListings = statusFilter === 'all' 
    ? listings 
    : listings.filter(listing => listing.status === statusFilter);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'suspended':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'expired':
        return <XCircle className="h-4 w-4 text-gray-600" />;
      default:
        return null;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'active':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'suspended':
        return 'destructive';
      case 'expired':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const handleStatusChange = async (listingId: string, newStatus: string) => {
    setIsUpdating(listingId);
    try {
      await updateListing(listingId, { 
        status: newStatus as 'pending' | 'active' | 'suspended' | 'expired'
      });
      toast({
        title: "Status updated",
        description: `Listing status changed to ${newStatus}`,
      });
    } catch (error) {
      console.error('Error updating listing status:', error);
      toast({
        title: "Error updating status",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(null);
    }
  };

  const handleFeatureToggle = async (listingId: string, isFeatured: boolean) => {
    setIsUpdating(listingId);
    try {
      await updateListing(listingId, { is_featured: !isFeatured });
      toast({
        title: "Feature status updated",
        description: `Listing ${!isFeatured ? 'featured' : 'unfeatured'} successfully`,
      });
    } catch (error) {
      console.error('Error updating featured status:', error);
      toast({
        title: "Error updating feature status",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(null);
    }
  };

  const pendingCount = listings.filter(l => l.status === 'pending').length;
  const activeCount = listings.filter(l => l.status === 'active').length;
  const suspendedCount = listings.filter(l => l.status === 'suspended').length;
  const featuredCount = listings.filter(l => l.is_featured).length;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Listing Management</h1>
          <p className="text-gray-600 mt-2">Review and manage all business listings</p>
        </div>

        <AdminNavigation />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
              <p className="text-sm text-gray-600">Pending Review</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-green-600">{activeCount}</div>
              <p className="text-sm text-gray-600">Active</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-red-600">{suspendedCount}</div>
              <p className="text-sm text-gray-600">Suspended</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-purple-600">{featuredCount}</div>
              <p className="text-sm text-gray-600">Featured</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Filter by status:</span>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Listings */}
        {filteredListings.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                No listings found
              </h3>
              <p className="text-gray-600">
                {listings.length === 0 
                  ? "No listings have been submitted yet."
                  : "No listings match your current filter."
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredListings.map((listing) => (
              <Card key={listing.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold">{listing.name}</h3>
                        {getStatusIcon(listing.status)}
                        <Badge variant={getStatusVariant(listing.status) as any}>
                          {listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}
                        </Badge>
                        {listing.is_featured && (
                          <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                            <Star className="h-3 w-3 mr-1" />
                            Featured
                          </Badge>
                        )}
                        {listing.is_premium && (
                          <Badge variant="outline" className="text-purple-600 border-purple-600">
                            Premium
                          </Badge>
                        )}
                      </div>
                      
                      <p className="text-gray-600 mb-2">{listing.description}</p>
                      
                      <div className="text-sm text-gray-500">
                        <p>{listing.address}, {listing.city}, {listing.state}</p>
                        <p>Owner ID: {listing.owner_id}</p>
                        <p>Created: {new Date(listing.created_at).toLocaleDateString()}</p>
                        <p>Reviews: {listing.review_count} • Rating: {listing.average_rating || 'N/A'}</p>
                      </div>
                    </div>
                    
                    {listing.primary_photo && (
                      <img 
                        src={listing.primary_photo} 
                        alt={listing.name}
                        className="w-24 h-24 object-cover rounded-lg ml-4"
                      />
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 mt-4">
                    <Select
                      value={listing.status}
                      onValueChange={(value) => handleStatusChange(listing.id, value)}
                      disabled={isUpdating === listing.id}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                        <SelectItem value="expired">Expired</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Button
                      variant={listing.is_featured ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleFeatureToggle(listing.id, listing.is_featured)}
                      disabled={isUpdating === listing.id}
                    >
                      <Star className="h-4 w-4 mr-2" />
                      {listing.is_featured ? 'Unfeature' : 'Feature'}
                    </Button>
                    
                    <Button variant="outline" size="sm" asChild>
                      <a href={`/listing/${listing.slug}`} target="_blank" rel="noopener noreferrer">
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </a>
                    </Button>
                    
                    <Button variant="outline" size="sm" asChild>
                      <a href={`/listing/${listing.id}/edit`}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default AdminListings;
