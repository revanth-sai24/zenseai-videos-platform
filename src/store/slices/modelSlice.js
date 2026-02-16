import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    datasets: [], // List of available datasets
    tables: [],   // List of tables for selected dataset
    selectedDataset: '',
    selectedSource: '',
    showAddModal: false,
    showCheckboxes: false,
    selectedRows: [],
    pagination: { page: 1, pageSize: 10, totalPages: 1 },
    selectedTables: [],
    relationships: null, // Relationship data for React Flow
    hasLocalChanges: false, // Flag to track if there are unsaved local changes
    loading: false,
    llmLoading: false, // Loading state for LLM relationship generation
    downloadLoading: false, // Loading state for CSV download
    modelDocLoading: false, // Loading state for Model Documentation PDF download
    viewScriptLoading: false, // Loading state for View Script PDF download
    error: null,
    addRelationshipModal: {
        sourceTable: '',
        targetTable: '',
        sourceColumn: '',
        targetColumn: '',
        sourceType: '',
        targetType: '',
        relationshipType: '',
    },
    tableSearch: '',
    isDropdownOpen: false,
    relationshipParams: null,

    // Create Dataset page states
    connections: [], // List of all user connections
    selectedConnections: [], // Array of selected connection ids for multi-select
    selectedConnection: '', // Legacy: kept for backward compatibility
    domainInput: '', // Domain input value
    availableTableNames: [], // Available tables (dual list)
    checkedAvailable: [], // Checked in available
    checkedSelected: [], // Checked in selected
    connectionTableData: {}, // Object mapping connection_id to { tables, availableTables, checkedAvailable, checkedSelected, selectedTables }
    showReactFlow: false, // Show React Flow diagram
    fetchTablesClicked: false, // Track if fetch tables button was clicked
    isManuallyFetchingTables: false, // Manual loading state for tables
    isFetchingConnectionTables: {}, // Object mapping connection_id to loading state
    isCreatingModelDataset: false, // Loading state for create model dataset API
    redirecting: false, // Redirecting after submit
};

