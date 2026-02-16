/**
 * Custom hook for optimized refresh intervals across components
 * Provides consistent timing and intelligent refresh logic
 */
import { useMemo } from 'react';

export const useOptimizedRefresh = ({
    pendingUploads = [],
    hasRecentActivity = false,
    lastPendingTime = null,
    customConfig = {}
}) => {
    const defaultConfig = {
        activeProcessingInterval: 5000,      // 5 seconds when processing (reduced from 2s)
        recentActivityInterval: 10000,       // 10 seconds for recent activity (increased from 5s) 
        postPendingGracePeriod: 60000,       // 1 minute grace period
        staleTime: 5000,                     // 5 second stale time for reduced API calls
        backgroundRefresh: true,             // Refresh when tab inactive
        retryOnError: true,                  // Retry failed requests
        initialFetchDelay: 0,                // No delay for initial fetch
        ...customConfig
    };

    const shouldRefresh = useMemo(() => {
        // Only refresh when there are active pending uploads
        return pendingUploads.length > 0;
    }, [pendingUploads.length]);

    const refreshInterval = useMemo(() => {
        // DISABLED: No automatic polling to prevent API spam
        // Users should manually refresh or use manual triggers
        return false;
    }, [pendingUploads.length, defaultConfig.activeProcessingInterval]);

    const queryOptions = useMemo(() => ({
        refetchInterval: refreshInterval,
        refetchIntervalInBackground: false,  // Disable background refresh to prevent continuous calls
        refetchOnWindowFocus: false,         // Disable refetch on window focus to prevent continuous calls
        refetchOnMount: true,                // Always fetch on mount
        refetchOnReconnect: false,           // Disable refetch on reconnect to prevent continuous calls
        staleTime: 10000,                   // 10 seconds stale time to balance freshness and API calls
        gcTime: 5 * 60 * 1000,              // 5 minutes cache time
        retry: false,                       // Disable retry to prevent continuous calls
        networkMode: 'online',              // Only when online
        enabled: true,                      // Always enabled but controlled by intervals
    }), [refreshInterval]);

    return {
        shouldRefresh,
        refreshInterval,
        queryOptions,
        config: defaultConfig
    };
};

export default useOptimizedRefresh;
