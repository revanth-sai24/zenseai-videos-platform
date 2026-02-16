import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Async thunks
export const fetchFeatureUsage = createAsyncThunk(
    'features/fetchFeatureUsage',
    async (_, { rejectWithValue }) => {
        try {
            await new Promise(resolve => setTimeout(resolve, 800));

            return {
                "connection-manager": {
                    usage: 95,
                    lastUsed: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
                    status: "active"
                },
                "data-profiling": {
                    usage: 78,
                    lastUsed: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
                    status: "active"
                },
                "data-quality": {
                    usage: 65,
                    lastUsed: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
                    status: "active"
                },
                "data-validation": {
                    usage: 45,
                    lastUsed: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
                    status: "inactive"
                },
            };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const toggleFeature = createAsyncThunk(
    'features/toggleFeature',
    async ({ featureId, enabled }, { rejectWithValue }) => {
        try {
            await new Promise(resolve => setTimeout(resolve, 500));
            return { featureId, enabled, timestamp: new Date().toISOString() };
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const featuresSlice = createSlice({
    name: 'features',
    initialState: {
        usage: {},
        enabledFeatures: [
            'connection-manager',
            'data-profiling',
            'data-quality',
            'data-validation',
            'data-masking',
            'data-ingestion'
        ],
        favoriteFeatures: ['connection-manager', 'data-profiling'],
        isLoading: false,
        error: null,
        lastUpdated: null,
    },
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        addToFavorites: (state, action) => {
            const featureId = action.payload;
            if (!state.favoriteFeatures.includes(featureId)) {
                state.favoriteFeatures.push(featureId);
            }
        },
        removeFromFavorites: (state, action) => {
            const featureId = action.payload;
            state.favoriteFeatures = state.favoriteFeatures.filter(id => id !== featureId);
        },
        updateFeatureUsage: (state, action) => {
            const { featureId, usage } = action.payload;
            if (state.usage[featureId]) {
                state.usage[featureId].usage = usage;
                state.usage[featureId].lastUsed = new Date().toISOString();
            }
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch feature usage
            .addCase(fetchFeatureUsage.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchFeatureUsage.fulfilled, (state, action) => {
                state.isLoading = false;
                state.usage = action.payload;
                state.lastUpdated = new Date().toISOString();
            })
            .addCase(fetchFeatureUsage.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Toggle feature
            .addCase(toggleFeature.fulfilled, (state, action) => {
                const { featureId, enabled } = action.payload;
                if (enabled && !state.enabledFeatures.includes(featureId)) {
                    state.enabledFeatures.push(featureId);
                } else if (!enabled) {
                    state.enabledFeatures = state.enabledFeatures.filter(id => id !== featureId);
                }

                if (state.usage[featureId]) {
                    state.usage[featureId].status = enabled ? "active" : "inactive";
                }
            });
    },
});

export const {
    clearError,
    addToFavorites,
    removeFromFavorites,
    updateFeatureUsage
} = featuresSlice.actions;

export default featuresSlice.reducer;
