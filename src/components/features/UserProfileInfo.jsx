'use client';

import React, { memo } from 'react';
import { useAuth, useCurrentUser } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { User, Mail, Shield, Clock, Database } from 'lucide-react';

const UserProfileInfo = () => {
  const { tokenExpiry, sessionId, sessionData, user, isAuthenticated } = useAuth();
  const { name, email, id, role, initials } = useCurrentUser();
  const [currentTime, setCurrentTime] = React.useState(Date.now());

  // Update current time every second for real-time countdown
  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (!isAuthenticated) {
    return null;
  }

  const formatExpiryTime = (expiry) => {
    if (!expiry) return 'Unknown';
    const expiryDate = new Date(expiry);
    return expiryDate.toLocaleString();
  };

  const getTimeRemaining = (expiry) => {
    if (!expiry) return 'Unknown';
    const remaining = expiry - currentTime;
    
    if (remaining <= 0) return 'Expired';
    
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const getExpiryStatus = (expiry) => {
    if (!expiry) return { color: 'gray', text: 'Unknown' };
    
    const remaining = expiry - currentTime;
    
    if (remaining <= 0) {
      return { color: 'red', text: 'Expired' };
    } else if (remaining <= 2 * 60 * 1000) { // 2 minutes
      return { color: 'red', text: 'Expiring Soon' };
    } else if (remaining <= 5 * 60 * 1000) { // 5 minutes
      return { color: 'yellow', text: 'Active' };
    } else {
      return { color: 'green', text: 'Active' };
    }
  };

  const expiryStatus = getExpiryStatus(tokenExpiry);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center font-semibold">
            {initials}
          </div>
          <div>
            <h3 className="text-lg font-semibold">{name}</h3>
            <p className="text-sm text-gray-500">User Profile</p>
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <User className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-sm font-medium">User ID</p>
              <p className="text-sm text-gray-600">{id}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-sm font-medium">Email</p>
              <p className="text-sm text-gray-600">{email}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Shield className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-sm font-medium">Role</p>
              <Badge variant="secondary" className="text-xs">
                {role}
              </Badge>
            </div>
          </div>

          {sessionId && (
            <div className="flex items-center gap-3">
              <Database className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium">Session ID</p>
                <p className="text-sm text-gray-600 font-mono">
                  {sessionId.substring(0, 8)}...{sessionId.substring(sessionId.length - 8)}
                </p>
              </div>
            </div>
          )}

          {sessionData && (
            <>
              <div className="flex items-center gap-3">
                <Database className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm font-medium">Pillar Name</p>
                  <p className="text-sm text-gray-600">{sessionData.pillar_name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm font-medium">Login Time</p>
                  <p className="text-sm text-gray-600">
                    {new Date(sessionData.login_time).toLocaleString()}
                  </p>
                </div>
              </div>
            </>
          )}

          {user?.last_login && (
            <div className="flex items-center gap-3">
              <Clock className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium">Last Login</p>
                <p className="text-sm text-gray-600">
                  {new Date(user.last_login).toLocaleString()}
                </p>
              </div>
            </div>
          )}
        </div>

        <Separator />

        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Clock className="h-4 w-4 text-gray-500" />
            <div className="flex-1">
              <p className="text-sm font-medium">Session Status</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge 
                  variant={expiryStatus.color === 'green' ? 'default' : 
                          expiryStatus.color === 'yellow' ? 'secondary' : 'destructive'}
                >
                  {expiryStatus.text}
                </Badge>
                <span className={`text-xs font-medium ${
                  expiryStatus.color === 'red' ? 'text-red-600' :
                  expiryStatus.color === 'yellow' ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  {getTimeRemaining(tokenExpiry)} remaining
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-600">Token Expires:</p>
              {/* <span className={`text-sm font-bold ${
                expiryStatus.color === 'red' ? 'text-red-600' :
                expiryStatus.color === 'yellow' ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {getTimeRemaining(tokenExpiry)}
              </span> */}
            </div>
            <p className="text-xs font-mono text-gray-700">
              {formatExpiryTime(tokenExpiry)}
            </p>
          </div>
        </div>

        {/* {tokenExpiry && (
          <div className="pt-2">
            <div className="text-xs text-gray-500 text-center">
              Session will auto-refresh when needed
            </div>
          </div>
        )} */}
      </CardContent>
    </Card>
  );
};

export default memo(UserProfileInfo);