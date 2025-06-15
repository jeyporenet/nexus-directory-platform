
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UserPlus, Settings, Shield } from 'lucide-react';
import { AdminUserCreation } from './AdminUserCreation';

export const AdminUserActions = () => {
  const [showUserCreation, setShowUserCreation] = useState(false);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Admin Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={() => setShowUserCreation(!showUserCreation)}
            >
              <UserPlus className="h-4 w-4 mr-2" />
              {showUserCreation ? 'Hide User Creation' : 'Create New User'}
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              System Settings
            </Button>
            <div className="text-sm text-gray-500 mt-4">
              <p>Admin privileges include:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Manage all users and roles</li>
                <li>Create new admin users</li>
                <li>Approve/reject listings</li>
                <li>Access system analytics</li>
                <li>Configure platform settings</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {showUserCreation && <AdminUserCreation />}
    </div>
  );
};
