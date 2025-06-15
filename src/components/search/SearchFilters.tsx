
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCategories } from '@/contexts/CategoryContext';
import { X, RotateCcw } from 'lucide-react';

interface SearchFiltersProps {
  onFiltersChange: (filters: SearchFilterState) => void;
  currentFilters: SearchFilterState;
}

export interface SearchFilterState {
  categories: string[];
  distance: number;
  ratings: number[];
  features: string[];
}

export const SearchFilters: React.FC<SearchFiltersProps> = ({ onFiltersChange, currentFilters }) => {
  const { getRootCategories } = useCategories();
  const categories = getRootCategories();

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    const newCategories = checked
      ? [...currentFilters.categories, categoryId]
      : currentFilters.categories.filter(id => id !== categoryId);
    
    onFiltersChange({
      ...currentFilters,
      categories: newCategories
    });
  };

  const handleDistanceChange = (distance: number[]) => {
    onFiltersChange({
      ...currentFilters,
      distance: distance[0]
    });
  };

  const handleRatingChange = (rating: number, checked: boolean) => {
    const newRatings = checked
      ? [...currentFilters.ratings, rating]
      : currentFilters.ratings.filter(r => r !== rating);
    
    onFiltersChange({
      ...currentFilters,
      ratings: newRatings
    });
  };

  const handleFeatureChange = (feature: string, checked: boolean) => {
    const newFeatures = checked
      ? [...currentFilters.features, feature]
      : currentFilters.features.filter(f => f !== feature);
    
    onFiltersChange({
      ...currentFilters,
      features: newFeatures
    });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      categories: [],
      distance: 25,
      ratings: [],
      features: []
    });
  };

  const getActiveFilterCount = () => {
    return currentFilters.categories.length + 
           currentFilters.ratings.length + 
           currentFilters.features.length;
  };

  const removeCategory = (categoryId: string) => {
    handleCategoryChange(categoryId, false);
  };

  const removeRating = (rating: number) => {
    handleRatingChange(rating, false);
  };

  const removeFeature = (feature: string) => {
    handleFeatureChange(feature, false);
  };

  const activeFilterCount = getActiveFilterCount();

  return (
    <div className="space-y-6">
      {/* Active Filters */}
      {activeFilterCount > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Active Filters ({activeFilterCount})</CardTitle>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearAllFilters}
                className="h-auto p-1 text-xs"
              >
                <RotateCcw className="h-3 w-3 mr-1" />
                Clear All
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex flex-wrap gap-2">
              {currentFilters.categories.map(categoryId => {
                const category = categories.find(c => c.id === categoryId);
                return (
                  <Badge key={categoryId} variant="secondary" className="text-xs">
                    {category?.name}
                    <X 
                      className="h-3 w-3 ml-1 cursor-pointer" 
                      onClick={() => removeCategory(categoryId)}
                    />
                  </Badge>
                );
              })}
              {currentFilters.ratings.map(rating => (
                <Badge key={rating} variant="secondary" className="text-xs">
                  {rating}+ stars
                  <X 
                    className="h-3 w-3 ml-1 cursor-pointer" 
                    onClick={() => removeRating(rating)}
                  />
                </Badge>
              ))}
              {currentFilters.features.map(feature => (
                <Badge key={feature} variant="secondary" className="text-xs">
                  {feature}
                  <X 
                    className="h-3 w-3 ml-1 cursor-pointer" 
                    onClick={() => removeFeature(feature)}
                  />
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Categories Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Categories</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {categories.map((category) => (
            <div key={category.id} className="flex items-center space-x-2">
              <Checkbox 
                id={category.id}
                checked={currentFilters.categories.includes(category.id)}
                onCheckedChange={(checked) => handleCategoryChange(category.id, checked as boolean)}
              />
              <label htmlFor={category.id} className="text-sm font-medium leading-none cursor-pointer">
                {category.name}
              </label>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Distance Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Distance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="text-sm text-gray-600">Within {currentFilters.distance} miles</div>
            <Slider 
              value={[currentFilters.distance]} 
              onValueChange={handleDistanceChange}
              max={100} 
              step={5}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>5 mi</span>
              <span>50 mi</span>
              <span>100 mi</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rating Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Rating</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[5, 4, 3, 2, 1].map((rating) => (
            <div key={rating} className="flex items-center space-x-2">
              <Checkbox 
                id={`rating-${rating}`}
                checked={currentFilters.ratings.includes(rating)}
                onCheckedChange={(checked) => handleRatingChange(rating, checked as boolean)}
              />
              <label htmlFor={`rating-${rating}`} className="text-sm font-medium leading-none cursor-pointer">
                {rating}+ stars
              </label>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Features Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Features</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="open-now"
              checked={currentFilters.features.includes('Open now')}
              onCheckedChange={(checked) => handleFeatureChange('Open now', checked as boolean)}
            />
            <label htmlFor="open-now" className="text-sm font-medium leading-none cursor-pointer">
              Open now
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="featured"
              checked={currentFilters.features.includes('Featured listings')}
              onCheckedChange={(checked) => handleFeatureChange('Featured listings', checked as boolean)}
            />
            <label htmlFor="featured" className="text-sm font-medium leading-none cursor-pointer">
              Featured listings
            </label>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
