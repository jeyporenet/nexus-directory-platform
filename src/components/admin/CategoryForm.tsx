
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCategories, Category } from '@/contexts/CategoryContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { X, AlertCircle, CheckCircle, Copy } from 'lucide-react';

const categoryFormSchema = z.object({
  name: z.string()
    .min(2, 'Category name must be at least 2 characters')
    .max(50, 'Category name must be less than 50 characters'),
  description: z.string()
    .max(200, 'Description must be less than 200 characters')
    .optional(),
  parent_id: z.string().optional(),
  order_index: z.number().min(0, 'Order must be 0 or greater'),
  custom_slug: z.string()
    .regex(/^[a-z0-9-]*$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .optional(),
});

type CategoryFormData = z.infer<typeof categoryFormSchema>;

interface CategoryFormProps {
  category?: Category;
  onSuccess: () => void;
  onCancel: () => void;
}

export const CategoryForm: React.FC<CategoryFormProps> = ({ category, onSuccess, onCancel }) => {
  const { addCategory, updateCategory, getRootCategories, refreshCategories, categories } = useCategories();
  const { toast } = useToast();
  const [generatedSlug, setGeneratedSlug] = useState('');
  const [isSlugAvailable, setIsSlugAvailable] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!category;

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const checkSlugAvailability = (slug: string) => {
    if (!slug) {
      setIsSlugAvailable(null);
      return;
    }
    
    const existingCategory = categories.find(cat => 
      cat.slug === slug && (!isEditing || cat.id !== category.id)
    );
    setIsSlugAvailable(!existingCategory);
  };

  const form = useForm<CategoryFormData>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: category?.name || '',
      description: category?.description || '',
      parent_id: category?.parent_id || 'none',
      order_index: category?.order_index || 0,
      custom_slug: category?.slug || '',
    },
  });

  const watchedName = form.watch('name');
  const watchedCustomSlug = form.watch('custom_slug');

  useEffect(() => {
    if (watchedName && !watchedCustomSlug) {
      const slug = generateSlug(watchedName);
      setGeneratedSlug(slug);
      checkSlugAvailability(slug);
    } else if (watchedCustomSlug) {
      setGeneratedSlug(watchedCustomSlug);
      checkSlugAvailability(watchedCustomSlug);
    }
  }, [watchedName, watchedCustomSlug, categories, isEditing, category?.id]);

  const onSubmit = async (data: CategoryFormData) => {
    if (isSubmitting) return;

    const finalSlug = data.custom_slug || generatedSlug;
    
    if (!finalSlug) {
      toast({
        title: "Invalid slug",
        description: "Please provide a valid category name or custom slug.",
        variant: "destructive",
      });
      return;
    }

    if (isSlugAvailable === false) {
      toast({
        title: "Slug already exists",
        description: "Please choose a different name or custom slug.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const categoryData = {
        name: data.name.trim(),
        slug: finalSlug,
        description: data.description?.trim() || '',
        parent_id: data.parent_id === 'none' ? null : data.parent_id || null,
        order_index: data.order_index,
        status: 'active' as const,
        meta: {},
      };

      if (isEditing) {
        await updateCategory(category.id, categoryData);
        toast({
          title: "Category updated",
          description: `"${data.name}" has been updated successfully.`,
        });
      } else {
        await addCategory(categoryData);
        toast({
          title: "Category created",
          description: `"${data.name}" has been created successfully.`,
        });
      }

      await refreshCategories();
      form.reset();
      onSuccess();
    } catch (error: any) {
      console.error('Error saving category:', error);
      toast({
        title: "Error saving category",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const rootCategories = getRootCategories().filter(cat => !isEditing || cat.id !== category?.id);

  const copySlug = () => {
    navigator.clipboard.writeText(generatedSlug);
    toast({
      title: "Slug copied",
      description: "Category slug has been copied to clipboard.",
    });
  };

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle>{isEditing ? 'Edit Category' : 'Add New Category'}</CardTitle>
          <CardDescription>
            {isEditing ? 'Update category information' : 'Create a new category for your directory'}
          </CardDescription>
        </div>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category Name *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter category name" 
                      {...field}
                      maxLength={50}
                    />
                  </FormControl>
                  <FormDescription>
                    Use a clear, descriptive name for your category.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <label className="text-sm font-medium">Generated Slug</label>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded border">
                <code className="flex-1 text-sm">{generatedSlug || 'Enter a category name to generate slug'}</code>
                {generatedSlug && (
                  <>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={copySlug}
                      className="h-6 w-6 p-0"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    {isSlugAvailable === true && (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    )}
                    {isSlugAvailable === false && (
                      <AlertCircle className="h-4 w-4 text-red-600" />
                    )}
                  </>
                )}
              </div>
              {isSlugAvailable === false && (
                <p className="text-sm text-red-600">This slug is already taken</p>
              )}
              {isSlugAvailable === true && (
                <p className="text-sm text-green-600">Slug is available</p>
              )}
            </div>

            <FormField
              control={form.control}
              name="custom_slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Custom Slug (Optional)</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="custom-slug" 
                      {...field}
                      pattern="[a-z0-9-]*"
                    />
                  </FormControl>
                  <FormDescription>
                    Override the auto-generated slug. Use only lowercase letters, numbers, and hyphens.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Brief description of this category"
                      className="min-h-[100px]"
                      maxLength={200}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Optional description to help users understand this category (max 200 characters)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="parent_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Parent Category</FormLabel>
                  <Select 
                    onValueChange={(value) => field.onChange(value)} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select parent category (optional)" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">No parent (root category)</SelectItem>
                      {rootCategories.map((parentCategory) => (
                        <SelectItem key={parentCategory.id} value={parentCategory.id}>
                          {parentCategory.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Leave empty to create a root category, or select a parent for a subcategory
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="order_index"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Display Order</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      min="0"
                      placeholder="0"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormDescription>
                    Lower numbers appear first in category lists. Use increments of 10 for easier reordering.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-4 pt-4 border-t">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting || isSlugAvailable === false}
              >
                {isSubmitting ? 'Saving...' : (isEditing ? 'Update Category' : 'Create Category')}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
