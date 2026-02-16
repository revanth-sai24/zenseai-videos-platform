'use client';

import React, { useState, useCallback, useMemo, memo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useCurrentUser } from '@/hooks/useAuth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  User, 
  Settings, 
  LogOut, 
  Clock,
  Shield,
  ChevronDown
} from 'lucide-react';

const UserMenu = memo(({ variant = 'light' }) => {
  const router = useRouter();
  const { logout, tokenExpiry, sessionData, isAuthenticated } = useAuth();
  const { name, email, initials, role } = useCurrentUser();
  const [isOpen, setIsOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Update current time every second for real-time countdown
  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Early return if not authenticated to prevent unnecessary renders
  if (!isAuthenticated) {
    return null;
  }

  const timeInfo = useMemo(() => {
    if (!tokenExpiry) return { remaining: 'Unknown', color: 'gray' };
    
    // Calculate exact time remaining with seconds precision
    const remaining = tokenExpiry - currentTime;
    
    if (remaining <= 0) return { remaining: 'Expired', color: 'red' };
    
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
    
    let timeString;
    if (hours > 0) {
      timeString = `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      timeString = `${minutes}m ${seconds}s`;
    } else {
      timeString = `${seconds}s`;
    }

    let color;
    if (remaining <= 5 * 60 * 1000) color = 'red'; // 5 minutes
    else if (remaining <= 15 * 60 * 1000) color = 'yellow'; // 15 minutes
    else color = 'green';

    return { remaining: timeString, color };
  }, [tokenExpiry, currentTime]); // Recalculate every second for real-time updates

  const handleProfileClick = useCallback(() => {
    setIsOpen(false);
    router.push('/profile');
  }, [router]);

  const handleLogout = useCallback(() => {
    setIsOpen(false);
    logout();
  }, [logout]);

  // Theme-aware styling
  const isDark = variant === 'dark';
  const buttonClasses = isDark 
    ? "relative h-10 w-auto px-3 flex items-center gap-2 hover:bg-white/20 text-white border-white/30 hover:border-white/50 hover:text-white transition-colors"
    : "relative h-10 w-auto px-3 flex items-center gap-2 hover:bg-gray-100";
  
  const textClasses = isDark 
    ? "text-sm font-medium text-white"
    : "text-sm font-medium text-gray-900";
    
  const iconClasses = isDark 
    ? "h-3 w-3 text-white/70"
    : "h-3 w-3 text-gray-400";
    
  const timeTextClasses = isDark 
    ? "text-xs text-white/70"
    : "text-xs text-gray-500";
    
  const chevronClasses = isDark 
    ? "h-4 w-4 text-white/70"
    : "h-4 w-4 text-gray-400";

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={buttonClasses}
        >
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-blue-500 text-white text-sm font-medium">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="hidden md:flex flex-col items-start">
            <span className={textClasses}>{name}</span>
            <div className="flex items-center gap-1">
              <Clock className={iconClasses} />
              <span className={timeTextClasses}>
                {timeInfo.remaining}
              </span>
            </div>
          </div>
          <ChevronDown className={chevronClasses} />
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent className="w-80" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-2">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-blue-500 text-white font-medium">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-sm font-medium leading-none">{name}</p>
                <p className="text-xs text-muted-foreground mt-1">{email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary" className="text-xs">
                    <Shield className="h-3 w-3 mr-1" />
                    {role}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator />
        
        {/* Session Status */}
        <div className="px-2 py-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Session Status:</span>
            <Badge 
              variant={timeInfo.color === 'green' ? 'default' : 
                     timeInfo.color === 'yellow' ? 'secondary' : 'destructive'}
              className="text-xs"
            >
              {sessionData?.status || 'Active'}
            </Badge>
          </div>
          <div className="flex items-center justify-between text-xs mt-1">
            <span className="text-muted-foreground">Time Remaining:</span>
            <span className={`font-medium ${
              timeInfo.color === 'red' ? 'text-red-600' :
              timeInfo.color === 'yellow' ? 'text-yellow-600' : 'text-green-600'
            }`}>
              {timeInfo.remaining}
            </span>
          </div>
          {sessionData?.session_id && (
            <div className="flex items-center justify-between text-xs mt-1">
              <span className="text-muted-foreground">Session ID:</span>
              <span className="font-mono text-xs">
                ...{sessionData.session_id.slice(-8)}
              </span>
            </div>
          )}
        </div>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={handleProfileClick} className="cursor-pointer">
          <User className="mr-2 h-4 w-4" />
          <span>Profile</span>
        </DropdownMenuItem>
        
        {/* <DropdownMenuItem className="cursor-pointer">
          <Settings className="mr-2 h-4 w-4" />
          <span>Settings</span>
        </DropdownMenuItem> */}
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem 
          onClick={handleLogout} 
          className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
});

UserMenu.displayName = 'UserMenu';

export default UserMenu;