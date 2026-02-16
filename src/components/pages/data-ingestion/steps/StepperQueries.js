import { useQuery, useMutation } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import axios from 'axios';
import { API_URLs } from '@/lib/apis';
import {
    setLoading,
    setError
} from '@/store/slices/data_ingestion/stepperSlice';
import protectedApiClient from '@/lib/protectedApiClient';

// Global GET hook for stepper queries
export function useStepperGetQuery(endpoint, params = {}, options = {}) {
    return useQuery({
        queryKey: [endpoint, params],
        queryFn: async () => {
            // const response = await axios.get(endpoint, { params });
            const response = await protectedApiClient.dataIngestion.ingestionGetMethod(endpoint, params);
            return response.data;
        },
        refetchOnWindowFocus: false,
        refetchOnMount: false,
        retry: false, // NO RETRIES - API called only once
        ...options
    });
}

// Global POST hook for stepper queries
export function useStepperPostMutation(endpoint, options = {}) {
    const dispatch = useDispatch();

    return useMutation({
        mutationFn: async (payload) => {
            dispatch(setLoading(true));
            // const response = await axios.post(endpoint, payload);
            const response = await protectedApiClient.dataIngestion.ingestionPostMethod(endpoint, payload);
            return response.data;
        },
        onSuccess: (data) => {
            dispatch(setLoading(false));
            dispatch(setError(null));
        },
        onError: (error) => {
            dispatch(setLoading(false));
            const errorMessage = error?.response?.data?.message || error?.message || 'An error occurred';
            dispatch(setError(errorMessage));
        },
        onSettled: () => {
            // Always clear loading state
            dispatch(setLoading(false));
        },
        retry: false, // NO RETRIES - API called only once
        ...options
    });
}

/**
 * Hook to fetch available resources (source and target connections)
 * Endpoint: GET /resources?user_id={user_id}
 */
export function useStepperResources(userId, options = {}) {
    return useStepperGetQuery(
        API_URLs.stepper_resources,
        { user_id: userId },
        {
            enabled: !!userId,
            ...options
        }
    );
}

/**
 * Hook to establish source and target connections
 * Endpoint: POST /establish_connections
 */
export function useEstablishConnections(options = {}) {
    return useStepperPostMutation(
        API_URLs.stepper_establish_connections,
        options
    );
}

/**
 * Hook to configure MDD Framework
 * Endpoint: POST /configure_mdd
 */
export function useConfigureMdd(options = {}) {
    return useStepperPostMutation(
        API_URLs.stepper_configure_mdd,
        options
    );
}

/**
 * Hook to download generated code/pipeline
 * Endpoint: POST /download_code
 */
export function useDownloadCode(options = {}) {
    return useStepperPostMutation(
        API_URLs.stepper_download_code,
        options
    );
}


