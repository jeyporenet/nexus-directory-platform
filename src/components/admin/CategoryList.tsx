
import React, { useState } from 'react';
import { useCategories } from '@/contexts/CategoryContext';
import { Category } from '@/contexts/CategoryContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, FolderOpen, Folder } from 'lucide-react';
import { CategoryForm } from './CategoryForm';
import { useToast } from '@/hooks/use-toast';

export const CategoryList = () => {
  const { categories, getRootCategories, getSubCategories, deleteCategory, loading } = useCategories();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const toggleExpanded = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  const handleDelete = async (category: Category) => {
    if (window.confirm(`Are you sure you want to delete "${category.name}"? This will also delete all subcategories.`)) {
      try {
        await deleteCategory(category.id);
        toast({
          title: "Category deleted",
          description: `"${category.name}" has been deleted successfully.`,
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

  const renderCategoryRow = (category: Category, level = 0) => {
    const subCategories = getSubCategories(category.id);
    const hasSubCategories = subCategories.length > 0;
    const isExpanded = expandedCategories.has(category.id);

    return (
      <React.Fragment key={category.id}>
        <TableRow>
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
            </div>
          </TableCell>
          <TableCell>
            <code className="text-sm bg-gray-100 px-2 py-1 rounded">{category.slug}</code>
          </TableCell>
          <TableCell>{category.description || '-'}</TableCell>
          <TableCell>
            <Badge variant="outline">{category.order_index}</Badge>
          </TableCell>
          <TableCell>
            <Badge variant={hasSubCategories ? "default" : "secondary"}>
              {hasSubCategories ? `${subCategories.length} subcategories` : 'No subcategories'}
            </Badge>
          </TableCell>
          <TableCell>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditingCategory(category)}
                className="flex items-center gap-1"
              >
                <Edit className="h-3 w-3" />
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDelete(category)}
                className="flex items-center gap-1 text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-3 w-3" />
                Delete
              </Button>
            </div>
          </TableCell>
        </TableRow>
        {isExpanded && subCategories.map(subCategory => renderCategoryRow(subCategory, level + 1))}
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

  const rootCategories = getRootCategories();

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Categories ({categories.length} total)</CardTitle>
        </CardHeader>
        <CardContent>
          {rootCategories.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No categories found. Create your first category to get started.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Subcategories</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rootCategories.map(category => renderCategoryRow(category))}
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
    </>
  );
};
