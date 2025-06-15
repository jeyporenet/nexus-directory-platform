
import React from 'react';
import { useParams } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useListings } from '@/contexts/ListingContext';

const ListingDetail = () => {
  const { slug } = useParams();
  const { getListingBySlug } = useListings();
  
  const listing = slug ? getListingBySlug(slug) : null;

  if (!listing) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Listing Not Found</h1>
            <p className="text-gray-600">The listing you're looking for doesn't exist.</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div className="h-64 bg-gradient-to-br from-blue-100 to-teal-100">
            {listing.primary_photo ? (
              <img 
                src={listing.primary_photo} 
                alt={listing.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-6xl text-blue-600">{listing.name.charAt(0)}</span>
              </div>
            )}
          </div>
          
          <div className="p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{listing.name}</h1>
            <p className="text-gray-600 mb-6">{listing.description}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-lg text-gray-900 mb-4">Contact Information</h3>
                <div className="space-y-2">
                  <p><strong>Address:</strong> {listing.address}, {listing.city}, {listing.state}</p>
                  {listing.phone && <p><strong>Phone:</strong> {listing.phone}</p>}
                  {listing.email && <p><strong>Email:</strong> {listing.email}</p>}
                  {listing.website && (
                    <p><strong>Website:</strong> 
                      <a href={listing.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline ml-1">
                        {listing.website}
                      </a>
                    </p>
                  )}
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg text-gray-900 mb-4">Business Hours</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Monday - Friday:</span>
                    <span>9:00 AM - 6:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Saturday:</span>
                    <span>10:00 AM - 4:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sunday:</span>
                    <span>Closed</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ListingDetail;
