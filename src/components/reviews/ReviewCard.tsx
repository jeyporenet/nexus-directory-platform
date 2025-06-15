
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Star, User } from 'lucide-react';

interface Review {
  id: string;
  title?: string;
  content?: string;
  rating: number;
  user_name: string;
  created_at: string;
}

interface ReviewCardProps {
  review: Review;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review }) => {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
        }`}
      />
    ));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <User className="h-5 w-5 text-gray-600" />
            </div>
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-medium text-gray-900">{review.user_name}</span>
              <span className="text-sm text-gray-500">{formatDate(review.created_at)}</span>
            </div>
            
            <div className="flex items-center gap-1 mb-2">
              {renderStars(review.rating)}
            </div>
            
            {review.title && (
              <h4 className="font-medium text-gray-900 mb-1">{review.title}</h4>
            )}
            
            {review.content && (
              <p className="text-gray-700 text-sm">{review.content}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
