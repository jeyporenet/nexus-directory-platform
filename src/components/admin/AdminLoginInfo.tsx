
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Info, Key, User } from 'lucide-react';

export const AdminLoginInfo = () => {
  return (
    <Card className="bg-blue-50 border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-700">
          <Info className="h-5 w-5" />
          Admin Access Information
        </CardTitle>
      </CardHeader>
      <CardContent className="text-blue-600">
        <div className="space-y-3">
          <div className="flex items-start gap-2">
            <User className="h-4 w-4 mt-1" />
            <div>
              <p className="font-medium">Current Admin User:</p>
              <p className="text-sm">futureincltd@gmail.com</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Key className="h-4 w-4 mt-1" />
            <div>
              <p className="font-medium">How to Login:</p>
              <p className="text-sm">Use your existing password at /login</p>
            </div>
          </div>
          <div className="text-xs bg-blue-100 p-2 rounded">
            <p><strong>Note:</strong> This user has been promoted to admin role and can now access all admin features including user management and system settings.</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
