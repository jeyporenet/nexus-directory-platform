
import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export const CategoryBreadcrumbs = () => {
  return (
    <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
      <Link to="/admin" className="flex items-center hover:text-gray-900">
        <Home className="h-4 w-4 mr-1" />
        Admin
      </Link>
      <ChevronRight className="h-4 w-4" />
      <span className="text-gray-900 font-medium">Category Management</span>
    </nav>
  );
};