export const modelSlice = createSlice({
    name: 'modelIQ',
    initialState,
    reducers: {
        setDatasets: (state, action) => {
            state.datasets = action.payload;
        },
        setTables: (state, action) => {
            state.tables = action.payload;
        },
        setSelectedDataset: (state, action) => {
            state.selectedDataset = action.payload;
            state.selectedTables = [];
            // Do not reset state.tables or modal state here
        },
        setSelectedTables: (state, action) => {
            state.selectedTables = action.payload;
        },
        setRelationships: (state, action) => {
            state.relationships = action.payload;
        },
        setRelationshipsWithLocalChanges: (state, action) => {
            state.relationships = action.payload;
            state.hasLocalChanges = true;
        },
        clearLocalChanges: (state) => {
            state.hasLocalChanges = false;
        },
        setSelectedSource: (state, action) => {
            state.selectedSource = action.payload;
        },
        setShowAddModal: (state, action) => {
            state.showAddModal = action.payload;
        },
        setShowCheckboxes: (state, action) => {
            state.showCheckboxes = action.payload;
        },
        setSelectedRows: (state, action) => {
            state.selectedRows = action.payload;
        },
        setPagination: (state, action) => {
            state.pagination = action.payload;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setLLMLoading: (state, action) => {
            state.llmLoading = action.payload;
        },
        setDownloadLoading: (state, action) => {
            state.downloadLoading = action.payload;
        },
        setModelDocLoading: (state, action) => {
            state.modelDocLoading = action.payload;
        },
        setViewScriptLoading: (state, action) => {
            state.viewScriptLoading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        resetModelState: (state) => {
            Object.assign(state, initialState);
        },
        setTableSearch: (state, action) => {
            state.tableSearch = action.payload;
        },
        setIsDropdownOpen: (state, action) => {
            state.isDropdownOpen = action.payload;
        },
        setRelationshipParams: (state, action) => {
            state.relationshipParams = action.payload;
        },
        setAddRelationshipModalField: (state, action) => {
            const { field, value } = action.payload;
            state.addRelationshipModal[field] = value;
        },
        resetAddRelationshipModal: (state) => {
            state.addRelationshipModal = {
                sourceTable: '',
                targetTable: '',
                sourceColumn: '',
                targetColumn: '',
                sourceType: '',
                targetType: '',
                relationshipType: '',
            };
        },

        // Create Dataset page actions
        setConnections: (state, action) => {
            state.connections = action.payload;
        },
        setSelectedConnections: (state, action) => {
            state.selectedConnections = action.payload;
        },
        setSelectedConnection: (state, action) => {
            state.selectedConnection = action.payload;
        },
        setDomainInput: (state, action) => {
            state.domainInput = action.payload;
        },
        setAvailableTableNames: (state, action) => {
            state.availableTableNames = action.payload;
        },
        setCheckedAvailable: (state, action) => {
            state.checkedAvailable = action.payload;
        },
        setCheckedSelected: (state, action) => {
            state.checkedSelected = action.payload;
        },
        setConnectionTableData: (state, action) => {
            const { connectionId, data } = action.payload;
            state.connectionTableData[connectionId] = data;
        },
        updateConnectionTableField: (state, action) => {
            const { connectionId, field, value } = action.payload;
            if (state.connectionTableData[connectionId]) {
                state.connectionTableData[connectionId][field] = value;
            }
        },
        clearConnectionTableData: (state, action) => {
            const connectionId = action.payload;
            delete state.connectionTableData[connectionId];
        },
        setShowReactFlow: (state, action) => {
            state.showReactFlow = action.payload;
        },
        setFetchTablesClicked: (state, action) => {
            state.fetchTablesClicked = action.payload;
        },
        setIsManuallyFetchingTables: (state, action) => {
            state.isManuallyFetchingTables = action.payload;
        },
        setIsFetchingConnectionTables: (state, action) => {
            const { connectionId, isLoading } = action.payload;
            state.isFetchingConnectionTables[connectionId] = isLoading;
        },
        setIsCreatingModelDataset: (state, action) => {
            state.isCreatingModelDataset = action.payload;
        },
        setRedirecting: (state, action) => {
            state.redirecting = action.payload;
        },
    },
});

export const {
    setDatasets,
    setTables,
    setSelectedDataset,
    setSelectedTables,
    setRelationships,
    setRelationshipsWithLocalChanges,
    clearLocalChanges,
    setSelectedSource,
    setShowAddModal,
    setShowCheckboxes,
    setSelectedRows,
    setPagination,
    setLoading,
    setLLMLoading,
    setDownloadLoading,
    setModelDocLoading,
    setViewScriptLoading,
    setError,
    resetModelState,
    setAddRelationshipModalField,
    resetAddRelationshipModal,
    setTableSearch,
    setIsDropdownOpen,
    setRelationshipParams,
    // Create Dataset page actions
    setConnections,
    setSelectedConnections,
    setSelectedConnection,
    setDomainInput,
    setAvailableTableNames,
    setCheckedAvailable,
    setCheckedSelected,
    setConnectionTableData,
    updateConnectionTableField,
    clearConnectionTableData,
    setShowReactFlow,
    setFetchTablesClicked,
    setIsManuallyFetchingTables,
    setIsFetchingConnectionTables,
    setIsCreatingModelDataset,
    setRedirecting,
} = modelSlice.actions;
export const selectTableSearch = (state) => state.modelIQ?.tableSearch || "";
export const selectIsDropdownOpen = (state) => state.modelIQ?.isDropdownOpen || false;
export const selectRelationshipParams = (state) => state.modelIQ?.relationshipParams || null;
export const selectAddRelationshipModal = (state) => state.modelIQ?.addRelationshipModal || {
    sourceTable: '',
    targetTable: '',
    sourceColumn: '',
    targetColumn: '',
    sourceType: '',
    targetType: '',
    relationshipType: '',
};

// Main selector for the entire modelIQ state
export const selectModelIQ = (state) => state.modelIQ || {};

// Selectors
export const selectDatasets = (state) => state.modelIQ?.datasets || [];
export const selectTables = (state) => state.modelIQ?.tables || [];
export const selectSelectedDataset = (state) => state.modelIQ?.selectedDataset || "";
export const selectSelectedSource = (state) => state.modelIQ?.selectedSource || "";
export const selectShowAddModal = (state) => state.modelIQ?.showAddModal || false;
export const selectShowCheckboxes = (state) => state.modelIQ?.showCheckboxes || false;
export const selectSelectedRows = (state) => state.modelIQ?.selectedRows || [];
export const selectPagination = (state) => state.modelIQ?.pagination || { page: 1, pageSize: 10, totalPages: 1 };
export const selectSelectedTables = (state) => state.modelIQ?.selectedTables || [];
export const selectRelationships = (state) => state.modelIQ?.relationships || null;
export const selectHasLocalChanges = (state) => state.modelIQ?.hasLocalChanges || false;
export const selectModelLoading = (state) => state.modelIQ?.loading || false;
export const selectLLMLoading = (state) => state.modelIQ?.llmLoading || false;
export const selectDownloadLoading = (state) => state.modelIQ?.downloadLoading || false;
export const selectModelDocLoading = (state) => state.modelIQ?.modelDocLoading || false;
export const selectViewScriptLoading = (state) => state.modelIQ?.viewScriptLoading || false;
export const selectModelError = (state) => state.modelIQ?.error || null;

// Create Dataset page selectors
export const selectConnections = (state) => state.modelIQ?.connections || [];
export const selectSelectedConnections = (state) => state.modelIQ?.selectedConnections || [];
export const selectSelectedConnection = (state) => state.modelIQ?.selectedConnection || "";
export const selectDomainInput = (state) => state.modelIQ?.domainInput || "";
export const selectAvailableTableNames = (state) => state.modelIQ?.availableTableNames || [];
export const selectCheckedAvailable = (state) => state.modelIQ?.checkedAvailable || [];
export const selectCheckedSelected = (state) => state.modelIQ?.checkedSelected || [];
export const selectConnectionTableData = (state) => state.modelIQ?.connectionTableData || {};
export const selectShowReactFlow = (state) => state.modelIQ?.showReactFlow || false;
export const selectFetchTablesClicked = (state) => state.modelIQ?.fetchTablesClicked || false;
export const selectIsManuallyFetchingTables = (state) => state.modelIQ?.isManuallyFetchingTables || false;
export const selectIsFetchingConnectionTables = (state) => state.modelIQ?.isFetchingConnectionTables || {};
export const selectIsCreatingModelDataset = (state) => state.modelIQ?.isCreatingModelDataset || false;
export const selectRedirecting = (state) => state.modelIQ?.redirecting || false;

export default modelSlice.reducer;

