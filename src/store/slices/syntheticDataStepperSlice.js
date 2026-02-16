import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    currentStep: 1,
    completedSteps: [],
    
    // Step 1: Connection Selection
    availableConnections: [],
    selectedSourceConnections: [], // Multiple sources
    selectedTargetConnection: null, // Single target (deprecated - keeping for backward compatibility)
    selectedTargetConnections: [], // Multiple target connections
    sourceSearchTerm: '',
    targetSearchTerm: '',
    
    // Step 2: Table Selection
    availableTables: {}, // { connectionId: [tables] }
    selectedTables: {}, // { connectionId: [tableNames] }
    tableSearchTerms: {}, // { connectionId: searchTerm }
    fetchingTables: {},
    
    // Step 2.5: Target Database Mapping
    tableTargetMapping: {}, // { `${sourceConnectionId}_${tableName}`: { targetConnectionId, targetDatabase, targetSchema } }
    
    // Step 3: Configuration & Generation
    numberOfRows: 1,
    tableMetadata: null,
    sampleData: null,
    relationships: [],
    storageOption: 'download', // 'download' or 'store'
    
    // Step 4: Generation Results
    generationResults: null, // { tablesGenerated: {}, tablesStored: {}, downloadPath: '', success: boolean }
    
    // UI State
    validationError: '',
    isLoading: false,
    error: null,
    
    // Configuration panels
    connectionConfiguration: {
        sourceExpanded: true,
        targetExpanded: true,
        tablesExpanded: true,
        configExpanded: true
    }
};

