import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { API_URLs } from '@/lib/apis';
import protectedApiClient from '@/lib/protectedApiClient';

// Async thunks for API calls
export const fetchConnections = createAsyncThunk(
    'dataProfiling/fetchConnections',
    async (_, { rejectWithValue }) => {
        try {
            // const response = await axios.get(`${API_URLs.baseURL}/connections/mask`);
            const url = `${API_URLs.baseURL}/connections/mask`;
            const response = await protectedApiClient.dataProfiling.getConnections(url);
            if (response.status === 200 && Array.isArray(response.data.connections)) {
                return response.data.connections;
            }
            return [];
        } catch (error) {
            return rejectWithValue(error.response?.data?.error || error.message);
        }
    }
);

export const fetchTables = createAsyncThunk(
    'dataProfiling/fetchTables',
    async (connectionName, { rejectWithValue }) => {
        try {
            const response = await axios.post(API_URLs.get_tables, {
                connection_name: connectionName
            }, {
                headers: { 'Content-Type': 'application/json' }
            });
            
            if (response.status === 200) {
                return response.data.tables || [];
            }
            return [];
        } catch (error) {
            return rejectWithValue(error.response?.data?.error || error.message);
        }
    }
);

export const connectAndPullData = createAsyncThunk(
    'dataProfiling/connectAndPullData',
    async ({ connectionData, tableName }, { rejectWithValue }) => {
        try {
            const requestData = {
                db_type: connectionData.db_type,
                connection_name: connectionData.connection_name,
                table: tableName,
                data_source_type: "db"
            };

            const response = await axios.post(API_URLs.connect_and_pull, requestData, {
                headers: { 'Content-Type': 'application/json' }
            });
            
            if (response.status === 200) {
                return response.data;
            }
            throw new Error('Failed to fetch table data');
        } catch (error) {
            return rejectWithValue(error.response?.data?.error || error.message);
        }
    }
);

export const fetchColumnNames = createAsyncThunk(
    'dataProfiling/fetchColumnNames',
    async (filePath, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                API_URLs.technical_columns,
                { file_path: filePath },
                { headers: { 'Content-Type': 'application/json' } }
            );
            
            if (response.status === 200) {
                return response.data.columns || [];
            }
            return [];
        } catch (error) {
            return rejectWithValue(error.response?.data?.error || error.message);
        }
    }
);

export const fetchTechnicalSummary = createAsyncThunk(
    'dataProfiling/fetchTechnicalSummary',
    async (filePath, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                API_URLs.technical_summary,
                { file_path: filePath },
                { headers: { 'Content-Type': 'application/json' } }
            );
            
            if (response.status === 200) {
                return response.data;
            }
            return null;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error || error.message);
        }
    }
);

export const fetchTechnicalTopValues = createAsyncThunk(
    'dataProfiling/fetchTechnicalTopValues',
    async (filePath, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                API_URLs.technical_top_values,
                { file_path: filePath },
                { headers: { 'Content-Type': 'application/json' } }
            );
            
            if (response.status === 200) {
                return response.data;
            }
            return null;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error || error.message);
        }
    }
);

export const fetchSurvivorship = createAsyncThunk(
    'dataProfiling/fetchSurvivorship',
    async ({ filePath, statusColumn, activeValue }, { rejectWithValue }) => {
        try {
            const response = await axios.post(API_URLs.technical_survivorship, {
                file_path: filePath,
                status_column: statusColumn,
                active_value: activeValue
            });
            
            if (response.status === 200) {
                return response.data;
            }
            return null;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error || error.message);
        }
    }
);

export const fetchDuplicates = createAsyncThunk(
    'dataProfiling/fetchDuplicates',
    async ({ filePath, fuzzyColumns = null, threshold = 75 }, { rejectWithValue }) => {
        try {
            const response = await axios.post(API_URLs.technical_duplicates, {
                file_path: filePath,
                fuzzy_columns: fuzzyColumns,
                threshold
            });
            
            if (response.status === 200) {
                return response.data;
            }
            return null;
        } catch (error) {
            return rejectWithValue(error.response?.data?.error || error.message);
        }
    }
);

