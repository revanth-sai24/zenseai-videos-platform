import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    connections: [], // List of all user connections
    selectedConnection: '', // Selected connection id
    domainInput: '', // Domain input value
    tableData: [], // Fetched table metadata
    loading: false, // Loading state for fetch
    error: null, // Error message for fetch operations
    selectedTableNames: [], // Selected tables (dual list)
    availableTableNames: [], // Available tables (dual list)
    checkedAvailable: [], // Checked in available
    checkedSelected: [], // Checked in selected

    // Metadata enrichment page states
    selectedDomain: '', // Selected domain for metadata enrichment
    selectedTables: [], // Selected tables for metadata enrichment
    pageSize: 10, // Page size for pagination
    page: 1, // Current page number
    paginationModel: { page: 0, pageSize: 10 }, // AG Grid pagination model
    showSuccess: false, // Success modal visibility
    enrichEnabled: false, // Enable enrich button
    postEnrichEnabled: false, // Enable post-enrich actions
    copyingEnrich: false, // Copying enrich metadata state
    domainsKey: 0, // Force refetch domains key

    // Add metadata page states
    hasAttemptedFetch: false, // Has attempted to fetch tables
    insertedMetadata: {}, // Inserted metadata response
    showModel: false, // Show success model
    redirecting: false, // Redirecting after submit

    // UI-specific states (TableSelect component)
    tableSelectInput: '', // Search input in table select
    tableSelectDropdownOpen: false, // Dropdown visibility
    tableSelectHighlightIdx: 0, // Keyboard navigation highlight
    tableSelectDropdownWidth: 0, // Dropdown width for positioning

    // Model selection for enrichment
    selectedModel: '', // No default model selected
};

export const metadataSlice = createSlice({
    name: 'metadata',
    initialState,
    reducers: {
        setConnections: (state, action) => {
            state.connections = action.payload;
        },
        setSelectedConnection: (state, action) => {
            state.selectedConnection = action.payload;
        },
        setDomainInput: (state, action) => {
            state.domainInput = action.payload;
        },
        setTableData: (state, action) => {
            state.tableData = action.payload;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        setSelectedTableNames: (state, action) => {
            state.selectedTableNames = action.payload;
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

        // Metadata enrichment page actions
        setSelectedDomain: (state, action) => {
            state.selectedDomain = action.payload;
        },
        setSelectedTables: (state, action) => {
            state.selectedTables = action.payload;
        },
        setSelectedModel: (state, action) => {
            state.selectedModel = action.payload;
        },
        setPageSize: (state, action) => {
            state.pageSize = action.payload;
        },
        setPage: (state, action) => {
            state.page = action.payload;
        },
        setPaginationModel: (state, action) => {
            state.paginationModel = action.payload;
        },
        setShowSuccess: (state, action) => {
            state.showSuccess = action.payload;
        },
        setEnrichEnabled: (state, action) => {
            state.enrichEnabled = action.payload;
        },
        setPostEnrichEnabled: (state, action) => {
            state.postEnrichEnabled = action.payload;
        },
        setCopyingEnrich: (state, action) => {
            state.copyingEnrich = action.payload;
        },
        setDomainsKey: (state, action) => {
            state.domainsKey = action.payload;
        },

        // Add metadata page actions
        setHasAttemptedFetch: (state, action) => {
            state.hasAttemptedFetch = action.payload;
        },
        setInsertedMetadata: (state, action) => {
            state.insertedMetadata = action.payload;
        },
        setShowModel: (state, action) => {
            state.showModel = action.payload;
        },
        setRedirecting: (state, action) => {
            state.redirecting = action.payload;
        },

        // UI-specific actions (TableSelect component)
        setTableSelectInput: (state, action) => {
            state.tableSelectInput = action.payload;
        },
        setTableSelectDropdownOpen: (state, action) => {
            state.tableSelectDropdownOpen = action.payload;
        },
        setTableSelectHighlightIdx: (state, action) => {
            state.tableSelectHighlightIdx = action.payload;
        },
        setTableSelectDropdownWidth: (state, action) => {
            state.tableSelectDropdownWidth = action.payload;
        },
        resetTableSelectUI: (state) => {
            state.tableSelectInput = '';
            state.tableSelectDropdownOpen = false;
            state.tableSelectHighlightIdx = 0;
            state.tableSelectDropdownWidth = 0;
        },

        resetMetadataState: (state) => {
            Object.assign(state, initialState);
        },
    },
});

export const {
    setConnections,
    setSelectedConnection,
    setDomainInput,
    setTableData,
    setLoading,
    setError,
    setSelectedTableNames,
    setAvailableTableNames,
    setCheckedAvailable,
    setCheckedSelected,

    // Metadata enrichment page actions
    setSelectedDomain,
    setSelectedTables,
    setSelectedModel,
    setPageSize,
    setPage,
    setPaginationModel,
    setShowSuccess,
    setEnrichEnabled,
    setPostEnrichEnabled,
    setCopyingEnrich,
    setDomainsKey,

    // Add metadata page actions
    setHasAttemptedFetch,
    setInsertedMetadata,
    setShowModel,
    setRedirecting,

    // UI-specific actions (TableSelect component)
    setTableSelectInput,
    setTableSelectDropdownOpen,
    setTableSelectHighlightIdx,
    setTableSelectDropdownWidth,
    resetTableSelectUI,

    resetMetadataState,
} = metadataSlice.actions;

export const selectMetadata = (state) => state.metadata;
export default metadataSlice.reducer;