
import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parent_id?: string;
  icon_url?: string;
  order_index: number;
  created_at: string;
}

interface CategoryContextType {
  categories: Category[];
  getCategory: (id: string) => Category | undefined;
  getCategoryBySlug: (slug: string) => Category | undefined;
  getSubCategories: (parentId: string) => Category[];
  getRootCategories: () => Category[];
  addCategory: (category: Omit<Category, 'id' | 'created_at'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  loading: boolean;
}

const CategoryContext = createContext<CategoryContextType | undefined>(undefined);

export const useCategories = () => {
  const context = useContext(CategoryContext);
  if (context === undefined) {
    throw new Error('useCategories must be used within a CategoryProvider');
  }
  return context;
};

// Mock data for demonstration
const mockCategories: Category[] = [
  {
    id: '1',
    name: 'Restaurants',
    slug: 'restaurants',
    description: 'Dining and food establishments',
    order_index: 1,
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'Healthcare',
    slug: 'healthcare',
    description: 'Medical services and practitioners',
    order_index: 2,
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    name: 'Automotive',
    slug: 'automotive',
    description: 'Car services and dealerships',
    order_index: 3,
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '4',
    name: 'Home Services',
    slug: 'home-services',
    description: 'Contractors and home improvement',
    order_index: 4,
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '5',
    name: 'Shopping',
    slug: 'shopping',
    description: 'Retail stores and shopping',
    order_index: 5,
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '6',
    name: 'Beauty & Spa',
    slug: 'beauty-spa',
    description: 'Beauty salons and spa services',
    order_index: 6,
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '7',
    name: 'Fitness',
    slug: 'fitness',
    description: 'Gyms and fitness centers',
    order_index: 7,
    created_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '8',
    name: 'Education',
    slug: 'education',
    description: 'Schools and educational services',
    order_index: 8,
    created_at: '2024-01-01T00:00:00Z'
  }
];

export const CategoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [loading, setLoading] = useState(false);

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

  const addCategory = (categoryData: Omit<Category, 'id' | 'created_at'>) => {
    const newCategory: Category = {
      ...categoryData,
      id: Date.now().toString(),
      created_at: new Date().toISOString()
    };
    setCategories(prev => [...prev, newCategory]);
  };

  const updateCategory = (id: string, updates: Partial<Category>) => {
    setCategories(prev => 
      prev.map(cat => cat.id === id ? { ...cat, ...updates } : cat)
    );
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(cat => cat.id !== id && cat.parent_id !== id));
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
    loading
  };

  return <CategoryContext.Provider value={value}>{children}</CategoryContext.Provider>;
};
