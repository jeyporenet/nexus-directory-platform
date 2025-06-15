
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useListings } from '@/contexts/ListingContext';

interface ImageDebugInfo {
  listing_id: string;
  listing_name: string;
  listing_primary_photo: string | null;
  images: {
    id: string;
    url: string;
    filename: string;
    is_primary: boolean;
    order_index: number;
  }[];
}

export const ImageDebugger: React.FC = () => {
  const [debugInfo, setDebugInfo] = useState<ImageDebugInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const { listings } = useListings();

  const fetchDebugInfo = async () => {
    setLoading(true);
    try {
      console.log('=== Starting Image Debug ===');
      
      // Get all listings with their images
      const { data: images, error: imagesError } = await supabase
        .from('images')
        .select(`
          id,
          listing_id,
          url,
          filename,
          is_primary,
          order_index
        `)
        .order('listing_id')
        .order('order_index');

      if (imagesError) {
        console.error('Error fetching images:', imagesError);
        return;
      }

      console.log('Fetched images from database:', images);

      // Group images by listing
      const imagesByListing = images?.reduce((acc, image) => {
        if (!acc[image.listing_id]) {
          acc[image.listing_id] = [];
        }
        acc[image.listing_id].push(image);
        return acc;
      }, {} as Record<string, any[]>) || {};

      // Create debug info for each listing that has images
      const debugData = Object.keys(imagesByListing).map(listingId => {
        const listing = listings.find(l => l.id === listingId);
        return {
          listing_id: listingId,
          listing_name: listing?.name || 'Unknown Listing',
          listing_primary_photo: listing?.primary_photo || null,
          images: imagesByListing[listingId].sort((a, b) => a.order_index - b.order_index)
        };
      });

      console.log('Debug info compiled:', debugData);
      setDebugInfo(debugData);

    } catch (error) {
      console.error('Error in fetchDebugInfo:', error);
    } finally {
      setLoading(false);
    }
  };

  const testImageUrl = async (url: string) => {
    try {
      console.log('Testing image URL:', url);
      const response = await fetch(url, { method: 'HEAD' });
      console.log('URL test result:', response.status, response.statusText);
      return response.ok;
    } catch (error) {
      console.error('URL test failed:', error);
      return false;
    }
  };

  useEffect(() => {
    fetchDebugInfo();
  }, [listings]);

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Image Debug Information</CardTitle>
        <Button onClick={fetchDebugInfo} disabled={loading}>
          {loading ? 'Loading...' : 'Refresh Debug Info'}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="text-sm">
            <p><strong>Total listings in context:</strong> {listings.length}</p>
            <p><strong>Listings with images in DB:</strong> {debugInfo.length}</p>
          </div>

          {debugInfo.map((info) => (
            <Card key={info.listing_id} className="border-l-4 border-l-blue-500">
              <CardContent className="p-4">
                <div className="space-y-2">
                  <h4 className="font-semibold">{info.listing_name}</h4>
                  <p className="text-sm text-gray-600">ID: {info.listing_id}</p>
                  
                  <div className="bg-gray-50 p-3 rounded">
                    <p className="text-sm"><strong>Listing primary_photo field:</strong></p>
                    {info.listing_primary_photo ? (
                      <div>
                        <p className="text-xs text-green-600 break-all">{info.listing_primary_photo}</p>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => testImageUrl(info.listing_primary_photo!)}
                          className="mt-1"
                        >
                          Test URL
                        </Button>
                      </div>
                    ) : (
                      <p className="text-xs text-red-600">NULL - No primary photo set!</p>
                    )}
                  </div>

                  <div className="bg-blue-50 p-3 rounded">
                    <p className="text-sm"><strong>Images in database ({info.images.length}):</strong></p>
                    {info.images.map((image, index) => (
                      <div key={image.id} className="text-xs border-b border-gray-200 py-2">
                        <p><strong>#{index + 1}:</strong> {image.filename}</p>
                        <p><strong>Primary:</strong> {image.is_primary ? 'YES' : 'No'}</p>
                        <p><strong>Order:</strong> {image.order_index}</p>
                        <p className="break-all"><strong>URL:</strong> {image.url}</p>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => testImageUrl(image.url)}
                          className="mt-1"
                        >
                          Test URL
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {debugInfo.length === 0 && !loading && (
            <p className="text-gray-500 text-center py-8">
              No listings with images found in the database.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
