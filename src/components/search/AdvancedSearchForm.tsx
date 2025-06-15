
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useCategories } from '@/contexts/CategoryContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, MapPin, Filter } from 'lucide-react';

interface SearchFormData {
  query: string;
  location: string;
  category: string;
  radius: string;
}

interface AdvancedSearchFormProps {
  onSearch: (filters: SearchFormData) => void;
  initialQuery?: string;
  initialLocation?: string;
}

export const AdvancedSearchForm: React.FC<AdvancedSearchFormProps> = ({
  onSearch,
  initialQuery = '',
  initialLocation = ''
}) => {
  const { getRootCategories } = useCategories();
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const { register, handleSubmit, setValue, watch } = useForm<SearchFormData>({
    defaultValues: {
      query: initialQuery,
      location: initialLocation,
      category: 'all',
      radius: '10',
    },
  });

  const rootCategories = getRootCategories();

  const onSubmit = (data: SearchFormData) => {
    // Convert 'all' back to empty string for search logic
    const searchData = {
      ...data,
      category: data.category === 'all' ? '' : data.category
    };
    onSearch(searchData);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Search Businesses
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Basic Search */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                {...register('query')}
                placeholder="Search for businesses, services..."
                className="pl-10"
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                {...register('location')}
                placeholder="City, State or ZIP code"
                className="pl-10"
              />
            </div>
          </div>

          {/* Advanced Filters Toggle */}
          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-sm"
            >
              <Filter className="h-4 w-4 mr-2" />
              {showAdvanced ? 'Hide' : 'Show'} Advanced Filters
            </Button>
          </div>

          {/* Advanced Filters */}
          {showAdvanced && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <Select onValueChange={(value) => setValue('category', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Any category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any category</SelectItem>
                    {rootCategories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Radius
                </label>
                <Select onValueChange={(value) => setValue('radius', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="10 miles" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 miles</SelectItem>
                    <SelectItem value="10">10 miles</SelectItem>
                    <SelectItem value="25">25 miles</SelectItem>
                    <SelectItem value="50">50 miles</SelectItem>
                    <SelectItem value="100">100 miles</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Search Button */}
          <Button type="submit" className="w-full md:w-auto">
            <Search className="h-4 w-4 mr-2" />
            Search Businesses
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
