import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import axios from 'axios';
import { API_URLs } from '@/lib/apis';
import protectedApiClient from '@/lib/protectedApiClient';

// --- Generic API Call ---
const callDataProfilingAPI = (endpoint, options = {}) => {
    const { method, params, data, ...rest } = options;
    if (!method) {
        throw new Error('HTTP method must be specified in options.method');
    }
    return axios({ url: endpoint, method, params, data, ...rest });
};

// --- Query Hooks ---
export const useDataProfilingGet = (endpoint, params = {}, queryOptions = {}) => {
    const { onSuccess, onError, ...restQueryOptions } = queryOptions;

    const queryResult = useQuery({
        queryKey: [endpoint, params],
        queryFn: () => callDataProfilingAPI(endpoint, { method: 'get', params }).then(res => res.data),
        ...restQueryOptions,
    });

    // Handle onSuccess callback
    useEffect(() => {
        if (queryResult.isSuccess && queryResult.data && onSuccess) {
            onSuccess(queryResult.data);
        }
    }, [queryResult.isSuccess, queryResult.data, onSuccess]);

    // Handle onError callback
    useEffect(() => {
        if (queryResult.isError && queryResult.error && onError) {
            onError(queryResult.error);
        }
    }, [queryResult.isError, queryResult.error, onError]);

    return queryResult;
};

export const useDataProfilingPost = (endpoint, mutationOptions = {}) =>
    useMutation({
        mutationFn: (data) => callDataProfilingAPI(endpoint, { 
            method: 'post', 
            data,
            headers: { 'Content-Type': 'application/json' }
        }).then(res => res.data),
        ...mutationOptions,
    });

// --- Data Profiling Specific Hooks ---

