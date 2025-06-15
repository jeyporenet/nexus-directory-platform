
import React, { useState } from 'react';
import { useCategories } from '@/contexts/CategoryContext';
import { useListings } from '@/contexts/ListingContext';
import { Category } from '@/contexts/CategoryContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Edit, Trash2, FolderOpen, Folder, GripVertical, Download, Upload, BarChart3, Eye, EyeOff } from 'lucide-react';
import { CategoryForm } from './CategoryForm';
import { CategoryBulkActions } from './CategoryBulkActions';
import { CategoryStatsModal } from './CategoryStatsModal';
import { useToast } from '@/hooks/use-toast';

interface CategoryListProps {
  searchQuery?: string;
}

export const CategoryList: React.FC<CategoryListProps> = ({ searchQuery = '' }) => {
  const { categories, getRootCategories, getSubCategories, deleteCategory, updateCategory, loading, searchCategories } = useCategories();
  const { listings } = useListings();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());
  const [showStats, setShowStats] = useState<Category | null>(null);
  const { toast } = useToast();

  // Filter categories based on search query
  const filteredCategories = searchQuery 
    ? searchCategories(searchQuery)
    : categories;

  const displayCategories = searchQuery 
    ? filteredCategories
    : getRootCategories();

  const toggleExpanded = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  const toggleSelected = (categoryId: string) => {
    const newSelected = new Set(selectedCategories);
    if (newSelected.has(categoryId)) {
      newSelected.delete(categoryId);
    } else {
      newSelected.add(categoryId);
    }
    setSelectedCategories(newSelected);
  };

  const selectAll = () => {
    if (selectedCategories.size === displayCategories.length) {
      setSelectedCategories(new Set());
    } else {
      setSelectedCategories(new Set(displayCategories.map(cat => cat.id)));
    }
  };

  const toggleCategoryStatus = async (category: Category) => {
    const newStatus = category.status === 'active' ? 'inactive' : 'active';
    try {
      await updateCategory(category.id, { status: newStatus });
      toast({
        title: "Category status updated",
        description: `"${category.name}" is now ${newStatus}.`,
      });
    } catch (error) {
      toast({
        title: "Error updating category",
        description: "Please try again later.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (category: Category) => {
    const subCategories = getSubCategories(category.id);
    const categoryListings = listings.filter(listing => listing.category_id === category.id);
    
    let confirmMessage = `Are you sure you want to delete "${category.name}"?`;
    if (subCategories.length > 0) {
      confirmMessage += ` This will also delete ${subCategories.length} subcategories.`;
    }
    if (categoryListings.length > 0) {
      confirmMessage += ` ${categoryListings.length} listings will lose their category assignment.`;
    }

    if (window.confirm(confirmMessage)) {
      try {
        await deleteCategory(category.id);
        toast({
          title: "Category deleted",
          description: `"${category.name}" has been deleted successfully.`,
        });
        setSelectedCategories(prev => {
          const newSelected = new Set(prev);
          newSelected.delete(category.id);
          return newSelected;
        });
      } catch (error) {
        toast({
          title: "Error deleting category",
          description: "Please try again later.",
          variant: "destructive",
        });
      }
    }
  };

  const getCategoryStats = (categoryId: string) => {
    const directListings = listings.filter(listing => listing.category_id === categoryId);
    const subCategories = getSubCategories(categoryId);
    const subCategoryListings = subCategories.reduce((acc, subCat) => {
      return acc + listings.filter(listing => listing.category_id === subCat.id).length;
    }, 0);

    return {
      directListings: directListings.length,
      totalListings: directListings.length + subCategoryListings,
      subcategories: subCategories.length,
    };
  };

  const exportCategories = () => {
    const categoryData = categories.map(cat => ({
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      parent_slug: cat.parent_id ? categories.find(p => p.id === cat.parent_id)?.slug : null,
      order_index: cat.order_index,
      status: cat.status,
    }));

    const dataStr = JSON.stringify(categoryData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'categories.json';
    link.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Categories exported",
      description: "Categories have been exported successfully.",
    });
  };

  const renderCategoryRow = (category: Category, level = 0) => {
    const subCategories = getSubCategories(category.id);
    const hasSubCategories = subCategories.length > 0;
    const isExpanded = expandedCategories.has(category.id);
    const isSelected = selectedCategories.has(category.id);
    const stats = getCategoryStats(category.id);

    return (
      <React.Fragment key={category.id}>
        <TableRow>
          <TableCell>
            <div className="flex items-center gap-2">
              <Checkbox
                checked={isSelected}
                onCheckedChange={() => toggleSelected(category.id)}
              />
              <div className="cursor-grab">
                <GripVertical className="h-4 w-4 text-gray-400" />
              </div>
            </div>
          </TableCell>
          <TableCell>
            <div className="flex items-center gap-2" style={{ paddingLeft: `${level * 20}px` }}>
              {hasSubCategories && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleExpanded(category.id)}
                  className="p-1 h-6 w-6"
                >
                  {isExpanded ? <FolderOpen className="h-4 w-4" /> : <Folder className="h-4 w-4" />}
                </Button>
              )}
              <span className="font-medium">{category.name}</span>
              {category.status === 'inactive' && (
                <Badge variant="secondary" className="text-xs">Inactive</Badge>
              )}
              {category.status === 'archived' && (
                <Badge variant="outline" className="text-xs">Archived</Badge>
              )}
            </div>
          </TableCell>
          <TableCell>
            <code className="text-sm bg-gray-100 px-2 py-1 rounded">{category.slug}</code>
          </TableCell>
          <TableCell className="max-w-xs">
            <div className="truncate" title={category.description}>
              {category.description || '-'}
            </div>
          </TableCell>
          <TableCell>
            <Badge variant="outline">{category.order_index}</Badge>
          </TableCell>
          <TableCell>
            <div className="flex items-center gap-2">
              <Badge variant={stats.totalListings > 0 ? "default" : "secondary"}>
                {stats.totalListings} listings
              </Badge>
              {hasSubCategories && (
                <Badge variant="outline">
                  {subCategories.length} subcategories
                </Badge>
              )}
            </div>
          </TableCell>
          <TableCell>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleCategoryStatus(category)}
                className="h-8 w-8 p-0"
                title={category.status === 'active' ? 'Deactivate' : 'Activate'}
              >
                {category.status === 'active' ? 
                  <Eye className="h-3 w-3" /> : 
                  <EyeOff className="h-3 w-3" />
                }
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowStats(category)}
                className="h-8 w-8 p-0"
                title="View Stats"
              >
                <BarChart3 className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditingCategory(category)}
                className="h-8 w-8 p-0"
                title="Edit"
              >
                <Edit className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(category)}
                className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                title="Delete"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </TableCell>
        </TableRow>
        {!searchQuery && isExpanded && subCategories.map(subCategory => renderCategoryRow(subCategory, level + 1))}
      </React.Fragment>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p>Loading categories...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>
              Categories ({displayCategories.length} 
              {searchQuery ? ` of ${categories.length}` : ''} total)
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={exportCategories}
                className="flex items-center gap-1"
              >
                <Download className="h-3 w-3" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {selectedCategories.size > 0 && (
            <div className="mb-4">
              <CategoryBulkActions
                selectedCategoryIds={Array.from(selectedCategories)}
                onSuccess={() => setSelectedCategories(new Set())}
              />
            </div>
          )}

          {displayCategories.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {searchQuery ? (
                <p>No categories found matching "{searchQuery}". Try a different search term.</p>
              ) : (
                <p>No categories found. Create your first category to get started.</p>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedCategories.size === displayCategories.length}
                      onCheckedChange={selectAll}
                    />
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayCategories.map(category => renderCategoryRow(category))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {editingCategory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <CategoryForm
              category={editingCategory}
              onSuccess={() => setEditingCategory(null)}
              onCancel={() => setEditingCategory(null)}
            />
          </div>
        </div>
      )}

      {showStats && (
        <CategoryStatsModal
          category={showStats}
          onClose={() => setShowStats(null)}
        />
      )}
    </>
  );
};