export const fetchBusinessProfiling = createAsyncThunk(
    'dataProfiling/fetchBusinessProfiling',
    async ({ filePath, col1, col2 }, { rejectWithValue }) => {
        try {
            if (!col1 || !col2) {
                throw new Error("Please select both columns for analysis");
            }
            
            const response = await axios.post(
                API_URLs.business_comprehensive,
                {
                    file_path: filePath,
                    col1,
                    col2
                },
                { headers: { 'Content-Type': 'application/json' } }
            );
            
            if (response.status === 200) {
                return response.data;
            }
            throw new Error('Failed to fetch business profiling');
        } catch (error) {
            return rejectWithValue(error.response?.data?.error || error.message);
        }
    }
);

const initialState = {
    // Connection and data state
    availableConnections: [],
    selectedConnection: "",
    availableTables: [],
    selectedTable: "",
    connectionObj: null,
    tableData: null,
    columnNames: [],
    
    // Technical profiling state
    technicalData: {
        summary: null,
        topValues: null
    },
    survivorshipResult: null,
    survivorshipStatusCol: "",
    survivorshipActiveVal: "",
    duplicatesResult: null,
    
    // Business profiling state
    businessData: null,
    selectedCol1: "",
    selectedCol2: "",
    
    // UI state
    activeTab: "technical",
    isProfiled: false,
    
    // Persistence state (replaces localStorage)
    persistedState: {
        selectedConnection: "",
        selectedTable: "",
        tableData: null,
        columnNames: [], // Add columnNames to initial state
        technicalData: { summary: null, topValues: null },
        survivorshipResult: null,
        duplicatesResult: null,
        survivorshipStatusCol: "",
        survivorshipActiveVal: "",
        businessData: null,
        selectedCol1: "",
        selectedCol2: "",
        lastUpdated: null
    },
    
    // Accordion states
    openAccordions: {
        recordCounts: true,
        columnProfiling: false,
        topValues: false,
        nullPercent: false,
        tableSummary: false,
        columnWiseSummary: false,
        primaryKey: false,
        matchMergeRules: false,
        survivorshipRules: false,
        duplicateDetection: false,
        crossSourceMatching: false
    },
    businessAccordions: {
        demographicSummary: true,
        correlationAnalysis: false,
        customizableReports: false,
        proactiveInsights: false,
        issuesRecommendations: false,
        conversationalQuery: false,
        dataAnonymization: false
    },
    
    // Loading states
    loading: {
        connections: false,
        tables: false,
        tableData: false,
        columns: false,
        technical: false,
        business: false,
        survivorship: false,
        duplicates: false
    },
    
    // Error states
    errors: {
        connections: null,
        tables: null,
        tableData: null,
        columns: null,
        technical: null,
        business: null,
        survivorship: null,
        duplicates: null
    }
};

