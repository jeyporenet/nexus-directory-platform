
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parent_id?: string;
  icon_url?: string;
  order_index: number;
  status?: 'active' | 'inactive' | 'archived';
  meta?: Record<string, any>;
  created_at: string;
}

interface CategoryContextType {
  categories: Category[];
  getCategory: (id: string) => Category | undefined;
  getCategoryBySlug: (slug: string) => Category | undefined;
  getSubCategories: (parentId: string) => Category[];
  getRootCategories: () => Category[];
  addCategory: (category: Omit<Category, 'id' | 'created_at'>) => Promise<void>;
  updateCategory: (id: string, updates: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  bulkUpdateCategories: (updates: { id: string; data: Partial<Category> }[]) => Promise<void>;
  searchCategories: (query: string) => Category[];
  getCategoryStats: (categoryId: string) => { listingCount: number; subcategoryCount: number };
  loading: boolean;
  refreshCategories: () => Promise<void>;
}

const CategoryContext = createContext<CategoryContextType | undefined>(undefined);

export const useCategories = () => {
  const context = useContext(CategoryContext);
  if (context === undefined) {
    throw new Error('useCategories must be used within a CategoryProvider');
  }
  return context;
};

export const CategoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('order_index', { ascending: true });

      if (error) {
        console.error('Error fetching categories:', error);
        return;
      }

      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const getCategory = (id: string) => {
    return categories.find(cat => cat.id === id);
  };

  const getCategoryBySlug = (slug: string) => {
    return categories.find(cat => cat.slug === slug);
  };

  const getSubCategories = (parentId: string) => {
    return categories.filter(cat => cat.parent_id === parentId);
  };

  const getRootCategories = () => {
    return categories.filter(cat => !cat.parent_id).sort((a, b) => a.order_index - b.order_index);
  };

  const searchCategories = (query: string) => {
    const lowercaseQuery = query.toLowerCase();
    return categories.filter(cat => 
      cat.name.toLowerCase().includes(lowercaseQuery) ||
      cat.slug.toLowerCase().includes(lowercaseQuery) ||
      (cat.description && cat.description.toLowerCase().includes(lowercaseQuery))
    );
  };

  const getCategoryStats = (categoryId: string) => {
    const subcategories = getSubCategories(categoryId);
    return {
      listingCount: 0, // This would need to be implemented with actual listing data
      subcategoryCount: subcategories.length
    };
  };

  const addCategory = async (categoryData: Omit<Category, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .insert([{
          ...categoryData,
          status: categoryData.status || 'active',
          meta: categoryData.meta || {}
        }])
        .select()
        .single();

      if (error) {
        throw error;
      }

      setCategories(prev => [...prev, data]);
    } catch (error) {
      console.error('Error adding category:', error);
      throw error;
    }
  };

  const updateCategory = async (id: string, updates: Partial<Category>) => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw error;
      }

      setCategories(prev => 
        prev.map(cat => cat.id === id ? { ...cat, ...data } : cat)
      );
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  };

  const bulkUpdateCategories = async (updates: { id: string; data: Partial<Category> }[]) => {
    try {
      await Promise.all(
        updates.map(({ id, data }) => updateCategory(id, data))
      );
    } catch (error) {
      console.error('Error bulk updating categories:', error);
      throw error;
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id);

      if (error) {
        throw error;
      }

      setCategories(prev => prev.filter(cat => cat.id !== id && cat.parent_id !== id));
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  };

  const refreshCategories = async () => {
    await fetchCategories();
  };

  const value = {
    categories,
    getCategory,
    getCategoryBySlug,
    getSubCategories,
    getRootCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    bulkUpdateCategories,
    searchCategories,
    getCategoryStats,
    loading,
    refreshCategories,
  };

  return <CategoryContext.Provider value={value}>{children}</CategoryContext.Provider>;
};
