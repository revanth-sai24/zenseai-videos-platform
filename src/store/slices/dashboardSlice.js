import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Async thunks
export const fetchDashboardStats = createAsyncThunk(
    'dashboard/fetchDashboardStats',
    async (_, { rejectWithValue }) => {
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));

            return {
                totalConnections: 15,
                activeConnections: 12,
                failedConnections: 2,
                idleConnections: 1,
                totalFeatures: 13,
                activeFeatures: 8,
                recentActivity: [
                    {
                        id: 1,
                        action: "Connection created",
                        resource: "PostgreSQL Production",
                        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                        user: "Admin User"
                    },
                    {
                        id: 2,
                        action: "Data sync completed",
                        resource: "MongoDB Analytics",
                        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
                        user: "System"
                    },
                    {
                        id: 3,
                        action: "Connection failed",
                        resource: "Redis Cache",
                        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
                        user: "System"
                    }
                ],
                systemHealth: {
                    status: "healthy",
                    uptime: "99.8%",
                    lastCheck: new Date().toISOString()
                }
            };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const fetchRecentActivity = createAsyncThunk(
    'dashboard/fetchRecentActivity',
    async (_, { rejectWithValue }) => {
        try {
            await new Promise(resolve => setTimeout(resolve, 500));

            return [
                {
                    id: Date.now(),
                    action: "New data ingestion",
                    resource: "MySQL Staging",
                    timestamp: new Date().toISOString(),
                    user: "Data Engineer"
                }
            ];
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const dashboardSlice = createSlice({
    name: 'dashboard',
    initialState: {
        stats: {
            totalConnections: 0,
            activeConnections: 0,
            failedConnections: 0,
            idleConnections: 0,
            totalFeatures: 0,
            activeFeatures: 0,
        },
        recentActivity: [],
        systemHealth: {
            status: "unknown",
            uptime: "0%",
            lastCheck: null
        },
        isLoading: false,
        error: null,
        lastUpdated: null,
    },
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        updateStats: (state, action) => {
            state.stats = { ...state.stats, ...action.payload };
        },
        addActivity: (state, action) => {
            state.recentActivity.unshift(action.payload);
            // Keep only last 10 activities
            if (state.recentActivity.length > 10) {
                state.recentActivity = state.recentActivity.slice(0, 10);
            }
        },
        updateSystemHealth: (state, action) => {
            state.systemHealth = { ...state.systemHealth, ...action.payload };
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch dashboard stats
            .addCase(fetchDashboardStats.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchDashboardStats.fulfilled, (state, action) => {
                state.isLoading = false;
                state.stats = action.payload;
                state.recentActivity = action.payload.recentActivity;
                state.systemHealth = action.payload.systemHealth;
                state.lastUpdated = new Date().toISOString();
            })
            .addCase(fetchDashboardStats.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Fetch recent activity
            .addCase(fetchRecentActivity.fulfilled, (state, action) => {
                action.payload.forEach(activity => {
                    state.recentActivity.unshift(activity);
                });
                if (state.recentActivity.length > 10) {
                    state.recentActivity = state.recentActivity.slice(0, 10);
                }
            });
    },
});

export const {
    clearError,
    updateStats,
    addActivity,
    updateSystemHealth
} = dashboardSlice.actions;

export default dashboardSlice.reducer;