export const dataProfilingSlice = createSlice({
    name: 'dataProfiling',
    initialState,
    reducers: {
        // Connection actions
        setSelectedConnection: (state, action) => {
            const connectionName = action.payload;
            state.selectedConnection = connectionName;
            state.selectedTable = "";
            state.tableData = null;
            state.technicalData = { summary: null, topValues: null };
            state.businessData = null;
            state.isProfiled = false;
            
            // Set connection object if available
            if (connectionName && state.availableConnections.length > 0) {
                state.connectionObj = state.availableConnections.find(
                    conn => conn.connection_name === connectionName
                ) || null;
            } else {
                state.connectionObj = null;
            }
        },
        setSelectedTable: (state, action) => {
            state.selectedTable = action.payload;
            state.tableData = null;
            state.technicalData = { summary: null, topValues: null };
            state.businessData = null;
            state.isProfiled = false;
            
            // Update connection object when table is selected
            if (action.payload && state.selectedConnection) {
                state.connectionObj = state.availableConnections.find(
                    conn => conn.connection_name === state.selectedConnection
                );
            }
        },
        
        // Business profiling actions
        setSelectedCol1: (state, action) => {
            state.selectedCol1 = action.payload;
            // Auto-save to persistent state
            state.persistedState.selectedCol1 = action.payload;
            state.persistedState.lastUpdated = new Date().toISOString();
        },
        setSelectedCol2: (state, action) => {
            state.selectedCol2 = action.payload;
            // Auto-save to persistent state
            state.persistedState.selectedCol2 = action.payload;
            state.persistedState.lastUpdated = new Date().toISOString();
        },
        
        // UI actions
        setActiveTab: (state, action) => {
            state.activeTab = action.payload;
        },
        setIsProfiled: (state, action) => {
            state.isProfiled = action.payload;
        },
        
        // Accordion actions
        toggleAccordion: (state, action) => {
            const key = action.payload;
            state.openAccordions[key] = !state.openAccordions[key];
        },
        toggleBusinessAccordion: (state, action) => {
            const key = action.payload;
            state.businessAccordions[key] = !state.businessAccordions[key];
        },
        
        // Survivorship actions
        setSurvivorshipStatusCol: (state, action) => {
            state.survivorshipStatusCol = action.payload;
        },
        setSurvivorshipActiveVal: (state, action) => {
            state.survivorshipActiveVal = action.payload;
        },
        
        // Clear errors
        clearError: (state, action) => {
            const errorType = action.payload;
            if (state.errors[errorType]) {
                state.errors[errorType] = null;
            }
        },
        clearAllErrors: (state) => {
            Object.keys(state.errors).forEach(key => {
                state.errors[key] = null;
            });
        },
        
        // Reset state
        resetDataProfilingState: (state) => {
            return initialState;
        },

        // Persistence actions (replaces localStorage)
        savePersistentState: (state) => {
            state.persistedState = {
                selectedConnection: state.selectedConnection,
                selectedTable: state.selectedTable,
                tableData: state.tableData,
                columnNames: state.columnNames, // Add columnNames to persistent state
                technicalData: state.technicalData,
                survivorshipResult: state.survivorshipResult,
                duplicatesResult: state.duplicatesResult,
                survivorshipStatusCol: state.survivorshipStatusCol,
                survivorshipActiveVal: state.survivorshipActiveVal,
                businessData: state.businessData,
                selectedCol1: state.selectedCol1,
                selectedCol2: state.selectedCol2,
                lastUpdated: new Date().toISOString()
            };
        },

        restorePersistentState: (state, action) => {
            const { persistedData } = action.payload;
            if (persistedData && persistedData.lastUpdated) {
                state.selectedConnection = persistedData.selectedConnection || "";
                state.selectedTable = persistedData.selectedTable || "";
                state.tableData = persistedData.tableData;
                state.columnNames = persistedData.columnNames || []; // Restore columnNames
                state.technicalData = persistedData.technicalData || { summary: null, topValues: null };
                state.survivorshipResult = persistedData.survivorshipResult;
                state.duplicatesResult = persistedData.duplicatesResult;
                state.survivorshipStatusCol = persistedData.survivorshipStatusCol || "";
                state.survivorshipActiveVal = persistedData.survivorshipActiveVal || "";
                state.businessData = persistedData.businessData;
                state.selectedCol1 = persistedData.selectedCol1 || "";
                state.selectedCol2 = persistedData.selectedCol2 || "";
                
                // Set connection object if available
                if (state.selectedConnection && state.availableConnections.length > 0) {
                    state.connectionObj = state.availableConnections.find(
                        conn => conn.connection_name === state.selectedConnection
                    ) || null;
                }
                
                state.isProfiled = !!(state.technicalData.summary && state.technicalData.topValues);
            }
        },

        clearPersistentState: (state) => {
            state.persistedState = {
                selectedConnection: "",
                selectedTable: "",
                tableData: null,
                technicalData: { summary: null, topValues: null },
                survivorshipResult: null,
                duplicatesResult: null,
                survivorshipStatusCol: "",
                survivorshipActiveVal: "",
                businessData: null,
                selectedCol1: "",
                selectedCol2: "",
                lastUpdated: null
            };
        }
    },
    extraReducers: (builder) => {
        // Fetch connections
        builder
            .addCase(fetchConnections.pending, (state) => {
                state.loading.connections = true;
                state.errors.connections = null;
            })
            .addCase(fetchConnections.fulfilled, (state, action) => {
                state.loading.connections = false;
                state.availableConnections = action.payload;
                
                // Set connection object if a connection is already selected
                if (state.selectedConnection && action.payload.length > 0) {
                    state.connectionObj = action.payload.find(
                        conn => conn.connection_name === state.selectedConnection
                    ) || null;
                }
            })
            .addCase(fetchConnections.rejected, (state, action) => {
                state.loading.connections = false;
                state.errors.connections = action.payload;
                state.availableConnections = [];
            })
        
        // Fetch tables
        builder
            .addCase(fetchTables.pending, (state) => {
                state.loading.tables = true;
                state.errors.tables = null;
            })
            .addCase(fetchTables.fulfilled, (state, action) => {
                state.loading.tables = false;
                state.availableTables = action.payload;
            })
            .addCase(fetchTables.rejected, (state, action) => {
                state.loading.tables = false;
                state.errors.tables = action.payload;
                state.availableTables = [];
            })
        
        // Connect and pull data
        builder
            .addCase(connectAndPullData.pending, (state) => {
                state.loading.tableData = true;
                state.errors.tableData = null;
            })
            .addCase(connectAndPullData.fulfilled, (state, action) => {
                state.loading.tableData = false;
                state.tableData = action.payload;
                // Auto-save to persistent state
                state.persistedState.tableData = action.payload;
                state.persistedState.lastUpdated = new Date().toISOString();
            })
            .addCase(connectAndPullData.rejected, (state, action) => {
                state.loading.tableData = false;
                state.errors.tableData = action.payload;
                state.tableData = null;
            })
        
        // Fetch column names
        builder
            .addCase(fetchColumnNames.pending, (state) => {
                state.loading.columns = true;
                state.errors.columns = null;
            })
            .addCase(fetchColumnNames.fulfilled, (state, action) => {
                state.loading.columns = false;
                state.columnNames = action.payload;
                // Auto-save to persistent state when column names are fetched
                state.persistedState.columnNames = action.payload;
                state.persistedState.lastUpdated = new Date().toISOString();
            })
            .addCase(fetchColumnNames.rejected, (state, action) => {
                state.loading.columns = false;
                state.errors.columns = action.payload;
                state.columnNames = [];
            })
        
        // Fetch technical summary
        builder
            .addCase(fetchTechnicalSummary.pending, (state) => {
                state.loading.technical = true;
                state.errors.technical = null;
            })
            .addCase(fetchTechnicalSummary.fulfilled, (state, action) => {
                state.loading.technical = false;
                state.technicalData.summary = action.payload;
                // Auto-save to persistent state
                state.persistedState.technicalData = {
                    ...state.persistedState.technicalData,
                    summary: action.payload
                };
                state.persistedState.lastUpdated = new Date().toISOString();
            })
            .addCase(fetchTechnicalSummary.rejected, (state, action) => {
                state.loading.technical = false;
                state.errors.technical = action.payload;
            })
        
        // Fetch technical top values
        builder
            .addCase(fetchTechnicalTopValues.pending, (state) => {
                // Don't set loading here as it's usually called together with summary
            })
            .addCase(fetchTechnicalTopValues.fulfilled, (state, action) => {
                state.technicalData.topValues = action.payload;
                // Auto-save to persistent state
                state.persistedState.technicalData = {
                    ...state.persistedState.technicalData,
                    topValues: action.payload
                };
                state.persistedState.lastUpdated = new Date().toISOString();
            })
            .addCase(fetchTechnicalTopValues.rejected, (state, action) => {
                state.errors.technical = action.payload;
            })
        
        // Fetch survivorship
        builder
            .addCase(fetchSurvivorship.pending, (state) => {
                state.loading.survivorship = true;
                state.errors.survivorship = null;
            })
            .addCase(fetchSurvivorship.fulfilled, (state, action) => {
                state.loading.survivorship = false;
                // Transform survivorship data to extract the rate if it's in an object
                if (action.payload && typeof action.payload === 'object' && action.payload.survivorship_rate !== undefined) {
                    state.survivorshipResult = action.payload.survivorship_rate;
                } else {
                    state.survivorshipResult = action.payload;
                }
                // Auto-save to persistent state
                state.persistedState.survivorshipResult = state.survivorshipResult;
                state.persistedState.lastUpdated = new Date().toISOString();
            })
            .addCase(fetchSurvivorship.rejected, (state, action) => {
                state.loading.survivorship = false;
                state.errors.survivorship = action.payload;
            })
        
        // Fetch duplicates
        builder
            .addCase(fetchDuplicates.pending, (state) => {
                state.loading.duplicates = true;
                state.errors.duplicates = null;
            })
            .addCase(fetchDuplicates.fulfilled, (state, action) => {
                state.loading.duplicates = false;
                // Transform duplicates data to match component expectations
                if (action.payload && typeof action.payload === 'object') {
                    const payload = action.payload;
                    
                    console.log('🔍 Redux Duplicates Transform - Raw payload:', payload);
                    console.log('🔍 Redux Duplicates Transform - Technical summary record count:', state.technicalData.summary?.record_count);
                    console.log('🔍 Redux Duplicates Transform - Table data record count:', state.tableData?.record_count);
                    
                    // Calculate metrics from the API response
                    const totalDuplicates = Array.isArray(payload.total_duplicates) 
                        ? payload.total_duplicates.length 
                        : 0;
                    const exactDuplicates = Array.isArray(payload.exact_duplicates) 
                        ? payload.exact_duplicates.length 
                        : 0;
                    const fuzzyDuplicates = Array.isArray(payload.fuzzy_duplicates) 
                        ? payload.fuzzy_duplicates.length 
                        : 0;
                    const bothDuplicates = Array.isArray(payload.both) 
                        ? payload.both.length 
                        : 0;
                    
                    console.log('🔍 Redux Duplicates Transform - Calculated counts:', {
                        totalDuplicates,
                        exactDuplicates,
                        fuzzyDuplicates,
                        bothDuplicates
                    });
                    
                    // Transform to component-expected format
                    const transformedData = {
                        totalRecords: state.technicalData.summary?.record_count || state.tableData?.record_count || 0,
                        duplicateRecords: totalDuplicates,
                        duplicatePercentage: (state.technicalData.summary?.record_count || state.tableData?.record_count)
                            ? ((totalDuplicates / (state.technicalData.summary.record_count || state.tableData.record_count)) * 100).toFixed(2)
                            : totalDuplicates > 0 ? "N/A" : 0,
                        duplicateGroups: [
                            ...(exactDuplicates > 0 ? [{
                                groupId: 1,
                                recordCount: exactDuplicates,
                                matchFields: "Exact Match",
                                confidence: "100%"
                            }] : []),
                            ...(fuzzyDuplicates > 0 ? [{
                                groupId: 2,
                                recordCount: fuzzyDuplicates,
                                matchFields: "Fuzzy Match",
                                confidence: "75%+"
                            }] : []),
                            ...(bothDuplicates > 0 ? [{
                                groupId: 3,
                                recordCount: bothDuplicates,
                                matchFields: "Exact & Fuzzy Match",
                                confidence: "100%"
                            }] : [])
                        ],
                        // Keep raw data for debugging
                        raw: payload
                    };
                    
                    console.log('🔍 Redux Duplicates Transform - Final transformed data:', transformedData);
                    
                    state.duplicatesResult = transformedData;
                } else {
                    state.duplicatesResult = action.payload;
                }
                // Auto-save to persistent state
                state.persistedState.duplicatesResult = state.duplicatesResult;
                state.persistedState.lastUpdated = new Date().toISOString();
            })
            .addCase(fetchDuplicates.rejected, (state, action) => {
                state.loading.duplicates = false;
                state.errors.duplicates = action.payload;
            })
        
        // Fetch business profiling
        builder
            .addCase(fetchBusinessProfiling.pending, (state) => {
                state.loading.business = true;
                state.errors.business = null;
            })
            .addCase(fetchBusinessProfiling.fulfilled, (state, action) => {
                state.loading.business = false;
                state.businessData = action.payload;
                state.isProfiled = true;
                // Auto-save to persistent state
                state.persistedState.businessData = action.payload;
                state.persistedState.lastUpdated = new Date().toISOString();
            })
            .addCase(fetchBusinessProfiling.rejected, (state, action) => {
                state.loading.business = false;
                state.errors.business = action.payload;
                state.businessData = null;
            });
    }
});

