// import { protectedAxios as axios } from '@/lib/protectedApiClient';
// import axios from 'axios';
import { useQuery, useMutation } from '@tanstack/react-query';
import { API_URLs } from '@/lib/apis';
import { protectedAxios as axios } from '@/lib/protectedApiClient';

//comment
// --- Generic Dynamic API Call ---
const callAPI = (endpoint, options = {}) => {
    const { method, params, data, ...rest } = options;
    if (!method) {
        throw new Error('HTTP method must be specified in options.method');
    }
    return axios({ url: endpoint, method, params, data, ...rest });
};

// --- Explicit HTTP Method Hooks ---
export const useGet = (endpoint, params = {}, queryOptions = {}) => {
    return useQuery({
        queryKey: [endpoint, params],
        queryFn: () => callAPI(endpoint, { method: 'get', params }).then(res => res.data),
        // staleTime: 0, // Default to always fresh, components can override
        // gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
        // retry: 1, // Retry once on failure
        // retryDelay: 1000, // Wait 1s before retry
        ...queryOptions,
    });
};

export const usePost = (endpoint, mutationOptions = {}) =>
    useMutation({
        mutationFn: (data) => callAPI(endpoint, { method: 'post', data }).then(res => res.data),
        retry: 0, // Disable automatic retries
        ...mutationOptions,
    });

export const useDelete = (endpoint, mutationOptions = {}) =>
    useMutation({
        mutationFn: (data) => callAPI(endpoint, { method: 'delete', data }).then(res => res.data),
        retry: 0, // Disable automatic retries
        ...mutationOptions,
    });

// GET file statistics with processing_type filter for Tech Modernization
// Filter for both 'convert' and 'migrate' processing types
export const useTMFileStatistics = (queryOptions = {}) => {
    const processing_type = 'tech_modernization';
    return useGet(API_URLs.tm_get_file_statistics, { processing_type }, queryOptions);
};

// POST week data with processing_type filter for Tech Modernization
// Filter for both 'convert' and 'migrate' processing types
export const useTMWeekData = (queryOptions = {}) =>
    useMutation({
        mutationFn: (data) => {
            const processing_type = 'tech_modernization';
            return callAPI(API_URLs.tm_week_data, { method: 'post', data: { ...data, processing_type } }).then(res => res.data);
        },
        retry: 0, // Disable automatic retries
        ...queryOptions,
    });

// POST graph data with processing_type filter for Tech Modernization
// Filter for both 'convert' and 'migrate' processing types
export const useTMGraphData = (queryOptions = {}) =>
    useMutation({
        mutationFn: (data) => {
            const processing_type = 'tech_modernization';
            return callAPI(API_URLs.tm_graph_data, { method: 'post', data: { ...data, processing_type } }).then(res => res.data);
        },
        retry: 0, // Disable automatic retries
        ...queryOptions,
    });

// GET all uploaded files with processing_type filter for Tech Modernization
// Filter for both 'convert' and 'migrate' processing types
export const useTMAllUploadedFiles = (queryOptions = {}) => {
    const processing_type = 'tech_modernization';
    return useGet(API_URLs.tm_get_all_uploaded_files, { processing_type }, queryOptions);
};

// DELETE uploaded file
export const useTMDeleteUploadedFile = (mutationOptions = {}) =>
    useMutation({
        mutationFn: (file_id) => callAPI(`${API_URLs.tm_delete_file}/${file_id}`, { method: 'delete' }).then(res => res.data),
        retry: 0, // Disable automatic retries
        ...mutationOptions,
    });


// --- New Git Repository Hooks ---

// GET source details
export const useTMGetSourceDetails = (queryOptions = {}) =>
    useGet(API_URLs.tm_get_source_details, {}, queryOptions);

// GET repository contents
export const useTMRepoContents = (owner, repo, path = '', queryOptions = {}) => {
    const endpoint = path
        ? `${API_URLs.tm_repo_contents}/${owner}/${repo}/${path}`
        : `${API_URLs.tm_repo_contents}/${owner}/${repo}`;

    return useGet(endpoint, {}, {
        enabled: !!(owner && repo),
        ...queryOptions,
    });
};

// GET prompt content
export const useTMGetPrompt = (docType, queryOptions = {}) =>
    useGet(`${API_URLs.tm_get_prompt}/${docType}`, {}, {
        enabled: !!docType,
        ...queryOptions,
    });

// PUT save/update prompt content
export const useTMSavePrompt = (mutationOptions = {}) =>
    useMutation({
        mutationFn: ({ docType, prompt }) => {
            return axios.put(`${API_URLs.tm_get_prompt}/${docType}`, { prompt }).then(res => res.data);
        },
        retry: 0, // Disable automatic retries
        ...mutationOptions,
    });

// POST upload files
export const useTMUploadFiles = (mutationOptions = {}) =>
    useMutation({
        mutationFn: (formData) => {
            return axios.post(API_URLs.tm_upload, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }).then(res => res.data);
        },
        retry: 0, // Disable automatic retries
        ...mutationOptions,
    });

// POST code migration - AbInitio to StreamSets
export const useTMCodeMigrationStreamSets = (mutationOptions = {}) =>
    useMutation({
        mutationFn: async (formData) => {
            const res = await axios.post(API_URLs.code_migration_streamsets, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return res.data;
        },
        retry: 0,
        ...mutationOptions,
    });

// POST code migration - Informatica to DataStage
export const useTMCodeMigrationDataStage = (mutationOptions = {}) =>
    useMutation({
        mutationFn: async (formData) => {
            const res = await axios.post(API_URLs.code_migration_datastage, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return res.data;
        },
        retry: 0,
        ...mutationOptions,
    });

// DELETE file by ID  
export const useTMDeleteFile = (mutationOptions = {}) =>
    useMutation({
        mutationFn: (fileId) => callAPI(`${API_URLs.tm_delete_file}/${fileId}`, { method: 'delete' }).then(res => res.data),
        retry: 0, // Disable automatic retries
        ...mutationOptions,
    });