const syntheticDataStepperSlice = createSlice({
    name: 'syntheticDataStepper',
    initialState,
    reducers: {
        // Step Navigation
        setCurrentStep: (state, action) => {
            state.currentStep = action.payload;
        },
        nextStep: (state) => {
            if (state.currentStep < 4) {
                if (!state.completedSteps.includes(state.currentStep)) {
                    state.completedSteps.push(state.currentStep);
                }
                state.currentStep += 1;
            }
        },
        previousStep: (state) => {
            if (state.currentStep > 1) {
                state.currentStep -= 1;
            }
        },
        markStepCompleted: (state, action) => {
            if (!state.completedSteps.includes(action.payload)) {
                state.completedSteps.push(action.payload);
            }
        },
        
        // Connection Management
        setAvailableConnections: (state, action) => {
            state.availableConnections = action.payload;
        },
        addSourceConnection: (state, action) => {
            const connection = action.payload;
            const connId = connection.connection_id || connection.id;
            if (!state.selectedSourceConnections.find(c => (c.connection_id || c.id) === connId)) {
                state.selectedSourceConnections.push(connection);
            }
        },
        removeSourceConnection: (state, action) => {
            const connectionId = action.payload;
            state.selectedSourceConnections = state.selectedSourceConnections.filter(
                c => (c.connection_id || c.id) !== connectionId
            );
            // Clean up related data
            delete state.availableTables[connectionId];
            delete state.selectedTables[connectionId];
            delete state.tableSearchTerms[connectionId];
            
            // Clean up table target mappings
            Object.keys(state.tableTargetMapping).forEach(key => {
                if (key.startsWith(`${connectionId}_`)) {
                    delete state.tableTargetMapping[key];
                }
            });
        },
        setSelectedTargetConnection: (state, action) => {
            state.selectedTargetConnection = action.payload;
        },
        addTargetConnection: (state, action) => {
            const connection = action.payload;
            const connId = connection.connection_id || connection.id;
            if (!state.selectedTargetConnections.find(c => (c.connection_id || c.id) === connId)) {
                state.selectedTargetConnections.push(connection);
            }
        },
        removeTargetConnection: (state, action) => {
            const connectionId = action.payload;
            state.selectedTargetConnections = state.selectedTargetConnections.filter(
                c => (c.connection_id || c.id) !== connectionId
            );
            // Clean up mappings that use this target
            Object.keys(state.tableTargetMapping).forEach(key => {
                if (state.tableTargetMapping[key]?.targetConnectionId === connectionId) {
                    delete state.tableTargetMapping[key];
                }
            });
        },
        setSourceSearchTerm: (state, action) => {
            state.sourceSearchTerm = action.payload;
        },
        setTargetSearchTerm: (state, action) => {
            state.targetSearchTerm = action.payload;
        },
        
        // Table Management
        setAvailableTables: (state, action) => {
            const { connectionId, tables } = action.payload;
            state.availableTables[connectionId] = tables;
        },
        toggleTableSelection: (state, action) => {
            const { connectionId, tableName } = action.payload;
            
            if (!state.selectedTables[connectionId]) {
                state.selectedTables[connectionId] = [];
            }
            
            const index = state.selectedTables[connectionId].indexOf(tableName);
            if (index > -1) {
                state.selectedTables[connectionId].splice(index, 1);
                // Remove target mapping when table is deselected
                const mappingKey = `${connectionId}_${tableName}`;
                delete state.tableTargetMapping[mappingKey];
            } else {
                state.selectedTables[connectionId].push(tableName);
            }
        },
        setTableSearchTerm: (state, action) => {
            const { connectionId, searchTerm } = action.payload;
            state.tableSearchTerms[connectionId] = searchTerm;
        },
        setFetchingTables: (state, action) => {
            const { connectionId, fetching } = action.payload;
            state.fetchingTables[connectionId] = fetching;
        },
        
        // Target Database Mapping
        setTableTargetMapping: (state, action) => {
            const { sourceConnectionId, tableName, targetConnectionId, targetDatabase, targetSchema } = action.payload;
            const key = `${sourceConnectionId}_${tableName}`;
            state.tableTargetMapping[key] = {
                targetConnectionId,
                targetDatabase: targetDatabase || null,
                targetSchema: targetSchema || null
            };
        },
        removeTableTargetMapping: (state, action) => {
            const { sourceConnectionId, tableName } = action.payload;
            const key = `${sourceConnectionId}_${tableName}`;
            delete state.tableTargetMapping[key];
        },
        
        // Configuration
        setNumberOfRows: (state, action) => {
            state.numberOfRows = action.payload;
        },
        setTableMetadata: (state, action) => {
            state.tableMetadata = action.payload;
        },
        setSampleData: (state, action) => {
            state.sampleData = action.payload;
        },
        setRelationships: (state, action) => {
            state.relationships = action.payload;
        },
        addRelationship: (state, action) => {
            state.relationships.push(action.payload);
        },
        updateRelationship: (state, action) => {
            const { index, relationship } = action.payload;
            state.relationships[index] = relationship;
        },
        removeRelationship: (state, action) => {
            state.relationships.splice(action.payload, 1);
        },
        
        // UI State
        setValidationError: (state, action) => {
            state.validationError = action.payload;
        },
        setIsLoading: (state, action) => {
            state.isLoading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        setStorageOption: (state, action) => {
            state.storageOption = action.payload;
        },
        setGenerationResults: (state, action) => {
            state.generationResults = action.payload;
        },
        
        // Configuration Panels
        toggleConnectionPanel: (state, action) => {
            const panel = action.payload;
            state.connectionConfiguration[panel] = !state.connectionConfiguration[panel];
        },
        
        // Clear/Reset
        clearAllSelections: (state) => {
            return {
                ...initialState,
                availableConnections: state.availableConnections
            };
        },
        resetToStep: (state, action) => {
            const step = action.payload;
            state.currentStep = step;
            state.completedSteps = state.completedSteps.filter(s => s < step);
            if (step === 1) {
                state.selectedSourceConnections = [];
                state.selectedTargetConnection = null;
                state.availableTables = {};
                state.selectedTables = {};
                state.tableMetadata = null;
                state.sampleData = null;
            } else if (step === 2) {
                state.selectedTables = {};
                state.tableMetadata = null;
                state.sampleData = null;
            }
        }
    }
});

export const {
    setCurrentStep,
    nextStep,
    previousStep,
    markStepCompleted,
    setAvailableConnections,
    addSourceConnection,
    removeSourceConnection,
    setSelectedTargetConnection,
    addTargetConnection,
    removeTargetConnection,
    setSourceSearchTerm,
    setTargetSearchTerm,
    setAvailableTables,
    toggleTableSelection,
    setTableSearchTerm,
    setFetchingTables,
    setTableTargetMapping,
    removeTableTargetMapping,
    setNumberOfRows,
    setTableMetadata,
    setSampleData,
    setRelationships,
    addRelationship,
    updateRelationship,
    removeRelationship,
    setValidationError,
    setIsLoading,
    setError,
    setStorageOption,
    setGenerationResults,
    toggleConnectionPanel,
    clearAllSelections,
    resetToStep
} = syntheticDataStepperSlice.actions;

export default syntheticDataStepperSlice.reducer;