export const {
    setSelectedConnection,
    setSelectedTable,
    setSelectedCol1,
    setSelectedCol2,
    setActiveTab,
    setIsProfiled,
    toggleAccordion,
    toggleBusinessAccordion,
    setSurvivorshipStatusCol,
    setSurvivorshipActiveVal,
    clearError,
    clearAllErrors,
    resetDataProfilingState,
    savePersistentState,
    restorePersistentState,
    clearPersistentState
} = dataProfilingSlice.actions;

// Selectors
export const selectAvailableConnections = (state) => state.dataProfiling.availableConnections;
export const selectSelectedConnection = (state) => state.dataProfiling.selectedConnection;
export const selectAvailableTables = (state) => state.dataProfiling.availableTables;
export const selectSelectedTable = (state) => state.dataProfiling.selectedTable;
export const selectConnectionObj = (state) => state.dataProfiling.connectionObj;
export const selectTableData = (state) => state.dataProfiling.tableData;
export const selectColumnNames = (state) => state.dataProfiling.columnNames;

export const selectTechnicalData = (state) => state.dataProfiling.technicalData;
export const selectSurvivorshipResult = (state) => state.dataProfiling.survivorshipResult;
export const selectSurvivorshipStatusCol = (state) => state.dataProfiling.survivorshipStatusCol;
export const selectSurvivorshipActiveVal = (state) => state.dataProfiling.survivorshipActiveVal;
export const selectDuplicatesResult = (state) => state.dataProfiling.duplicatesResult;

