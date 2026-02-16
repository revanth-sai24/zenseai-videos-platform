import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { setCookie, getCookie, removeCookie } from "@/lib/cookies";
import { API_URLs, LOGIN_URL, LOGOUT_URL, REFRESH_TOKEN_URL, SESSION_STATUS_URL } from "@/lib/apis";

// Helper function to extract name from email
const extractNameFromEmail = (email) => {
  if (!email) return "User";
  const username = email.split('@')[0];
  return username.charAt(0).toUpperCase() + username.slice(1);
};

// Helper function to store JWT tokens
const storeAuthData = (tokens, user, tokenExpiry, loginTime) => {
  if (typeof window === "undefined") return;

  const { access_token, refresh_token, session_id } = tokens;

  // Store in localStorage
  localStorage.setItem("accessToken", access_token);
  localStorage.setItem("refreshToken", refresh_token);
  localStorage.setItem("sessionId", session_id);
  localStorage.setItem("tokenExpiry", tokenExpiry.toString());
  localStorage.setItem("userId", user.user_id.toString());
  localStorage.setItem("userEmail", user.email);
  localStorage.setItem("userName", user.name || extractNameFromEmail(user.email));
  localStorage.setItem("userRole", user.role || "user");
  localStorage.setItem("isLoggedIn", "true");
  localStorage.setItem("loginTime", loginTime);

  // Store in cookies for middleware
  setCookie("accessToken", access_token);
  setCookie("refreshToken", refresh_token);
  setCookie("sessionId", session_id);
  setCookie("tokenExpiry", tokenExpiry.toString());
  setCookie("userId", user.user_id.toString());
  setCookie("userEmail", user.email);
  setCookie("userName", user.name || extractNameFromEmail(user.email));
  setCookie("userRole", user.role || "user");
  setCookie("isLoggedIn", "true");
  setCookie("loginTime", loginTime);

  return { tokenExpiry, loginTime };
};

// Helper function to clear auth data
const clearAuthData = () => {
  if (typeof window === "undefined") return;

  // Clear localStorage
  const keysToRemove = [
    "accessToken", "refreshToken", "sessionId", "tokenExpiry",
    "userId", "userEmail", "userName", "userRole", "isLoggedIn", "loginTime"
  ];

  keysToRemove.forEach(key => {
    localStorage.removeItem(key);
    removeCookie(key);
  });

  localStorage.clear();
};

// Check authentication status
export const checkAuthStatus = createAsyncThunk(
  "auth/checkAuthStatus",
  async (_, { rejectWithValue }) => {
    try {
      if (typeof window === "undefined") return null;

      await new Promise((resolve) => setTimeout(resolve, 100));

      // Check JWT tokens first
      const accessToken = localStorage.getItem("accessToken") || getCookie("accessToken");
      const refreshToken = localStorage.getItem("refreshToken") || getCookie("refreshToken");
      const tokenExpiry = localStorage.getItem("tokenExpiry") || getCookie("tokenExpiry");
      const sessionId = localStorage.getItem("sessionId") || getCookie("sessionId");

      // Check user data
      const userId = localStorage.getItem("userId") || getCookie("userId");
      const userEmail = localStorage.getItem("userEmail") || getCookie("userEmail");
      const userName = localStorage.getItem("userName") || getCookie("userName");
      const userRole = localStorage.getItem("userRole") || getCookie("userRole");
      const isLoggedIn = localStorage.getItem("isLoggedIn") || getCookie("isLoggedIn");
      const loginTime = localStorage.getItem("loginTime") || getCookie("loginTime");

      console.log("Checking auth status:", {
        hasAccessToken: !!accessToken,
        hasRefreshToken: !!refreshToken,
        tokenExpiry,
        sessionId,
        userId,
        userEmail,
        isLoggedIn
      });

      if (accessToken && refreshToken && userId && userEmail && isLoggedIn === "true") {
        const now = Date.now();
        const expiry = parseInt(tokenExpiry);

        // Check if token is still valid
        if (expiry && now < expiry) {
          console.log("Valid JWT session found");

          // Ensure cookies are set if they're missing
          if (!getCookie("accessToken")) setCookie("accessToken", accessToken);
          if (!getCookie("refreshToken")) setCookie("refreshToken", refreshToken);
          if (!getCookie("sessionId")) setCookie("sessionId", sessionId);
          if (!getCookie("tokenExpiry")) setCookie("tokenExpiry", tokenExpiry);
          if (!getCookie("userId")) setCookie("userId", userId);
          if (!getCookie("userEmail")) setCookie("userEmail", userEmail);
          if (!getCookie("userName")) setCookie("userName", userName || extractNameFromEmail(userEmail));
          if (!getCookie("userRole")) setCookie("userRole", userRole || "user");
          if (!getCookie("isLoggedIn")) setCookie("isLoggedIn", "true");
          if (!getCookie("loginTime")) setCookie("loginTime", loginTime);

          return {
            user: {
              id: parseInt(userId),
              email: userEmail,
              name: userName || extractNameFromEmail(userEmail),
              role: userRole || "user",
            },
            accessToken,
            refreshToken,
            sessionId,
            tokenExpiry: expiry,
            loginTime,
          };
        } else if (refreshToken) {
          // Token expired but we have refresh token, try to refresh
          console.log("Access token expired, attempting refresh");
          // Return null here, refresh will be handled by refreshToken thunk
          return null;
        } else {
          console.log("Token expired and no refresh token, clearing storage");
          clearAuthData();
          throw new Error("Session expired");
        }
      }

      console.log("No valid JWT session found");
      return null;
    } catch (error) {
      console.error("Auth check error:", error);
      clearAuthData();
      return rejectWithValue(error.message);
    }
  }
);

