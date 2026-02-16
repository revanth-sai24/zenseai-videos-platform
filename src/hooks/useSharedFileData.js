/**
 * Shared data hook for file statistics and files list
 * Ensures both cards and table are always synchronized
 */
import { useCallback, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import useOptimizedRefresh from './useOptimizedRefresh';

export const useSharedFileData = ({
    useFileStatistics,
    useAllUploadedFiles,
    pendingUploads = [],
    hasRecentActivity = false,
    lastPendingTime = null,
    onDataUpdate = null
}) => {
    const queryClient = useQueryClient();
    const refreshTimeoutRef = useRef(null);
    
    // Get optimized query options for fast status updates
    // More aggressive polling during batch uploads to catch all files simultaneously
    const isBatchUpload = pendingUploads.length > 1;
    const { queryOptions, shouldRefresh } = useOptimizedRefresh({
        pendingUploads,
        hasRecentActivity,
        lastPendingTime,
        customConfig: {
            activeProcessingInterval: isBatchUpload ? 3000 : 5000,   // 3s for batch, 5s for single
            recentActivityInterval: isBatchUpload ? 6000 : 10000,    // 6s for batch, 10s for single
            staleTime: isBatchUpload ? 2000 : 5000,                  // 2s for batch, 5s for single
            postPendingGracePeriod: 60000,    // 1 minute grace period
            retryOnError: false,              // Disable retry to prevent continuous calls
            backgroundRefresh: false,         // Disable background refreshing to prevent continuous calls
        }
    });



    // Fetch statistics
    const statisticsQuery = useFileStatistics({
        ...queryOptions,
        onSuccess: (data) => {
            if (onDataUpdate) {
                onDataUpdate('statistics', data);
            }
        }
    });

    // Fetch files list
    const filesQuery = useAllUploadedFiles({
        ...queryOptions,
        onSuccess: (data) => {
            if (onDataUpdate) {
                onDataUpdate('files', data);
            }
        }
    });

    // Debounced force refresh to prevent multiple rapid calls
    const forceRefresh = useCallback(() => {
        if (refreshTimeoutRef.current) {
            clearTimeout(refreshTimeoutRef.current);
        }
        
        refreshTimeoutRef.current = setTimeout(() => {
            const promises = [];
            if (statisticsQuery.refetch) promises.push(statisticsQuery.refetch());
            if (filesQuery.refetch) promises.push(filesQuery.refetch());
            if (promises.length > 0) {
                Promise.all(promises);
            }
        }, 500); // Shorter delay for immediate refreshes
    }, [statisticsQuery, filesQuery]);

    // Smart batch refresh for multiple file uploads  
    useEffect(() => {
        if (pendingUploads.length > 0) {
            // Clear any existing timeout
            if (refreshTimeoutRef.current) {
                clearTimeout(refreshTimeoutRef.current);
            }
            
            // For multiple files, wait a bit longer to let backend process them
            // This ensures all pending files appear in the table simultaneously
            const isBatchUpload = pendingUploads.length > 1;
            const refreshDelay = isBatchUpload ? 2000 : 800; // 2s for batch, 0.8s for single
            
            refreshTimeoutRef.current = setTimeout(() => {
                const promises = [];
                if (statisticsQuery.refetch) promises.push(statisticsQuery.refetch());
                if (filesQuery.refetch) promises.push(filesQuery.refetch());
                if (promises.length > 0) {
                    Promise.all(promises);
                }
            }, refreshDelay);
        }
    }, [pendingUploads.length, statisticsQuery, filesQuery]);

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (refreshTimeoutRef.current) {
                clearTimeout(refreshTimeoutRef.current);
            }
        };
    }, []);

    return {
        statistics: {
            data: statisticsQuery.data,
            isLoading: statisticsQuery.isLoading,
            error: statisticsQuery.error,
            refetch: statisticsQuery.refetch
        },
        files: {
            data: filesQuery.data || [],
            isLoading: filesQuery.isLoading,
            error: filesQuery.error,
            refetch: filesQuery.refetch
        },
        shouldRefresh,
        forceRefresh,
        queryOptions
    };
};

export default useSharedFileData;
