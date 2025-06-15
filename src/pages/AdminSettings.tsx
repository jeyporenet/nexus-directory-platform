
import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate, useLocation } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AdminNavigation } from '@/components/admin/AdminNavigation';
import { Settings, Database, Globe, Shield } from 'lucide-react';

const AdminSettings = () => {
  const { isAuthenticated, isAdmin, loading: authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Platform Settings</h1>
          <p className="text-gray-600 mt-2">Configure platform-wide settings and preferences</p>
        </div>

        <AdminNavigation />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Site Configuration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Manage site-wide settings, SEO configuration, and general platform preferences.
              </p>
              <div className="space-y-2 text-sm text-gray-500">
                <p>• Site title and description</p>
                <p>• Contact information</p>
                <p>• Social media links</p>
                <p>• Terms and privacy policy</p>
              </div>
              <p className="text-sm text-yellow-600 mt-4 font-medium">Coming Soon</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Database Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Database backup, cleanup, and maintenance tools for platform administrators.
              </p>
              <div className="space-y-2 text-sm text-gray-500">
                <p>• Database backups</p>
                <p>• Data cleanup utilities</p>
                <p>• Performance monitoring</p>
                <p>• Migration tools</p>
              </div>
              <p className="text-sm text-yellow-600 mt-4 font-medium">Coming Soon</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Configure security policies, rate limiting, and access controls.
              </p>
              <div className="space-y-2 text-sm text-gray-500">
                <p>• User authentication policies</p>
                <p>• Rate limiting configuration</p>
                <p>• API access controls</p>
                <p>• Audit logging</p>
              </div>
              <p className="text-sm text-yellow-600 mt-4 font-medium">Coming Soon</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Feature Flags
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Enable or disable specific platform features and experimental functionality.
              </p>
              <div className="space-y-2 text-sm text-gray-500">
                <p>• User registration</p>
                <p>• Listing submissions</p>
                <p>• Review system</p>
                <p>• Premium features</p>
              </div>
              <p className="text-sm text-yellow-600 mt-4 font-medium">Coming Soon</p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminSettings;
