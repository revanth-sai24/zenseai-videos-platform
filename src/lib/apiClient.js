import { getCookie } from '@/lib/cookies';
import { REFRESH_TOKEN_URL } from '@/lib/apis';

// State for managing token refresh
let isRefreshing = false;
let refreshPromise = null;

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = getCookie('accessToken') || localStorage.getItem('accessToken');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// Helper function to clear auth data
const handleAuthFailure = () => {
  // Clear all auth data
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
  window.location.href = '/';
};

// Token refresh function
const refreshToken = async () => {
  // Prevent multiple simultaneous refresh attempts
  if (isRefreshing) {
    return refreshPromise;
  }

  isRefreshing = true;

  try {
    const refreshTokenValue = getCookie('refreshToken') || localStorage.getItem('refreshToken');

    if (!refreshTokenValue) {
      throw new Error('No refresh token available');
    }

    refreshPromise = fetch(REFRESH_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${refreshTokenValue}`,
      },
    }).then(async (response) => {
      if (response.ok) {
        const data = await response.json();

        if (data.success && data.access_token) {
          // Update stored tokens
          localStorage.setItem('accessToken', data.access_token);
          localStorage.setItem('refreshToken', data.refresh_token);

          const tokenExpiry = Date.now() + (data.expires_in * 1000);
          localStorage.setItem('tokenExpiry', tokenExpiry.toString());

          // Update cookies
          document.cookie = `accessToken=${data.access_token}; path=/; secure; samesite=strict`;
          document.cookie = `refreshToken=${data.refresh_token}; path=/; secure; samesite=strict`;
          document.cookie = `tokenExpiry=${tokenExpiry}; path=/; secure; samesite=strict`;

          console.log('Token refreshed successfully');
          return data.access_token;
        } else {
          throw new Error('Token refresh failed');
        }
      } else {
        throw new Error(`Token refresh failed: ${response.status}`);
      }
    });

    const newToken = await refreshPromise;
    return newToken;

  } catch (error) {
    console.error('Token refresh error:', error);
    handleAuthFailure();
    return null;
  } finally {
    isRefreshing = false;
    refreshPromise = null;
  }
};

// Main API request function
const apiRequest = async (url, options = {}) => {
  // Add auth headers
  const authHeaders = getAuthHeaders();

  // Add default headers
  options.headers = {
    'Content-Type': 'application/json',
    ...authHeaders,
    ...options.headers,
  };

  let response = await fetch(url, options);

  // ❌ COMPLETELY DISABLED AUTOMATIC REFRESH - USER MUST MANUALLY REFRESH
  if (response.status === 401) {
    console.log('🚨 401 ERROR IN apiClient - NO AUTO REFRESH: Token expired, user must manually refresh via modal');
    // DO NOT automatically refresh - let the 401 error propagate
    // The manual token expiration modal will handle this
    console.warn('Manual token refresh required - automatic refresh is disabled');
  }

  return response;
};

// HTTP method functions
const get = async (url, options = {}) => {
  return apiRequest(url, { ...options, method: 'GET' });
};

const post = async (url, data, options = {}) => {
  return apiRequest(url, {
    ...options,
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  });
};

const put = async (url, data, options = {}) => {
  return apiRequest(url, {
    ...options,
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
  });
};

const del = async (url, options = {}) => {
  return apiRequest(url, { ...options, method: 'DELETE' });
};

// Default export object
const apiClient = {
  request: apiRequest,
  get,
  post,
  put,
  delete: del,
  getAuthHeaders,
  refreshToken,
};

export default apiClient;

// Named exports for convenience
export { apiRequest, get, post, put, del as delete, getAuthHeaders, refreshToken };