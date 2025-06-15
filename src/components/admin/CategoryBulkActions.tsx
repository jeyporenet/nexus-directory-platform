
import React from 'react';
import { useCategories } from '@/contexts/CategoryContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Trash2, Move, Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CategoryBulkActionsProps {
  selectedCategoryIds: string[];
  onSuccess: () => void;
}

export const CategoryBulkActions: React.FC<CategoryBulkActionsProps> = ({
  selectedCategoryIds,
  onSuccess,
}) => {
  const { categories, deleteCategory, updateCategory } = useCategories();
  const { toast } = useToast();

  const selectedCategories = categories.filter(cat => 
    selectedCategoryIds.includes(cat.id)
  );

  const handleBulkDelete = async () => {
    const confirmMessage = `Are you sure you want to delete ${selectedCategories.length} categories? This action cannot be undone.`;
    
    if (window.confirm(confirmMessage)) {
      try {
        await Promise.all(
          selectedCategoryIds.map(id => deleteCategory(id))
        );
        
        toast({
          title: "Categories deleted",
          description: `${selectedCategories.length} categories have been deleted successfully.`,
        });
        
        onSuccess();
      } catch (error) {
        toast({
          title: "Error deleting categories",
          description: "Some categories could not be deleted. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const handleBulkReorder = async () => {
    try {
      // Reorder selected categories by moving them to the end
      const maxOrderIndex = Math.max(...categories.map(cat => cat.order_index));
      
      await Promise.all(
        selectedCategoryIds.map((id, index) => 
          updateCategory(id, { order_index: maxOrderIndex + index + 1 })
        )
      );
      
      toast({
        title: "Categories reordered",
        description: `${selectedCategories.length} categories have been moved to the end.`,
      });
      
      onSuccess();
    } catch (error) {
      toast({
        title: "Error reordering categories",
        description: "Please try again later.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="bg-blue-50 border-blue-200">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-blue-900">
              {selectedCategories.length} categories selected
            </span>
            <div className="flex items-center gap-2">
              {selectedCategories.slice(0, 3).map(cat => (
                <span key={cat.id} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  {cat.name}
                </span>
              ))}
              {selectedCategories.length > 3 && (
                <span className="text-xs text-blue-600">
                  +{selectedCategories.length - 3} more
                </span>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleBulkReorder}
              className="flex items-center gap-1"
            >
              <Move className="h-3 w-3" />
              Move to End
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleBulkDelete}
              className="flex items-center gap-1 text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-3 w-3" />
              Delete Selected
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={onSuccess}
            >
              Clear Selection
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
