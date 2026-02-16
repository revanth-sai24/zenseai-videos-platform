import { createSlice } from '@reduxjs/toolkit';

// Initial state for data export module
const initialState = {
    // Connection management
    connections: [], // List of all user connections
    selectedConnection: '', // Selected connection id
    loadingConnections: false,
    connectionsError: null,

    // Table management
    tableData: [], // Available tables from selected connection
    selectedTables: [], // Selected tables for export
    loadingTables: false,
    tablesError: null,
    hasAttemptedTablesFetch: false,

    // Export configuration
    exportConfig: {
        targetEnvironment: '',
        targetTableName: '',
        exportMode: 'full', // full, incremental, filtered
        dataMasking: false,
        filters: '',
        batchSize: 10000
    },

    // Export execution
    exportInProgress: false,
    exportProgress: 0,
    currentExportId: '',
    exportHistory: [],
    loadingHistory: false,

    // UI state
    activeTab: 'export', // export, history
    alerts: [],
    loading: false,
    error: null
};

export const dataExportSlice = createSlice({
    name: 'dataExport',
    initialState,
    reducers: {
        // Connection management
        setConnections: (state, action) => {
            state.connections = action.payload;
        },
        setSelectedConnection: (state, action) => {
            state.selectedConnection = action.payload;
            // Reset table-related state when connection changes
            state.tableData = [];
            state.selectedTables = [];
            state.hasAttemptedTablesFetch = false;
            state.tablesError = null;
        },
        setLoadingConnections: (state, action) => {
            state.loadingConnections = action.payload;
        },
        setConnectionsError: (state, action) => {
            state.connectionsError = action.payload;
        },

        // Table management
        setTableData: (state, action) => {
            state.tableData = action.payload;
        },
        setSelectedTables: (state, action) => {
            state.selectedTables = action.payload;
        },
        addSelectedTable: (state, action) => {
            if (!state.selectedTables.includes(action.payload)) {
                state.selectedTables.push(action.payload);
            }
        },
        removeSelectedTable: (state, action) => {
            state.selectedTables = state.selectedTables.filter(table => table !== action.payload);
        },
        setLoadingTables: (state, action) => {
            state.loadingTables = action.payload;
        },
        setTablesError: (state, action) => {
            state.tablesError = action.payload;
        },
        setHasAttemptedTablesFetch: (state, action) => {
            state.hasAttemptedTablesFetch = action.payload;
        },

        // Export configuration
        setExportConfig: (state, action) => {
            state.exportConfig = { ...state.exportConfig, ...action.payload };
        },
        updateExportConfigField: (state, action) => {
            const { field, value } = action.payload;
            state.exportConfig[field] = value;
        },
        resetExportConfig: (state) => {
            state.exportConfig = initialState.exportConfig;
        },

        // Export execution
        setExportInProgress: (state, action) => {
            state.exportInProgress = action.payload;
        },
        setExportProgress: (state, action) => {
            state.exportProgress = action.payload;
        },
        setCurrentExportId: (state, action) => {
            state.currentExportId = action.payload;
        },
        setExportHistory: (state, action) => {
            state.exportHistory = action.payload;
        },
        setLoadingHistory: (state, action) => {
            state.loadingHistory = action.payload;
        },

        // UI state
        setActiveTab: (state, action) => {
            state.activeTab = action.payload;
        },
        addAlert: (state, action) => {
            const { message, type = 'info' } = action.payload;
            const id = Date.now();
            state.alerts.push({ id, message, type });
        },
        removeAlert: (state, action) => {
            state.alerts = state.alerts.filter(alert => alert.id !== action.payload);
        },
        clearAlerts: (state) => {
            state.alerts = [];
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },

        // Reset state
        resetDataExportState: (state) => {
            Object.assign(state, initialState);
        }
    }
});

export const {
    // Connection management
    setConnections,
    setSelectedConnection,
    setLoadingConnections,
    setConnectionsError,

    // Table management
    setTableData,
    setSelectedTables,
    addSelectedTable,
    removeSelectedTable,
    setLoadingTables,
    setTablesError,
    setHasAttemptedTablesFetch,

    // Export configuration
    setExportConfig,
    updateExportConfigField,
    resetExportConfig,

    // Export execution
    setExportInProgress,
    setExportProgress,
    setCurrentExportId,
    setExportHistory,
    setLoadingHistory,

    // UI state
    setActiveTab,
    addAlert,
    removeAlert,
    clearAlerts,
    setLoading,
    setError,

    // Reset state
    resetDataExportState
} = dataExportSlice.actions;

export const selectDataExport = (state) => state.dataExport;
export default dataExportSlice.reducer;