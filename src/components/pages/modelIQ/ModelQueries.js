import { useQuery, useMutation } from '@tanstack/react-query';
import { useEffect } from 'react';
import { protectedAxios } from '@/lib/protectedApiClient';
import { API_URLs } from '@/lib/apis';

// --- Generic Dynamic API Call ---
const callModelAPI = (endpoint, options = {}) => {
    const { method, params, data, ...rest } = options;
    if (!method) {
        throw new Error('HTTP method must be specified in options.method');
    }
    // Use protectedAxios for automatic JWT token handling and refresh
    return protectedAxios({ url: endpoint, method, params, data, ...rest });
};

// --- Explicit HTTP Method Hooks ---
export const useModelGet = (endpoint, params = {}, queryOptions = {}) => {
    const { onSuccess, onError, ...restQueryOptions } = queryOptions;

    const queryResult = useQuery({
        queryKey: [endpoint, params],
        queryFn: () => callModelAPI(endpoint, { method: 'get', params }).then(res => res.data),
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

export const useModelPost = (endpoint, mutationOptions = {}) =>
    useMutation({
        mutationFn: (data) => callModelAPI(endpoint, { method: 'post', data }).then(res => res.data),
        ...mutationOptions,
    });

export const useModelPut = (endpoint, mutationOptions = {}) =>
    useMutation({
        mutationFn: (data) => callModelAPI(endpoint, { method: 'put', data }).then(res => res.data),
        ...mutationOptions,
    });

export const useModelDelete = (endpoint, mutationOptions = {}) =>
    useMutation({
        // Send JSON in the request body for DELETE (not as query params)
        mutationFn: async (data) => {
            if (!endpoint) {
                throw new Error('Endpoint is required for delete operation');
            }
            try {
                const response = await callModelAPI(endpoint, {
                    method: 'delete',
                    data,
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
                return response.data;
            } catch (error) {
                // Enhance error message for debugging
                throw new Error(error?.response?.data?.message || error?.message || 'Delete operation failed');
            }
        },
        ...mutationOptions,
    });

/* --- Model IQ Endpoints --- */

// Get User Connections (GET)
export const useModelUserConnections = (user_id, type = "database", queryOptions = {}) =>
    useModelGet(`${API_URLs.get_user_connections}`, { type }, { enabled: !!user_id, ...queryOptions });

// List Source Tables (POST)
export const useModelListSourceTables = (mutationOptions = {}) =>
    useModelPost(API_URLs.list_source_tables, mutationOptions);

// Get Domains (GET)
export const useModelDomains = (params = {}, queryOptions = {}) =>
    useModelGet(API_URLs.get_model_domains, params, queryOptions);

// Get Tables by Domain (GET)
export const useModelTablesByDomain = (params = {}, queryOptions = {}) =>
    useModelGet(API_URLs.get_model_tables_by_domain, params, queryOptions);

// Insert Table Relationships (POST)
export const useInsertTableRelationships = (mutationOptions = {}) =>
    useModelPost(API_URLs.insert_table_relationships, mutationOptions);

// Create Model Dataset (POST)
export const useCreateModelDataset = (mutationOptions = {}) =>
    useModelPost(API_URLs.create_model_dataset, mutationOptions);

// Insert Table Metadata / Create Connection (POST)
export const useInsertTableMetadata = (mutationOptions = {}) =>
    useModelPost(API_URLs.insert_table_metadata, mutationOptions);

// Get Table Relationships (GET)
// params: { connection_id, user_id, domain_name, tables (comma-separated string) }
export const useGetTableRelationships = (params = {}, queryOptions = {}) =>
    useModelGet(API_URLs.get_model_table_relationships, params, queryOptions);

// Add Manual Relationship (POST)
export const useAddManualRelationship = (mutationOptions = {}) =>
    useModelPost(API_URLs.add_model_manual_relationship, mutationOptions);

// Delete Manual Relationship (DELETE)
export const useDeleteManualRelationship = (mutationOptions = {}) =>
    useModelDelete(API_URLs.delete_manual_relationship, mutationOptions);

// Get Table Columns (GET)
export const useGetTableColumns = (params = {}, queryOptions = {}) =>
    useModelGet(API_URLs.get_model_table_columns, params, queryOptions);

// Get Columns By Tables (GET) - for ReactFlow visualization
export const useGetColumnsByTables = (params = {}, queryOptions = {}) =>
    useModelGet(API_URLs.get_model_columns_by_tables, params, queryOptions);

// LLM Generated Relationships (POST)
export const useLLMGeneratedRelationships = (mutationOptions = {}) =>
    useModelPost(API_URLs.llm_generated_relationships, mutationOptions);

// Download Relationships (POST) - handles CSV file download
export const useDownloadRelationships = (mutationOptions = {}) =>
    useMutation({
        mutationFn: async (data) => {
            if (!API_URLs.download_relationships) {
                throw new Error('Download endpoint URL is not defined');
            }
            try {
                const response = await protectedAxios({
                    url: API_URLs.download_relationships,
                    method: 'post',
                    data,
                    responseType: 'blob', // Important for file downloads
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

                // Extract filename from Content-Disposition header if available
                const contentDisposition = response.headers['content-disposition'];
                let filename = 'relationships.csv';
                if (contentDisposition) {
                    const filenameMatch = contentDisposition.match(/filename="(.+)"/);
                    if (filenameMatch && filenameMatch[1]) {
                        filename = filenameMatch[1];
                    }
                }

                // Create blob URL and trigger download
                const blob = new Blob([response.data], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);

                // Create temporary link and trigger download
                const link = document.createElement('a');
                link.href = url;
                link.download = filename;
                document.body.appendChild(link);
                link.click();

                // Cleanup
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);

                return { success: true, filename };
            } catch (error) {
                // Enhance error message for debugging
                throw new Error(error?.response?.data?.message || error?.message || 'Download failed');
            }
        },
        ...mutationOptions,
    });

// Download Model Documentation (POST) - handles PDF file download
export const useDownloadModelDocumentation = (mutationOptions = {}) =>
    useMutation({
        mutationFn: async (data) => {
            if (!API_URLs.download_model_documentation) {
                throw new Error('Download model documentation endpoint URL is not defined');
            }
            try {
                const response = await protectedAxios({
                    url: API_URLs.download_model_documentation,
                    method: 'post',
                    data,
                    responseType: 'blob', // Important for file downloads
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

                // Extract filename from Content-Disposition header if available
                const contentDisposition = response.headers['content-disposition'];
                let filename = 'model_documentation.pdf';
                if (contentDisposition) {
                    const filenameMatch = contentDisposition.match(/filename="(.+)"/);
                    if (filenameMatch && filenameMatch[1]) {
                        filename = filenameMatch[1];
                    }
                }

                // Create blob URL and trigger download
                const blob = new Blob([response.data], { type: 'application/pdf' });
                const url = window.URL.createObjectURL(blob);

                // Create temporary link and trigger download
                const link = document.createElement('a');
                link.href = url;
                link.download = filename;
                document.body.appendChild(link);
                link.click();

                // Cleanup
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);

                return { success: true, filename };
            } catch (error) {
                // Enhance error message for debugging
                throw new Error(error?.response?.data?.message || error?.message || 'Download failed');
            }
        },
        ...mutationOptions,
    });
