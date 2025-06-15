
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Menu, User, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout, isAdmin, profileLoading, profile } = useAuth();

  // Debug logging to track admin state
  console.log('Header render - Auth state:', {
    user: user?.email,
    profile: profile,
    isAdmin: isAdmin,
    profileLoading: profileLoading,
    userRole: profile?.role
  });

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-teal-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">N</span>
            </div>
            <span className="text-xl font-bold text-gray-900">Nexus Directory</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/browse" className="text-gray-600 hover:text-gray-900 transition-colors">
              Browse
            </Link>
            <Link to="/search" className="text-gray-600 hover:text-gray-900 transition-colors">
              Search
            </Link>
            {user && (
              <Link to="/add-listing" className="flex items-center text-blue-600 hover:text-blue-700 transition-colors">
                <Plus className="w-4 h-4 mr-1" />
                Add Listing
              </Link>
            )}
          </nav>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-2">
                {profileLoading ? (
                  <div className="text-sm text-gray-500">Loading profile...</div>
                ) : (
                  <>
                    {/* Show both admin and regular dashboard options for debugging */}
                    {isAdmin && (
                      <Link to="/admin">
                        <Button variant="ghost" size="sm" className="bg-red-50 hover:bg-red-100 text-red-700">
                          <User className="w-4 h-4 mr-2" />
                          Admin Panel
                        </Button>
                      </Link>
                    )}
                    {!isAdmin && (
                      <Link to="/dashboard">
                        <Button variant="ghost" size="sm">
                          <User className="w-4 h-4 mr-2" />
                          Dashboard
                        </Button>
                      </Link>
                    )}
                    {/* Debug info - remove after testing */}
                    <span className="text-xs text-gray-400">
                      Role: {profile?.role || 'unknown'}
                    </span>
                  </>
                )}
                <Button variant="ghost" size="sm" onClick={logout}>
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm">Login</Button>
                </Link>
                <Link to="/signup">
                  <Button size="sm">Sign Up</Button>
                </Link>
              </div>
            )}
            
            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <nav className="flex flex-col space-y-2">
              <Link to="/browse" className="py-2 text-gray-600 hover:text-gray-900">
                Browse
              </Link>
              <Link to="/search" className="py-2 text-gray-600 hover:text-gray-900">
                Search
              </Link>
              {user && (
                <Link to="/add-listing" className="py-2 text-blue-600 hover:text-blue-700">
                  Add Listing
                </Link>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};