// Get Connections (GET)
export const useDataProfilingConnections = (queryOptions = {}) =>
    useQuery({
        queryKey: dataProfilingQueryKeys.connections,
        queryFn: async () => {
            const response = await protectedApiClient.dataProfiling.getConnections(`${API_URLs.baseURL}/connections/mask`);
            // const response = await axios.get(`${API_URLs.baseURL}/connections/mask`);
            return response.data.connections || [];
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        ...queryOptions,
    });

// Get Tables (dependent query)
export const useDataProfilingTables = (connectionName, queryOptions = {}) =>
    useQuery({
        queryKey: dataProfilingQueryKeys.tables(connectionName),
        queryFn: async () => {
            const response = await protectedApiClient.dataProfiling.getTables(API_URLs.get_tables, {
                connection_name: connectionName
            });
            // const response = await axios.post(API_URLs.get_tables, {
            //     connection_name: connectionName
            // }, {
            //     headers: { 'Content-Type': 'application/json' }
            // });
            return response.data.tables || [];
        },
        enabled: !!connectionName,
        staleTime: 3 * 60 * 1000, // 3 minutes
        ...queryOptions,
    });

// Connect and Pull Data (mutation)
export const useConnectAndPullData = (mutationOptions = {}) => {
    const queryClient = useQueryClient();
    
    return useMutation({
        mutationFn: async ({ connectionData, tableName }) => {
            const requestData = {
                db_type: connectionData.db_type,
                connection_name: connectionData.connection_name,
                table: tableName,
                data_source_type: "db"
            };
            const response = await protectedApiClient.dataProfiling.connectAndPullData(API_URLs.connect_and_pull, requestData);
            // const response = await axios.post(API_URLs.connect_and_pull, requestData, {
            //     headers: { 'Content-Type': 'application/json' }
            // });
            return response.data;
        },
        onSuccess: (data, variables) => {
            // Cache the table data
            queryClient.setQueryData(
                dataProfilingQueryKeys.tableData(variables.connectionData, variables.tableName),
                data
            );
        },
        ...mutationOptions,
    });
};

// Get Column Names (dependent query)
export const useDataProfilingColumns = (filePath, queryOptions = {}) =>
    useQuery({
        queryKey: dataProfilingQueryKeys.columns(filePath),
        queryFn: async () => {
            // Validate filePath before making API call
            if (!filePath || typeof filePath !== 'string') {
                throw new Error('Invalid file path provided for columns query');
            }
            const response = await protectedApiClient.dataProfiling.technicalColumnProfiling(API_URLs.technical_columns, { file_path: filePath });
            // const response = await axios.post(
            //     API_URLs.technical_columns,
            //     { file_path: filePath },
            //     { headers: { 'Content-Type': 'application/json' } }
            // );
            return response.data.columns || [];
        },
        enabled: !!filePath && queryOptions.enabled !== false, // Only enable if filePath exists and not explicitly disabled
        staleTime: 10 * 60 * 1000, // 10 minutes
        retry: (failureCount, error) => {
            // Don't retry if it's a 400 error (bad request)
            if (error?.response?.status === 400) {
                return false;
            }
            // Retry up to 2 times for other errors
            return failureCount < 2;
        },
        ...queryOptions,
    });

// Technical Summary (dependent query)
export const useTechnicalSummary = (filePath, queryOptions = {}) =>
    useQuery({
        queryKey: dataProfilingQueryKeys.technicalSummary(filePath),
        queryFn: async () => {
            const response = await protectedApiClient.dataProfiling.technicalSummary(API_URLs.technical_summary, { file_path: filePath });
            // const response = await axios.post(
            //     API_URLs.technical_summary,
            //     { file_path: filePath },
            //     { headers: { 'Content-Type': 'application/json' } }
            // );
            return response.data;
        },
        enabled: !!filePath && (queryOptions.enabled !== false), // Enable if filePath exists and not explicitly disabled
        staleTime: 15 * 60 * 1000, // 15 minutes
        ...queryOptions,
    });

// Technical Top Values (dependent query)
export const useTechnicalTopValues = (filePath, queryOptions = {}) =>
    useQuery({
        queryKey: dataProfilingQueryKeys.technicalTopValues(filePath),
        queryFn: async () => {
            const response = await protectedApiClient.dataProfiling.technicalTopValues(API_URLs.technical_top_values, { file_path: filePath });
            // const response = await axios.post(
            //     API_URLs.technical_top_values,
            //     { file_path: filePath },
            //     { headers: { 'Content-Type': 'application/json' } }
            // );
            return response.data;
        },
        enabled: !!filePath && (queryOptions.enabled !== false), // Enable if filePath exists and not explicitly disabled
        staleTime: 15 * 60 * 1000, // 15 minutes
        ...queryOptions,
    });

// Survivorship Analysis (dependent query)
export const useSurvivorship = (filePath, statusColumn, activeValue, queryOptions = {}) =>
    useQuery({
        queryKey: dataProfilingQueryKeys.survivorship(filePath, statusColumn, activeValue),
        queryFn: async () => {
            if (!statusColumn) {
                // If no status column is detected, return a message instead of failing
                return {
                    message: 'No status column detected for survivorship analysis',
                    reason: 'Survivorship analysis requires a column that represents record status or state',
                    suggestion: 'Ensure your data has a column like: status, state, active, enabled, flag, etc.'
                };
            }

            const response = await protectedApiClient.dataProfiling.technicalSurvivorship(API_URLs.technical_survivorship, {
                file_path: filePath,
                status_column: statusColumn,
                active_value: activeValue
            });
            //
            // const response = await axios.post(API_URLs.technical_survivorship, {
            //     file_path: filePath,
            //     status_column: statusColumn,
            //     active_value: activeValue
            // });
            return response.data;
        },
        enabled: !!filePath && (queryOptions.enabled !== false), // Run even without status column to show informative message
        staleTime: 10 * 60 * 1000, // 10 minutes
        retry: false, // Don't retry on failure since it's likely a data issue
        ...queryOptions,
    });

// Duplicates Analysis (dependent query)
export const useDuplicates = (filePath, fuzzyColumns, threshold = 75, queryOptions = {}) =>
    useQuery({
        queryKey: dataProfilingQueryKeys.duplicates(filePath, fuzzyColumns, threshold),
        queryFn: async () => {
            const response = await protectedApiClient.dataProfiling.technicalDuplicates(API_URLs.technical_duplicates, {
                file_path: filePath,
                fuzzy_columns: fuzzyColumns,
                threshold
            });
            //
            // const response = await axios.post(API_URLs.technical_duplicates, {
            //     file_path: filePath,
            //     fuzzy_columns: fuzzyColumns,
            //     threshold
            // });
            return response.data;
        },
        enabled: !!filePath && (queryOptions.enabled !== false), // Enable if filePath exists and not explicitly disabled
        staleTime: 10 * 60 * 1000, // 10 minutes
        ...queryOptions,
    });

// Business Profiling (dependent query)
export const useBusinessProfiling = (filePath, col1, col2, col3, queryOptions = {}) =>
    useQuery({
        queryKey: dataProfilingQueryKeys.businessProfiling(filePath, col1, col2, col3),
        queryFn: async () => {
            if (!col1 || !col2 || !col3) {
                throw new Error("Please select all three columns (col1, col2, and KPI) for analysis");
            }
            
            const response = await protectedApiClient.dataProfiling.businessComprehensiveProfiling(API_URLs.business_comprehensive, {
                file_path: filePath,
                col1,
                col2,
                col3
            });
            //

            // const response = await axios.post(
            //     API_URLs.business_comprehensive,
            //     {
            //         file_path: filePath,
            //         col1,
            //         col2,
            //         col3
            //     },
            //     { headers: { 'Content-Type': 'application/json' } }
            // );
            return response.data;
        },
        enabled: false, // Only run when manually triggered
        staleTime: 15 * 60 * 1000, // 15 minutes
        ...queryOptions,
    });

// Business Dataset Profiling (initial profiling before column selection)
export const useBusinessDatasetProfiling = (filePath, description = '', queryOptions = {}) =>
    useQuery({
        queryKey: dataProfilingQueryKeys.businessDatasetProfile(filePath, description),
        queryFn: async () => {
            const response = await protectedApiClient.dataProfiling.businessProfile(API_URLs.business_profile, {
                file_path: filePath,
                description
            });
            //
            //
            // const response = await axios.post(
            //     API_URLs.business_profile,
            //     {
            //         file_path: filePath,
            //         description
            //     },
            //     { headers: { 'Content-Type': 'application/json' } }
            // );
            return response.data;
        },
        enabled: false, // Only run when manually triggered
        staleTime: 15 * 60 * 1000, // 15 minutes
        ...queryOptions,
    });

// Custom hook for running technical profiling (combines multiple queries)
export const useTechnicalProfiling = (filePath, columns, queryOptions = {}) => {
    // Default to disabled, but allow override
    const defaultOptions = { enabled: false, ...queryOptions };
    
    const summaryQuery = useTechnicalSummary(filePath, defaultOptions);
    const topValuesQuery = useTechnicalTopValues(filePath, defaultOptions);
    
    // Enhanced auto-detect status column for survivorship - look for various patterns
    const findStatusColumn = (cols) => {
        if (!cols || !Array.isArray(cols)) return null;
        
        // Look for columns that might represent status/state
        const statusPatterns = [
            'status', 'state', 'active', 'enabled', 'flag', 'indicator',
            'current', 'latest', 'valid', 'live', 'record_status',
            'row_status', 'is_active', 'is_valid', 'is_current'
        ];
        
        // First, try exact matches (case-insensitive)
        for (const pattern of statusPatterns) {
            const match = cols.find(col => 
                col.toLowerCase() === pattern ||
                col.toLowerCase().includes(pattern)
            );
            if (match) return match;
        }
        
        // If no exact match, look for columns ending with common suffixes
        const suffixes = ['_status', '_state', '_flag', '_ind', '_flg'];
        for (const suffix of suffixes) {
            const match = cols.find(col => col.toLowerCase().endsWith(suffix));
            if (match) return match;
        }
        
        return null;
    };
    
    const statusCol = findStatusColumn(columns);
    const activeVal = 'active'; // Default active value, could be made configurable
    
    // Always attempt survivorship - the query itself will handle the case where no status column exists
    const survivorshipQuery = useSurvivorship(filePath, statusCol, activeVal, defaultOptions);
    
    const fuzzyColumns = columns && columns.length > 0 ? columns : null;
    const duplicatesQuery = useDuplicates(filePath, fuzzyColumns, 75, defaultOptions);
    
    return {
        summary: summaryQuery,
        topValues: topValuesQuery,
        survivorship: survivorshipQuery,
        duplicates: duplicatesQuery,
        isLoading: summaryQuery.isLoading || topValuesQuery.isLoading || survivorshipQuery.isLoading || duplicatesQuery.isLoading,
        isError: summaryQuery.isError || topValuesQuery.isError || survivorshipQuery.isError || duplicatesQuery.isError,
        error: summaryQuery.error || topValuesQuery.error || survivorshipQuery.error || duplicatesQuery.error,
        // Expose detected status column for debugging/UI purposes
        detectedStatusColumn: statusCol
    };
};

// --- Query Keys for invalidation ---
export const dataProfilingQueryKeys = {
    connections: ['data-profiling', 'connections'],
    tables: (connectionName) => ['data-profiling', 'tables', connectionName],
    tableData: (connectionData, tableName) => ['data-profiling', 'table-data', connectionData, tableName],
    columns: (filePath) => ['data-profiling', 'columns', filePath],
    technicalSummary: (filePath) => ['data-profiling', 'technical-summary', filePath],
    technicalTopValues: (filePath) => ['data-profiling', 'technical-top-values', filePath],
    survivorship: (filePath, statusColumn, activeValue) => ['data-profiling', 'survivorship', filePath, statusColumn, activeValue],
    duplicates: (filePath, fuzzyColumns, threshold) => ['data-profiling', 'duplicates', filePath, fuzzyColumns, threshold],
    businessProfiling: (filePath, col1, col2, col3) => ['data-profiling', 'business-profiling', filePath, col1, col2, col3],
    businessDatasetProfile: (filePath, description) => ['data-profiling', 'business-dataset-profile', filePath, description],
};
