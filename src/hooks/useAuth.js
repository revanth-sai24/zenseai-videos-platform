'use client';

import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { logoutUser, clearError, refreshToken, updateTokenExpiry } from '@/store/slices/authSlice';
import { useEffect, useState, useCallback } from 'react';

export const useAuth = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const authState = useSelector(state => state.auth);

  const logout = useCallback(async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout even if there's an error
      router.push('/');
    }
  }, [dispatch, router]);

  const clearAuthError = () => {
    dispatch(clearError());
  };

  const refreshAuthToken = useCallback(async () => {
    try {
      await dispatch(refreshToken()).unwrap();
      return true;
    } catch (error) {
      console.error('Token refresh error:', error);
      return false;
    }
  }, [dispatch]);

  return {
    user: authState.user,
    isAuthenticated: authState.isAuthenticated,
    isLoading: authState.isLoading,
    error: authState.error,
    isInitialized: authState.isInitialized,
    accessToken: authState.accessToken,
    refreshToken: authState.refreshToken,
    tokenExpiry: authState.tokenExpiry,
    sessionId: authState.sessionId,
    sessionData: authState.sessionData,
    logout,
    clearAuthError,
    refreshAuthToken,
    isLoggedIn: authState.isAuthenticated // For backward compatibility
  };
};

// Hook for token expiration monitoring - MANUAL MODAL SYSTEM
export const useTokenExpiration = () => {
  const { tokenExpiry, isAuthenticated, refreshAuthToken, logout } = useAuth();
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [showExpiryModal, setShowExpiryModal] = useState(false);
  const [hasTriggeredLogout, setHasTriggeredLogout] = useState(false);

  // Handle auto-logout when triggered
  useEffect(() => {
    if (hasTriggeredLogout && logout) {
      console.log('🚨 TOKEN EXPIRED: Auto-logout via proper logout API');
      setShowExpiryModal(false);

      const performLogout = async () => {
        try {
          await logout();
        } catch (error) {
          console.error('Auto-logout failed, forcing redirect:', error);
          // Force clear and redirect if logout fails
          localStorage.clear();
          window.location.href = '/';
        }
      };

      setTimeout(performLogout, 100);
    }
  }, [hasTriggeredLogout, logout]);

  // Monitor token expiration and show modal at 30 seconds remaining
  useEffect(() => {
    if (!isAuthenticated || !tokenExpiry) {
      setTimeRemaining(null);
      setShowExpiryModal(false);
      setHasTriggeredLogout(false);
      return;
    }

    let intervalId;

    const updateTimer = () => {
      const now = Date.now();
      const remaining = tokenExpiry - now;

      setTimeRemaining(remaining);

      // Show modal when 1 minute or less remaining (for 30-minute session)
      if (remaining > 5 * 1000 && remaining <= 60 * 1000) {
        console.log('🚨 TOKEN EXPIRING: Showing manual refresh modal');
        setShowExpiryModal(true);
      } else if (remaining > 60 * 1000) {
        // Token has plenty of time left - ensure modal is closed
        // console.log('✅ TOKEN REFRESHED: Closing modal - time remaining:', Math.ceil(remaining / 1000), 'seconds');
        setShowExpiryModal(false);
      } else if (remaining <= 5 * 1000 && !hasTriggeredLogout) {
        console.log('🚨 AUTO-LOGOUT: Triggering logout with', Math.ceil(remaining / 1000), 'seconds remaining to avoid 401 error');
        setShowExpiryModal(false); // Close modal immediately
        setHasTriggeredLogout(true);
      }
    };

    // Update immediately
    updateTimer();

    // Update every 1 second for precise countdown (more critical with 5-second auto-logout)
    intervalId = setInterval(updateTimer, 1000);

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isAuthenticated, tokenExpiry, hasTriggeredLogout]);

  const handleRefreshToken = useCallback(async () => {
    const success = await refreshAuthToken();
    if (success) {
      // Give a moment for localStorage/cookies to be fully updated
      await new Promise(resolve => setTimeout(resolve, 100));

      // Notify the API client that token was refreshed
      const { notifyTokenRefreshed } = await import('@/lib/protectedApiClient');
      notifyTokenRefreshed();

      // Immediately close modal and reset all states
      setShowExpiryModal(false);
      setTimeRemaining(null);
      setHasTriggeredLogout(false);

      // Force a clean state reset to prevent any lingering modal display
      setTimeout(() => {
        setShowExpiryModal(false);
      }, 50);
    }
    return success;
  }, [refreshAuthToken]);

  const dismissModal = useCallback(() => {
    setShowExpiryModal(false);
  }, []);

  return {
    timeRemaining,
    showExpiryModal,
    handleRefreshToken,
    dismissModal,
    formatTimeRemaining: (ms) => {
      if (!ms) return '0:00';
      const totalSeconds = Math.ceil(ms / 1000); // Use ceil to match progress display
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
  };
};

// Helper hook to get current user info
export const useCurrentUser = () => {
  const { user } = useAuth();

  return {
    name: user?.name || user?.user_name || "User",
    email: user?.email || "user@example.com",
    id: user?.id || user?.user_id || "N/A",
    role: user?.role || "user",
    avatar: user?.avatar || null,
    initials: user?.name?.charAt(0)?.toUpperCase() || user?.user_name?.charAt(0)?.toUpperCase() || "U",
  };
};