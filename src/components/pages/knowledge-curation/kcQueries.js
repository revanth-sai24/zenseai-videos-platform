// import axios from 'axios';
import { useQuery, useMutation } from '@tanstack/react-query';
import { API_URLs } from '@/lib/apis';
import { protectedAxios as axios } from '@/lib/protectedApiClient';

// --- Query Keys for invalidation ---
export const kcQueryKeys = {
    fileStatistics: (processing_type) => [API_URLs.get_file_statistics, { processing_type }],
    allUploadedFiles: (processing_type) => [API_URLs.get_all_uploaded_files, { processing_type }],
    weekData: (processing_type) => [`${API_URLs.week_data}?processing_type=${processing_type}`],
    graphData: (processing_type) => [`${API_URLs.graph_data}?processing_type=${processing_type}`],
};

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
        staleTime: 30000, // 30 seconds stale time to reduce API calls
        gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
        retry: 1, // Retry once on failure
        retryDelay: 2000, // Wait 2s before retry
        refetchInterval: false, // Disable automatic refetching
        refetchIntervalInBackground: false, // Disable background refetching
        refetchOnWindowFocus: false, // Disable refetch on window focus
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

// GET file statistics with processing_type filter for Knowledge Curation
export const useKCFileStatistics = (queryOptions = {}) => {
    const processing_type = 'brd_short,brd_long,tech_doc,test_case,performance_test_case';
    return useQuery({
        queryKey: kcQueryKeys.fileStatistics(processing_type),
        queryFn: () => callAPI(API_URLs.get_file_statistics, { method: 'get', params: { processing_type } }).then(res => res.data),
        staleTime: 60000, // 1 minute stale time
        refetchInterval: false, // No automatic refetching
        refetchOnWindowFocus: false, // No refetch on window focus
        ...queryOptions,
    });
};

// GET all uploaded files with processing_type filter for Knowledge Curation
export const useKCAllUploadedFiles = (queryOptions = {}) => {
    const processing_type = 'brd_short,brd_long,tech_doc,test_case,performance_test_case';
    return useQuery({
        queryKey: kcQueryKeys.allUploadedFiles(processing_type),
        queryFn: () => callAPI(API_URLs.get_all_uploaded_files, { method: 'get', params: { processing_type } }).then(res => res.data),
        staleTime: 60000, // 1 minute stale time
        refetchInterval: false, // No automatic refetching
        refetchOnWindowFocus: false, // No refetch on window focus
        ...queryOptions,
    });
};

// POST week data with processing_type filter for Knowledge Curation
export const useKCWeekData = (queryOptions = {}) =>
    useMutation({
        mutationFn: (data) => callAPI(`${API_URLs.week_data}?processing_type=brd_short,brd_long,tech_doc,test_case,performance_test_case`, { method: 'post', data }).then(res => res.data),
        retry: 0, // Disable automatic retries
        ...queryOptions,
    });

// POST graph data with processing_type filter for Knowledge Curation
export const useKCGraphData = (queryOptions = {}) =>
    useMutation({
        mutationFn: (data) => callAPI(`${API_URLs.graph_data}?processing_type=brd_short,brd_long,tech_doc,test_case,performance_test_case`, { method: 'post', data }).then(res => res.data),
        retry: 0, // Disable automatic retries
        ...queryOptions,
    });

// DELETE uploaded file
export const useKCDeleteUploadedFile = (mutationOptions = {}) =>
    useMutation({
        mutationFn: (file_id) => callAPI(`${API_URLs.baseURL}/api/delete-file/${file_id}`, { method: 'delete' }).then(res => res.data),
        retry: 0, // Disable automatic retries
        ...mutationOptions,
    });

// --- New Git Repository Hooks ---

// GET source details
export const useKCGetSourceDetails = (queryOptions = {}) =>
    useGet(API_URLs.kc_get_source_details, {}, queryOptions);

// GET repository contents
export const useKCRepoContents = (owner, repo, path = '', queryOptions = {}) => {
    const endpoint = path
        ? `${API_URLs.kc_repo_contents}/${owner}/${repo}/${path}`
        : `${API_URLs.kc_repo_contents}/${owner}/${repo}`;

    return useGet(endpoint, {}, {
        enabled: !!(owner && repo),
        ...queryOptions,
    });
};

// GET prompt content (kept for initial fetch on "Show Prompt" button)
export const useKCGetPrompt = (docType, queryOptions = {}) =>
    useGet(`${API_URLs.kc_get_prompt}/${docType}`, {}, {
        enabled: !!docType,
        ...queryOptions,
    });

// NOTE: useKCSavePrompt removed - prompts are now saved in Redux state (frontend-only)
// No backend API call needed for saving edited prompts

// POST upload files
export const useKCUploadFiles = (mutationOptions = {}) =>
    useMutation({
        mutationFn: (formData) => {
            return axios.post(API_URLs.kc_upload, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }).then(res => res.data);
        },
        retry: 0, // Disable automatic retries
        ...mutationOptions,
    });

// DELETE file by ID  
export const useKCDeleteFile = (mutationOptions = {}) =>
    useMutation({
        mutationFn: (fileId) => callAPI(`${API_URLs.kc_delete_file}/${fileId}`, { method: 'delete' }).then(res => res.data),
        retry: 0, // Disable automatic retries
        ...mutationOptions,
    });

// --- DDL-based Document Generation Hooks ---

// GET available DDL files
export const useKCGetAvailableDDLFiles = (queryOptions = {}) =>
    useQuery({
        queryKey: [API_URLs.available_ddl_files],
        queryFn: () => callAPI(API_URLs.available_ddl_files, { method: 'get' }).then(res => {
            // Extract ddl_files array from the response for the DDLFileExplorer component
            const data = res.data;
            return data.ddl_files || [];
        }),
        ...queryOptions,
    });

// POST generate documents from DDL
export const useKCGenerateFromDDL = (mutationOptions = {}) =>
    useMutation({
        mutationFn: (data) => callAPI(API_URLs.generate_from_ddl, { method: 'post', data }).then(res => res.data),
        retry: 0, // Disable automatic retries
        ...mutationOptions,
    });

// --- Procedure-based Hooks ---

// GET available procedure files
export const useKCGetAvailableProcedureFiles = (queryOptions = {}) =>
    useQuery({
        queryKey: [API_URLs.available_procedure_files],
        queryFn: () => callAPI(API_URLs.available_procedure_files, { method: 'get' }).then(res => {
            const data = res.data;
            return data.procedure_files || [];
        }),
        ...queryOptions,
    });

// POST get procedures from database
export const useKCGetProcedures = (mutationOptions = {}) =>
    useMutation({
        mutationFn: (data) => callAPI(API_URLs.get_procedures, { method: 'post', data }).then(res => res.data),
        retry: 0, // Disable automatic retries
        ...mutationOptions,
    });

// --- Function-based Hooks ---

// GET available function files
export const useKCGetAvailableFunctionFiles = (queryOptions = {}) =>
    useQuery({
        queryKey: [API_URLs.available_function_files],
        queryFn: () => callAPI(API_URLs.available_function_files, { method: 'get' }).then(res => {
            const data = res.data;
            return data.function_files || [];
        }),
        ...queryOptions,
    });

// POST get functions from database
export const useKCGetFunctions = (mutationOptions = {}) =>
    useMutation({
        mutationFn: (data) => callAPI(API_URLs.get_functions, { method: 'post', data }).then(res => res.data),
        retry: 0, // Disable automatic retries
        ...mutationOptions,
    });