'use client';

import React, { useState, useEffect, memo, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Clock, AlertTriangle, RefreshCw, LogOut, Shield, Timer } from 'lucide-react';
import { useTokenExpiration, useAuth } from '@/hooks/useAuth';

const TokenExpirationModal = memo(() => {
  const {
    timeRemaining,
    showExpiryModal,
    handleRefreshToken,
    dismissModal,
    formatTimeRemaining
  } = useTokenExpiration();
  
  const { logout } = useAuth();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshSuccess, setRefreshSuccess] = useState(false);
  const [refreshError, setRefreshError] = useState(null);

  // Calculate progress percentage (from 60 seconds down to 5 seconds = 55 second warning period)
  const progressPercentage = useMemo(() => {
    if (!showExpiryModal || !timeRemaining) return 0;
    const maxWarningTime = 60 * 1000; // 60 seconds (1 minute)
    const minWarningTime = 5 * 1000; // 5 seconds (auto-logout threshold)
    const warningRange = maxWarningTime - minWarningTime; // 55 seconds
    
    // Clamp timeRemaining between 5 and 60 seconds
    const clampedTime = Math.max(minWarningTime, Math.min(maxWarningTime, timeRemaining));
    const timeInRange = clampedTime - minWarningTime;
    
    return Math.max(0, (timeInRange / warningRange) * 100);
  }, [showExpiryModal, timeRemaining]);

  // Escape key handler removed - users must choose "Refresh Token" or "Logout" explicitly

  // NOTE: Removed auto-close effects from modal to prevent infinite loops
  // The useTokenExpiration hook handles all modal state logic centrally

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setRefreshError(null);
    
    try {
      const success = await handleRefreshToken();
      if (success) {
        setRefreshSuccess(true);
        console.log('✅ Token refresh successful - modal should close automatically');
        // Modal closes automatically via handleRefreshToken
        // Reset states after a brief moment
        setTimeout(() => {
          setRefreshSuccess(false);
          setIsRefreshing(false);
        }, 100);
      } else {
        setRefreshError("Failed to refresh token. Please login again.");
        setIsRefreshing(false);
      }
    } catch (error) {
      setRefreshError("Network error. Please check your connection.");
      setIsRefreshing(false);
    }
  };

  const handleLogout = async () => {
    try {
      console.log('🚪 Initiating logout process...');
      // Close modal first to prevent multiple logout calls
      dismissModal();
      
      // Call proper logout API and clear all data
      await logout();
      
      console.log('✅ Logout completed successfully');
    } catch (error) {
      console.error('❌ Logout failed:', error);
      // Force clear localStorage and redirect even if logout API fails
      localStorage.clear();
      window.location.href = '/';
    }
  };

  if (!showExpiryModal) return null;

  return (
    <Dialog open={showExpiryModal}>
      <DialogContent className="sm:max-w-lg border-0 bg-gradient-to-br from-white to-gray-50/50 shadow-2xl" closeButton={false}>
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 via-amber-500/5 to-orange-500/5 rounded-lg opacity-50" />
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-red-500/10 to-amber-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        
        <div className="relative z-10">
          <DialogHeader className="pb-6">
            <div className="flex flex-col items-center text-center space-y-3">
              {/* Animated Warning Icon */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-amber-500 rounded-full animate-ping opacity-20" />
                <div className="relative bg-gradient-to-r from-red-500 to-amber-500 p-4 rounded-full shadow-lg">
                  <Shield className="h-8 w-8 text-white animate-pulse" />
                </div>
              </div>
              
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-red-600 via-red-500 to-amber-600 bg-clip-text text-transparent">
                Security Alert
              </DialogTitle>
              <p className="text-sm text-gray-600 font-medium">
                Your session is about to expire for security reasons
              </p>
            </div>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Countdown Display */}
            <div className="bg-gradient-to-r from-red-50 to-amber-50 border border-red-200/30 rounded-xl p-6 text-center">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="bg-gradient-to-r from-red-500 to-amber-500 p-2 rounded-full">
                  <Timer className="h-5 w-5 text-white animate-spin" />
                </div>
                <span className="text-lg font-semibold text-gray-700">Time Remaining</span>
              </div>
              
              <div className="text-4xl font-bold bg-gradient-to-r from-red-600 via-red-500 to-amber-600 bg-clip-text text-transparent mb-2 font-mono tracking-wider">
                {formatTimeRemaining(timeRemaining)}
              </div>
              
              <div className="text-sm text-gray-600 mb-4">
                {Math.ceil(timeRemaining / 1000)} seconds until auto-logout
              </div>

              {/* Enhanced Progress Bar */}
              <div className="space-y-3">
                <div className="relative">
                  <Progress 
                    value={progressPercentage} 
                    className="h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner"
                  />
                  <div 
                    className={`absolute top-0 left-0 h-3 rounded-full transition-all duration-500 ${
                      timeRemaining < 10000 
                        ? "bg-gradient-to-r from-red-500 to-red-600 shadow-lg shadow-red-500/50" 
                        : "bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg shadow-amber-500/50"
                    }`}
                    style={{ width: `${progressPercentage}%` }}
                  />
                  {/* Animated pulse effect */}
                  <div 
                    className={`absolute top-0 left-0 h-3 rounded-full animate-pulse ${
                      timeRemaining < 10000 ? "bg-red-400/30" : "bg-amber-400/30"
                    }`}
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
                
                <div className="flex justify-between text-xs text-gray-500 font-medium">
                  <span>Critical Zone</span>
                  <span>Safe Zone</span>
                </div>
              </div>
            </div>

            {/* Status Messages */}
            {refreshSuccess && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="bg-green-500 p-2 rounded-full">
                    <RefreshCw className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-green-800 font-semibold">
                      Success! Session Extended
                    </p>
                    <p className="text-xs text-green-600">
                      Your session has been refreshed successfully
                    </p>
                  </div>
                </div>
              </div>
            )}

            {refreshError && (
              <div className="bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="bg-red-500 p-2 rounded-full">
                    <AlertTriangle className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-red-800 font-semibold">
                      Refresh Failed
                    </p>
                    <p className="text-xs text-red-600">{refreshError}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Security Information */}
            <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border border-blue-200/50 rounded-xl p-5">
              <div className="flex items-start gap-4">
                <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-2 rounded-full flex-shrink-0 mt-0.5">
                  <Shield className="h-4 w-4 text-white" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                    Security Protection Active
                  </h4>
                  <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
                    <p>
                      🔒 <strong>Auto-logout at 5 seconds</strong> prevents unauthorized access
                    </p>
                    <p>
                      🛡️ <strong>30-minute sessions</strong> with 1-minute warning for security
                    </p>
                    <p className="text-blue-700 font-medium">
                      Choose an action below to continue or end your session safely
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-3 pt-6 relative z-10">
          {/* Logout Button */}
          <Button
            variant="outline"
            onClick={handleLogout}
            className="flex-1 h-12 flex items-center justify-center gap-3 bg-white hover:bg-gray-50 border-2 border-gray-300 hover:border-gray-400 text-gray-700 hover:text-gray-900 font-semibold transition-all duration-200 rounded-xl shadow-sm hover:shadow-md"
          >
            <LogOut className="h-5 w-5" />
            <span>Logout Safely</span>
          </Button>
          
          {/* Refresh Button */}
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex-1 h-12 flex items-center justify-center gap-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold transition-all duration-200 rounded-xl shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isRefreshing ? (
              <>
                <RefreshCw className="h-5 w-5 animate-spin" />
                <span>Extending Session...</span>
              </>
            ) : (
              <>
                <div className="bg-white/20 p-1 rounded-full">
                  <RefreshCw className="h-4 w-4" />
                </div>
                <span>Extend Session</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});

TokenExpirationModal.displayName = 'TokenExpirationModal';

export default TokenExpirationModal;