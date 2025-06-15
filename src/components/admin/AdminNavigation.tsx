
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FolderTree, Users, Settings, BarChart3, FileText } from 'lucide-react';

export const AdminNavigation = () => {
  const location = useLocation();

  const navigationItems = [
    {
      path: '/admin',
      label: 'Dashboard',
      icon: BarChart3,
      description: 'Overview and analytics'
    },
    {
      path: '/admin/categories',
      label: 'Category Management',
      icon: FolderTree,
      description: 'Manage directory categories'
    },
    {
      path: '/admin/users',
      label: 'User Management',
      icon: Users,
      description: 'Manage users and permissions'
    },
    {
      path: '/admin/listings',
      label: 'Listing Management',
      icon: FileText,
      description: 'Review and manage listings'
    },
    {
      path: '/admin/settings',
      label: 'Settings',
      icon: Settings,
      description: 'Platform configuration'
    }
  ];

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <h3 className="font-semibold text-lg text-gray-900 mb-4">Admin Navigation</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link key={item.path} to={item.path}>
                <Button
                  variant={isActive ? "default" : "outline"}
                  className={`w-full h-auto p-4 flex flex-col items-center gap-2 ${
                    isActive ? 'bg-blue-600 hover:bg-blue-700' : 'hover:bg-gray-50'
                  }`}
                >
                  <Icon className="h-6 w-6" />
                  <div className="text-center">
                    <div className="font-medium text-sm">{item.label}</div>
                    <div className={`text-xs ${isActive ? 'text-blue-100' : 'text-gray-500'}`}>
                      {item.description}
                    </div>
                  </div>
                </Button>
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
