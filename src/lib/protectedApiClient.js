import axios from 'axios';
import { getCookie } from '@/lib/cookies';
import { API_URLs, REFRESH_TOKEN_URL } from '@/lib/apis';
import { connectAndPullData } from '@/store/slices/data_profiling/dataProfilingSlice';

// Helper function to get current access token from storage
const getCurrentToken = () => {
  const token = getCookie('accessToken') || localStorage.getItem('accessToken');
  if (token) {
    console.log('🔑 Retrieved current token from storage:', token.substring(0, 20) + '...');
  } else {
    console.log('⚠️ No access token found in storage');
  }
  return token;
};

// Helper function to check if token is expired (without auto-refresh)
const isTokenExpired = () => {
  const tokenExpiry = getCookie('tokenExpiry') || localStorage.getItem('tokenExpiry');
  const currentTime = Date.now();

  return !tokenExpiry || currentTime >= parseInt(tokenExpiry);
};

// Token refresh function
const refreshAccessToken = async () => {
  try {
    const refreshToken = getCookie('refreshToken') || localStorage.getItem('refreshToken');

    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await axios.post(REFRESH_TOKEN_URL, {}, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${refreshToken}`,
      },
    });

    if (response.data.success && response.data.access_token) {
      // Update stored tokens
      const newAccessToken = response.data.access_token;
      const newRefreshToken = response.data.refresh_token;
      const tokenExpiry = Date.now() + (response.data.expires_in * 1000);

      // Update localStorage
      localStorage.setItem('accessToken', newAccessToken);
      localStorage.setItem('refreshToken', newRefreshToken);
      localStorage.setItem('tokenExpiry', tokenExpiry.toString());

      // Update cookies
      document.cookie = `accessToken=${newAccessToken}; path=/; secure; samesite=strict`;
      document.cookie = `refreshToken=${newRefreshToken}; path=/; secure; samesite=strict`;
      document.cookie = `tokenExpiry=${tokenExpiry}; path=/; secure; samesite=strict`;

      return { success: true, access_token: newAccessToken };
    } else {
      throw new Error('Token refresh failed');
    }
  } catch (error) {
    console.error('Token refresh error:', error);
    // Clear auth data and redirect to login
    handleAuthFailure();
    return { success: false };
  }
};

// Handle authentication failure
const handleAuthFailure = () => {
  const keysToRemove = [
    'accessToken', 'refreshToken', 'sessionId', 'tokenExpiry',
    'userId', 'userEmail', 'userName', 'userRole', 'isLoggedIn', 'loginTime'
  ];

  keysToRemove.forEach(key => {
    localStorage.removeItem(key);
    document.cookie = `${key}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;`;
  });

  localStorage.clear();

  // Redirect to login
  if (typeof window !== 'undefined') {
    window.location.href = '/';
  }
};

// Track token refresh state to avoid race conditions
let isRefreshingToken = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });

  failedQueue = [];
};

// Create axios instance for protected routes
const protectedApi = axios.create({
  // timeout: 30000, // 30 seconds timeout

});

// Request interceptor to add auth headers (always get fresh token)
protectedApi.interceptors.request.use(
  async (config) => {
    try {
      // Always get fresh token from storage to handle recent refreshes
      const freshToken = getCookie('accessToken') || localStorage.getItem('accessToken');

      if (!freshToken) {
        console.log('⚠️ No access token found for request to:', config.url);
        return config; // Let the request proceed, it will get 401 if auth is required
      }

      // Always use the fresh token
      config.headers = {
        ...config.headers,
        'Authorization': `Bearer ${freshToken}`,
        'Content-Type': 'application/json',
      };

      console.log('🔑 Adding fresh token to request:', config.url, 'Token:', freshToken.substring(0, 20) + '...');
      return config;
    } catch (error) {
      console.error('Error adding auth headers:', error);
      return Promise.reject(error);
    }
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
protectedApi.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      console.log('🚨 401 ERROR: Token may be expired or invalid');
      console.log('Request URL:', originalRequest.url);
      console.log('Request method:', originalRequest.method);

      // If we're already refreshing a token, queue this request
      if (isRefreshingToken) {
        console.log('⏳ Token refresh in progress, queueing request...');
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return protectedApi(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }

      // Mark request as retry to prevent infinite loops
      originalRequest._retry = true;

      // Try to get fresh token from storage (in case it was just refreshed)
      const currentToken = getCookie('accessToken') || localStorage.getItem('accessToken');
      const tokenInHeader = originalRequest.headers.Authorization?.replace('Bearer ', '');

      // If the token in storage is different from the one used in the failed request,
      // retry with the new token
      if (currentToken && currentToken !== tokenInHeader) {
        console.log('🔄 Retrying request with updated token from storage');
        originalRequest.headers.Authorization = `Bearer ${currentToken}`;
        processQueue(null, currentToken); // Process any queued requests
        return protectedApi(originalRequest);
      }

      // If tokens are the same, the token is actually expired
      // Let the error propagate so the user sees the modal
      console.log('💡 Token is expired - user will see manual refresh modal');
      processQueue(error, null); // Reject any queued requests
    }

    return Promise.reject(error);
  }
);

// Create axios instance for public routes
const publicApi = axios.create({
  // timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper function to handle axios errors consistently
const handleAxiosError = (error) => {
  if (error.response) {
    // Server responded with error status
    return {
      status: error.response.status,
      response: { data: error.response.data }
    };
  } else if (error.request) {
    // Request was made but no response received
    return {
      status: 0,
      response: { data: { message: 'Network error. Please check your connection.' } }
    };
  } else {
    // Something else happened
    return {
      status: 0,
      response: { data: { message: error.message } }
    };
  }
};

// API Methods

// GET request (public)
export const getMethod = async (url, options = {}) => {
  try {
    const response = await publicApi.get(url, options);
    return {
      status: response.status,
      data: response.data
    };
  } catch (error) {
    throw handleAxiosError(error);
  }
};

// POST request (public) - for login and other public endpoints
export const postMethod = async (url, data, options = {}) => {
  try {
    const response = await publicApi.post(url, data, options);

    return {
      status: response.status,
      data: response.data
    };
  } catch (error) {
    throw handleAxiosError(error);
  }
};

// Protected GET request
export const protectedGetMethod = async (url, options = {}) => {
  try {
    const response = await protectedApi.get(url, options);

    return {
      status: response.status,
      data: response.data
    };
  } catch (error) {
    throw handleAxiosError(error);
  }
};

// Protected POST request
export const protectedPostMethod = async (url, data, options = {}) => {
  try {
    const response = await protectedApi.post(url, data, options);

    return {
      status: response.status,
      data: response.data
    };
  } catch (error) {
    throw handleAxiosError(error);
  }
};

// Protected PUT request
export const protectedPutMethod = async (url, data, options = {}) => {
  try {
    const response = await protectedApi.put(url, data, options);

    return {
      status: response.status,
      data: response.data
    };
  } catch (error) {
    throw handleAxiosError(error);
  }
};

// Protected DELETE request
export const protectedDeleteMethod = async (url, options = {}) => {
  try {
    const response = await protectedApi.delete(url, options);

    return {
      status: response.status,
      data: response.data
    };
  } catch (error) {
    throw handleAxiosError(error);
  }
};

// Protected PATCH request
export const protectedPatchMethod = async (url, data, options = {}) => {
  try {
    const response = await protectedApi.patch(url, data, options);

    return {
      status: response.status,
      data: response.data
    };
  } catch (error) {
    throw handleAxiosError(error);
  }
};

// Convenience methods for direct axios instance access
export const protectedAxios = protectedApi;
export const publicAxios = publicApi;
// export const protectedFetch = protectedApi;
// Legacy compatibility - keeping for backward compatibility
export const updateMethod = async (id, data) => {
  try {
    const response = await protectedApi.put(`/data/${id}`, data);
    return {
      status: response.status,
      data: response.data
    };
  } catch (error) {
    throw handleAxiosError(error);
  }
};

export const deleteMethod = async (id) => {
  try {
    const response = await protectedApi.delete(`/data/${id}`);
    return {
      status: response.status,
      data: response.data
    };
  } catch (error) {
    throw handleAxiosError(error);
  }
};

// Connection Manager specific methods
export const connectionManagerApi = {
  // Get all connections
  getConnections: async () => {
    return await protectedGetMethod(`${API_URLs.get_connections}`);
  },

  // Create new connection
  createConnection: async (connectionData) => {
    return await protectedPostMethod(API_URLs.create_connection, connectionData);
  },

  // Update existing connection
  updateConnection: async (endpoint, connectionData) => {
    return await protectedPutMethod(endpoint, connectionData);
  },

  // Delete connection
  deleteConnection: async (endpoint) => {
    return await protectedDeleteMethod(endpoint);
  },

  // Test connection
  testConnection: async (endpoint, connectionData) => {
    return await protectedPostMethod(endpoint, connectionData);
  },

  // Test Azure Data Lake connection
  testAzureDataLake: async (connectionData) => {
    return await protectedPostMethod(API_URLs.test_azure_datalake, connectionData);
  }
};

// data ingestion API methods
export const dataIngestionApi = {
  // Fetch ingestion status
  ingestionGetMethod: async (url,params) => {
    return await protectedApi.get(url, { params });
  },
  // Post ingestion data
  ingestionPostMethod: async (url, data) => {
    return await protectedApi.post(url, data);
  }
};

// pipeline validation API methods
export const pipelineValidationApi = {

  // get validations
  getValidConnections : async (url, params) => {
    return await protectedGetMethod(url);
  },

  // get matched tables
  getMatchedTables : async (url, data) => {
    return await protectedApi.post(url, data);
  },

  // validate row counts
  validateRowCounts : async (url, data) => {
    return await protectedApi.post(url, data);
  },

  // validate columns
  validateColumns : async (url, data) => {
    return await protectedApi.post(url, data);
  },

  // validate columns by datatype
  validateColumnsByDataType : async (url, data) => {
    return await protectedApi.post(url, data);
  },

  getSampleData:async(url,payload)=>{
    return await protectedApi.post(url,payload);
  },

  validateDataContent : async (url,payload)=>{
    return await protectedApi.post(url,payload);
  }
}

// data profiling API methods
export const dataProfilingApi = {
  // get profiling report
  getConnections : async (url) => {
    return await protectedApi.get(url);
  },
  getTables : async (url, data) => {
    return await protectedApi.post(url, data);
  },
  getConnectPullData : async (url, data) => {
    return await protectedApi.post(url, data);
  },
  technicalColumnProfiling : async (url, data) => {
    return await protectedApi.post(url, data);
  },
  technicalSummary : async (url, data) => {
    return await protectedApi.post(url, data);
  },
  technicalTopValues: async (url, data) => {
    return await protectedApi.post(url, data);
  },
  technicalSurvivorship: async (url, data) => {
    return await protectedApi.post(url, data);
  },
  technicalDuplicates: async (url, data) => {
    return await protectedApi.post(url, data);
  },
  businessComprehensiveProfiling: async (url, data) => {
    return await protectedApi.post(url, data);
  },
  businessProfile: async (url, data) => {
    return await protectedApi.post(url, data);
  },
  connectAndPullData: async (url, data) => {
    return await protectedApi.post(url, data);
  }
};

// synthetic data generator
export const syntheticDataGeneratorApi = {

  getDataforgeConnections : async (url) => {
    return await protectedApi.get(url);
  },

  getDataforgeConnectionTables : async (url) => {
    return await protectedApi.get(url);
  },

  getDataforgeTableMetadata : async (url,payload) => {
    return await protectedApi.post(url, payload);
  },
  dataforgeVisualizeRelationship: async (url,payload) => {
    return await protectedApi.post(url, payload);
  },
  dataforgeGenerateData: async (url,payload,options) => {
    return await protectedApi.post(url, payload, options);
  },

  dataforgeGetTableRow: async (url) => {
    return await protectedApi.get(url);
  },

  dataforgeRegenerateConfig : async (url, payload) => {
    return await protectedApi.post(url, payload);
  },

  syntheticUpload : async (url, payload, options) => {
    return await protectedApi.post(url, payload, options);
  }
};


// data recon api
export const dataReconciliationApi = {
  // get all reconciliation jobs
  getStats : async (url) => {
    return await protectedApi.get(url);
  },
  dcForceJobProcessing : async (url,payload) => {
    return await protectedApi.post(url, payload);
  }
}

// Export default protected API client
const protectedApiClient = {
  get: protectedGetMethod,
  post: protectedPostMethod,
  put: protectedPutMethod,
  delete: protectedDeleteMethod,
  patch: protectedPatchMethod,

  // Public methods
  public: {
    get: getMethod,
    post: postMethod,
  },

  // Connection Manager API
  connectionManager: connectionManagerApi,
  // Data Ingestion API
  dataIngestion: dataIngestionApi,
  // Pipeline Validation API
  pipelineValidation: pipelineValidationApi,
  // Data Profiling API
  dataProfiling: dataProfilingApi,
  // Synthetic Data Generator API
  syntheticDataGenerator: syntheticDataGeneratorApi,
  // Data Reconciliation API
  dataReconciliation: dataReconciliationApi,

  // Direct axios instances
  protectedAxios,
  publicAxios,
};

// Notify callback when token has been manually refreshed
export const notifyTokenRefreshed = () => {
  const newToken = getCookie('accessToken') || localStorage.getItem('accessToken');
  if (newToken) {
    console.log('🔄 Token manually refreshed, processing queued requests with new token:', newToken.substring(0, 20) + '...');
    isRefreshingToken = false;
    processQueue(null, newToken);
  } else {
    console.log('⚠️ notifyTokenRefreshed called but no token found in storage');
  }
};

export default protectedApiClient;