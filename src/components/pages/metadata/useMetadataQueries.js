
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import axios from 'axios';
import { API_URLs } from '@/lib/apis';
import { protectedAxios as axios } from '@/lib/protectedApiClient';

/**
 * Dynamic Axios-based API function
 * Handles GET and POST (and other methods) dynamically based on options/data presence
 * @param {string} endpoint - API endpoint (relative to API_BASE)
 * @param {object} options - Axios config: { method, params, data, ... }
 * @returns {Promise}
 */
export function callMetadataAPI(endpoint, options = {}) {
    let { method, params, data, ...rest } = options;
    // If method is not provided, infer from data presence
    if (!method) {
        method = data ? "post" : "get";
    }
    return axios({
        url: `${endpoint}`,
        method,
        params,
        data,
        ...rest,
    });
}


// Dynamic React Query hook for GET/POST/PUT/DELETE API calls
export function useDynamicQuery(endpoint, options = {}, queryOptions = {}) {
    return useQuery({
        queryKey: [endpoint, options],
        queryFn: () => callMetadataAPI(endpoint, options).then(res => res.data),
        ...queryOptions,
    });
}

// Dynamic React Mutation hook for POST/PUT/DELETE API calls
export function useDynamicMutation(endpoint, options = {}, mutationOptions = {}) {
    return useMutation({
        mutationFn: (payload) => {
            let mergedOptions = { ...options };
            if (options.method === 'delete' || options.method === 'get') {
                mergedOptions = { ...mergedOptions, params: { ...options.params, ...payload } };
            } else if (options.method === 'post' || options.method === 'put') {
                // If payload has a 'params' key, merge it into params, rest into data
                if (payload && typeof payload === 'object' && payload.params) {
                    const { params, ...dataRest } = payload;
                    mergedOptions = {
                        ...mergedOptions,
                        params: { ...options.params, ...params },
                        data: { ...options.data, ...dataRest }
                    };
                } else {
                    mergedOptions = { ...mergedOptions, data: { ...options.data, ...payload } };
                }
            }
            return callMetadataAPI(endpoint, mergedOptions).then(res => res.data);
        },
        ...mutationOptions,
    });
}

// Fetch all connections for a user
export function useUserConnections(user_id, type = "database", options = {}) {
    return useDynamicQuery(`${API_URLs.get_user_connections}`, { method: 'get' }, { enabled: !!user_id, ...options });
}

// Fetch all domains
export function useDomains(user_id, options = {}) {
    return useDynamicQuery(API_URLs.get_domains, { method: 'get', params: { user_id } }, options);
}

// Fetch tables by domain
export function useTablesByDomain({ user_id, domain_name }, options = {}) {
    return useDynamicQuery(API_URLs.get_tables_by_domain, { method: 'get', params: { user_id, domain_name } }, { enabled: !!user_id && !!domain_name, ...options });
}

// Fetch table metadata
export function useTableMetadata({ user_id, source_table_name, domain_name }, options = {}) {
    return useDynamicQuery(`${API_URLs.get_table_metadata}`, { method: 'get', params: { user_id, source_table_name, domain_name } }, { enabled: !!user_id && !!source_table_name && !!domain_name, ...options });
}

// Enrich metadata (POST)
export function useEnrichMetaData(options = {}) {
    return useDynamicMutation(API_URLs.enrich_metadata, { method: 'post' }, { retry: false, ...options });
}

// Save metadata (POST)
export function useSaveMetaData(options = {}) {
    return useDynamicMutation(API_URLs.save_metadata, { method: 'post' }, options);
}


// List source tables for a connection/domain
export function useListSourceTables(options = {}) {
    return useDynamicMutation(API_URLs.list_source_tables, { method: 'post' }, {
        retry: false,
        networkMode: 'online',
        ...options
    });
}

// Insert table metadata for selected tables
export function useInsertTableMetadata(options = {}) {
    return useDynamicMutation(API_URLs.insert_table_metadata, { method: 'post' }, options);
}

// Fetch metadata for a domain (submit)
// export function useFetchSourceMetadata(options = {}) {
//     return useDynamicMutation('/metadata/fetchSourceMetadata', { method: 'post' }, options);
// }

// Table metadata mutation (GET)
export function useTableMetadataMutation(options = {}) {
    return useDynamicMutation(`${API_URLs.get_table_metadata}`, { method: 'get' }, options);
}

// Get DDL statements for selected tables
export function useGetDDLStatements(options = {}) {
    return useDynamicMutation(API_URLs.get_ddl_statements, { method: 'post' }, {
        retry: false,
        networkMode: 'online',
        ...options
    });
}
