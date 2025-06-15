
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Phone, Mail, Globe, Star, Clock, ImageIcon } from 'lucide-react';
import { Listing } from '@/contexts/ListingContext';
import { useCategories } from '@/contexts/CategoryContext';

interface ListingCardProps {
  listing: Listing;
  onViewDetails?: (listing: Listing) => void;
}

export const ListingCard: React.FC<ListingCardProps> = ({ listing, onViewDetails }) => {
  const { getCategory } = useCategories();
  const category = getCategory(listing.category_id || '');
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  const formatRating = (rating: number | null) => {
    if (!rating) return 'No ratings yet';
    return `${rating.toFixed(1)} (${listing.review_count} reviews)`;
  };

  const handleImageLoad = () => {
    setImageLoading(false);
    console.log('Card image loaded successfully:', listing.name);
  };

  const handleImageError = () => {
    setImageError(true);
    setImageLoading(false);
    console.error('Card image failed to load for:', listing.name);
    console.error('URL:', listing.primary_photo);
  };

  return (
    <Card className="hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-xl font-semibold text-gray-900 line-clamp-1">
                {listing.name}
              </h3>
              {listing.is_featured && (
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  Featured
                </Badge>
              )}
              {listing.is_premium && (
                <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                  Premium
                </Badge>
              )}
            </div>
            
            {category && (
              <p className="text-sm text-gray-600 mb-2">{category.name}</p>
            )}
            
            <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                <span>{listing.city}, {listing.state}</span>
              </div>
              
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span className={listing.is_open_now ? 'text-green-600' : 'text-red-600'}>
                  {listing.is_open_now ? 'Open Now' : 'Closed'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium">
                  {formatRating(listing.average_rating)}
                </span>
              </div>
            </div>

            {listing.description && (
              <p className="text-gray-700 text-sm line-clamp-2 mb-4">
                {listing.description}
              </p>
            )}

            <div className="flex flex-wrap gap-2 mb-4">
              {listing.phone && (
                <div className="flex items-center gap-1 text-xs text-gray-600">
                  <Phone className="h-3 w-3" />
                  <span>{listing.phone}</span>
                </div>
              )}
              {listing.email && (
                <div className="flex items-center gap-1 text-xs text-gray-600">
                  <Mail className="h-3 w-3" />
                  <span>{listing.email}</span>
                </div>
              )}
              {listing.website && (
                <div className="flex items-center gap-1 text-xs text-gray-600">
                  <Globe className="h-3 w-3" />
                  <span>Website</span>
                </div>
              )}
            </div>
          </div>

          <div className="ml-4 w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
            {listing.primary_photo && !imageError ? (
              <>
                {imageLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-400"></div>
                  </div>
                )}
                <img
                  src={listing.primary_photo}
                  alt={listing.name}
                  className="w-full h-full object-cover"
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                  style={{ display: imageLoading ? 'none' : 'block' }}
                />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center text-gray-400">
                <ImageIcon className="h-6 w-6 mb-1" />
                <span className="text-xs">No Image</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewDetails?.(listing)}
            className="flex-1"
          >
            View Details
          </Button>
          {listing.phone && (
            <Button size="sm" className="flex-1">
              <Phone className="h-4 w-4 mr-1" />
              Call Now
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