export const selectBusinessData = (state) => state.dataProfiling.businessData;
export const selectSelectedCol1 = (state) => state.dataProfiling.selectedCol1;
export const selectSelectedCol2 = (state) => state.dataProfiling.selectedCol2;

export const selectActiveTab = (state) => state.dataProfiling.activeTab;
export const selectIsProfiled = (state) => state.dataProfiling.isProfiled;
export const selectOpenAccordions = (state) => state.dataProfiling.openAccordions;
export const selectBusinessAccordions = (state) => state.dataProfiling.businessAccordions;

export const selectLoading = (state) => state.dataProfiling.loading;
export const selectErrors = (state) => state.dataProfiling.errors;

// Persistence selectors
export const selectPersistedState = (state) => state.dataProfiling.persistedState;

// Computed selectors
export const selectConnectionData = (state) => {
    const dataProfiling = state.dataProfiling;
    if (!dataProfiling.selectedConnection || !dataProfiling.selectedTable || !dataProfiling.connectionObj) {
        return null;
    }
    return {
        selectedConnection: dataProfiling.selectedConnection,
        selectedTable: dataProfiling.selectedTable,
        connectionObj: dataProfiling.connectionObj,
        timestamp: new Date().toISOString()
    };
};

export default dataProfilingSlice.reducer;