// Login user with JWT
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await fetch(LOGIN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: credentials.email.toLowerCase().trim(),
          password: credentials.password,
        }),
      });

      const data = await response.json();

      if (data.success) {
        const { user, access_token, refresh_token, session, expires_in } = data;

        // Extract name from email if not provided by API
        const userName = user.user_name || extractNameFromEmail(user.email);
        const userRole = user.role || "user";

        const userObj = {
          id: user.user_id,
          user_id: user.user_id,
          email: user.email,
          name: userName,
          role: userRole,
          last_login: user.last_login
        };

        // Calculate token expiry from expires_in (in seconds)
        const tokenExpiry = Date.now() + (expires_in * 1000);
        const loginTime = new Date().toISOString();

        // Store tokens and user data
        const tokens = { access_token, refresh_token, session_id: session.session_id };
        storeAuthData(tokens, userObj, tokenExpiry, loginTime);

        console.log("JWT Login successful, stored tokens and user data");

        return {
          user: userObj,
          accessToken: access_token,
          refreshToken: refresh_token,
          sessionId: session.session_id,
          sessionData: session,
          tokenExpiry,
          loginTime,
        };
      } else {
        throw new Error(data.message || "Login failed");
      }
    } catch (error) {
      console.error("Login error:", error);
      return rejectWithValue(error.message);
    }
  }
);

// Refresh JWT token
export const refreshToken = createAsyncThunk(
  "auth/refreshToken",
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const refreshTokenValue = auth.refreshToken || getCookie("refreshToken");

      if (!refreshTokenValue) {
        throw new Error("No refresh token available");
      }

      const response = await fetch(REFRESH_TOKEN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${refreshTokenValue}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        const { access_token, refresh_token, expires_in } = data;
        const tokenExpiry = Date.now() + (expires_in * 1000); // expires_in is in seconds

        console.log("Token refresh response data:", { access_token: access_token ? access_token.substring(0, 20) + '...' : 'undefined', refresh_token: refresh_token ? refresh_token.substring(0, 20) + '...' : 'undefined', expires_in });

        // Use existing refresh token if new one is not provided (common JWT behavior)
        const currentRefreshToken = refresh_token || auth.refreshToken || getCookie("refreshToken");
        console.log("Using refresh token:", currentRefreshToken ? currentRefreshToken.substring(0, 20) + '...' : 'none found');        // Update stored tokens
        localStorage.setItem("accessToken", access_token);
        localStorage.setItem("refreshToken", currentRefreshToken);
        localStorage.setItem("tokenExpiry", tokenExpiry.toString());

        setCookie("accessToken", access_token);
        setCookie("refreshToken", currentRefreshToken);
        setCookie("tokenExpiry", tokenExpiry.toString());

        console.log("Token refreshed successfully", { newAccessToken: access_token ? 'present' : 'missing', refreshToken: currentRefreshToken ? 'present' : 'missing' });

        return {
          accessToken: access_token,
          refreshToken: currentRefreshToken,
          tokenExpiry,
        };
      } else {
        throw new Error(data.message || "Token refresh failed");
      }
    } catch (error) {
      console.error("Token refresh error:", error);
      clearAuthData();
      return rejectWithValue(error.message);
    }
  }
);

