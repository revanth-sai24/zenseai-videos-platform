import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Mock data
const mockConnections = [
    {
        id: 1,
        name: "PostgreSQL Production",
        type: "PostgreSQL",
        host: "prod-db.company.com",
        port: "5432",
        database: "production",
        status: "Connected",
        lastSync: "2 hours ago",
        createdAt: "2024-01-15",
        username: "admin",
    },
    // ...existing mock data...
];

// Async thunks
export const fetchConnections = createAsyncThunk(
    'connections/fetchConnections',
    async (_, { rejectWithValue }) => {
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            return mockConnections;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const createConnection = createAsyncThunk(
    'connections/createConnection',
    async (connectionData, { rejectWithValue }) => {
        try {
            await new Promise(resolve => setTimeout(resolve, 1500));

            const newConnection = {
                id: Date.now(),
                ...connectionData,
                status: "Connected",
                createdAt: new Date().toISOString().split('T')[0],
                lastSync: "Just now",
            };

            return newConnection;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const updateConnection = createAsyncThunk(
    'connections/updateConnection',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            return { id, data };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const deleteConnection = createAsyncThunk(
    'connections/deleteConnection',
    async (id, { rejectWithValue }) => {
        try {
            await new Promise(resolve => setTimeout(resolve, 500));
            return id;
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const testConnection = createAsyncThunk(
    'connections/testConnection',
    async (connectionData, { rejectWithValue }) => {
        try {
            await new Promise(resolve => setTimeout(resolve, 2000));
            // Simulate 90% success rate
            if (Math.random() > 0.1) {
                return { success: true, message: "Connection successful" };
            } else {
                throw new Error("Connection failed - check your credentials");
            }
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const connectionsSlice = createSlice({
    name: 'connections',
    initialState: {
        items: [],
        isLoading: false,
        error: null,
        searchTerm: '',
        selectedConnection: null,
        testResult: null,
        isTestingConnection: false,
        stats: {
            total: 0,
            connected: 0,
            failed: 0,
            idle: 0,
        },
    },
    reducers: {
        setSearchTerm: (state, action) => {
            state.searchTerm = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        },
        setSelectedConnection: (state, action) => {
            state.selectedConnection = action.payload;
        },
        clearTestResult: (state) => {
            state.testResult = null;
        },
        updateConnectionStatus: (state, action) => {
            const { id, status } = action.payload;
            const connection = state.items.find(item => item.id === id);
            if (connection) {
                connection.status = status;
                connection.lastSync = status === "Connected" ? "Just now" : "Failed";
            }
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch connections
            .addCase(fetchConnections.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchConnections.fulfilled, (state, action) => {
                state.isLoading = false;
                state.items = action.payload;
                // Calculate stats
                state.stats.total = action.payload.length;
                state.stats.connected = action.payload.filter(c => c.status === "Connected").length;
                state.stats.failed = action.payload.filter(c => c.status === "Failed").length;
                state.stats.idle = action.payload.filter(c => c.status === "Idle").length;
            })
            .addCase(fetchConnections.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Create connection
            .addCase(createConnection.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(createConnection.fulfilled, (state, action) => {
                state.isLoading = false;
                state.items.push(action.payload);
                state.stats.total += 1;
                state.stats.connected += 1;
            })
            .addCase(createConnection.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Update connection
            .addCase(updateConnection.fulfilled, (state, action) => {
                const { id, data } = action.payload;
                const index = state.items.findIndex(item => item.id === id);
                if (index !== -1) {
                    state.items[index] = { ...state.items[index], ...data };
                }
            })
            // Delete connection
            .addCase(deleteConnection.fulfilled, (state, action) => {
                const deletedConnection = state.items.find(item => item.id === action.payload);
                state.items = state.items.filter(item => item.id !== action.payload);
                state.stats.total -= 1;
                if (deletedConnection) {
                    if (deletedConnection.status === "Connected") state.stats.connected -= 1;
                    else if (deletedConnection.status === "Failed") state.stats.failed -= 1;
                    else if (deletedConnection.status === "Idle") state.stats.idle -= 1;
                }
            })
            // Test connection
            .addCase(testConnection.pending, (state) => {
                state.isTestingConnection = true;
                state.testResult = null;
            })
            .addCase(testConnection.fulfilled, (state, action) => {
                state.isTestingConnection = false;
                state.testResult = action.payload;
            })
            .addCase(testConnection.rejected, (state, action) => {
                state.isTestingConnection = false;
                state.testResult = { success: false, message: action.payload };
            });
    },
});

export const {
    setSearchTerm,
    clearError,
    setSelectedConnection,
    clearTestResult,
    updateConnectionStatus
} = connectionsSlice.actions;

export default connectionsSlice.reducer;