// Logout user with JWT
export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const accessToken = auth.accessToken || getCookie("accessToken");
      const sessionId = auth.sessionId || getCookie("sessionId");

      if (accessToken && sessionId) {
        // Call logout API to invalidate session on server
        try {
          const response = await fetch(LOGOUT_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ session_id: sessionId }),
          });

          const data = await response.json();
          console.log("Server logout response:", data);
        } catch (error) {
          console.warn("Server logout failed, proceeding with local logout:", error);
        }
      }

      // Clear all auth data regardless of server response
      clearAuthData();
      console.log("JWT Logout successful, cleared all auth data");

      return true;
    } catch (error) {
      console.error("Logout error:", error);
      // Still clear local data even if server call failed
      clearAuthData();
      return rejectWithValue(error.message);
    }
  }
);

// Check session status
export const checkSessionStatus = createAsyncThunk(
  "auth/checkSessionStatus",
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const accessToken = auth.accessToken || getCookie("accessToken");
      const sessionId = auth.sessionId || getCookie("sessionId");

      if (!accessToken || !sessionId) {
        throw new Error("No active session");
      }

      const response = await fetch(SESSION_STATUS_URL, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`,
        },
      });

      const data = await response.json();

      if (data.success && data.session) {
        return {
          sessionValid: true,
          sessionData: data.session,
        };
      } else {
        throw new Error("Invalid session");
      }
    } catch (error) {
      console.error("Session status check error:", error);
      return rejectWithValue(error.message);
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    accessToken: null,
    refreshToken: null,
    sessionId: null,
    sessionData: null,
    tokenExpiry: null,
    isLoading: false,
    isAuthenticated: false,
    error: null,
    isInitialized: false,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    updateUserProfile: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    updateTokenExpiry: (state, action) => {
      state.tokenExpiry = action.payload;
      if (typeof window !== "undefined") {
        localStorage.setItem("tokenExpiry", action.payload.toString());
        setCookie("tokenExpiry", action.payload.toString());
      }
    },
    setInitialized: (state, action) => {
      state.isInitialized = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Check Auth Status
      .addCase(checkAuthStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(checkAuthStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isInitialized = true;
        if (action.payload) {
          state.user = action.payload.user;
          state.accessToken = action.payload.accessToken;
          state.refreshToken = action.payload.refreshToken;
          state.sessionId = action.payload.sessionId;
          state.tokenExpiry = action.payload.tokenExpiry;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.accessToken = null;
          state.refreshToken = null;
          state.sessionId = null;
          state.tokenExpiry = null;
          state.isAuthenticated = false;
        }
        state.error = null;
      })
      .addCase(checkAuthStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.isInitialized = true;
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.sessionId = null;
        state.tokenExpiry = null;
        state.isAuthenticated = false;
        state.error = action.payload;
      })
      // Login User
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.sessionId = action.payload.sessionId;
        state.sessionData = action.payload.sessionData;
        state.tokenExpiry = action.payload.tokenExpiry;
        state.isAuthenticated = true;
        state.error = null;
        state.isInitialized = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
        state.isInitialized = true;
      })
      // Refresh Token
      .addCase(refreshToken.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.isLoading = false;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.tokenExpiry = action.payload.tokenExpiry;
        state.error = null;
      })
      .addCase(refreshToken.rejected, (state, action) => {
        state.isLoading = false;
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.sessionId = null;
        state.tokenExpiry = null;
        state.isAuthenticated = false;
        state.error = action.payload;
      })
      // Logout User
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.sessionId = null;
        state.tokenExpiry = null;
        state.isAuthenticated = false;
        state.error = null;
        state.isInitialized = true;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.isLoading = false;
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.sessionId = null;
        state.tokenExpiry = null;
        state.isAuthenticated = false;
        state.error = null;
        state.isInitialized = true;
      })
      // Check Session Status
      .addCase(checkSessionStatus.fulfilled, (state, action) => {
        if (!action.payload.sessionValid) {
          state.user = null;
          state.accessToken = null;
          state.refreshToken = null;
          state.sessionId = null;
          state.tokenExpiry = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(checkSessionStatus.rejected, (state) => {
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.sessionId = null;
        state.tokenExpiry = null;
        state.isAuthenticated = false;
      });
  },
});

export const { clearError, updateUserProfile, updateTokenExpiry, setInitialized } = authSlice.actions;
export default authSlice.reducer;