import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    currentStep: 1,
    completedSteps: [],
    sourceConnections: [],
    targetConnections: [],
    selectedSource: null,
    selectedTarget: null,
    sourceSearchTerm: '',
    targetSearchTerm: '',
    
    // Step 2: Table Selection
    sourceTables: [],
    targetTables: [],
    matchedTables: [],
    unmatchedSource: [],
    unmatchedTarget: [],
    selectedSourceTable: '',
    selectedTargetTable: '',
    selectedTablePairs: [],
    sourceTableSearch: '',
    targetTableSearch: '',
    showMatchedOnly: false, // Default to "All" view for manual table selection
    
    // NEW: Validation Configuration
    validationLevel: 'standard', // 'quick', 'standard', 'comprehensive'
    userColumnMappings: {}, // Per table pair: { "table1->table2": { "source_col": "target_col" } }
    
    // Step 3: Validation Results
    rowCountValidation: null,
    columnValidation: null,
    multiTableResults: [],
    sampleData: null,
    
    // Step 4: Advanced Validation Results (LLM-based)
    advancedValidationResults: [],
    advancedValidationLoading: false,
    
    // Loading states
    isLoading: false,
    validationLoading: false,
    sampleDataLoading: false,
    error: null,
    
    // Connection Configuration (right sidebar)
    connectionConfiguration: {
        sourceExpanded: false,
        targetExpanded: false,
        validationExpanded: false
    }
};

const validationStepperSlice = createSlice({
    name: 'validationStepper',
    initialState,
    reducers: {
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
        setSourceConnections: (state, action) => {
            state.sourceConnections = action.payload;
        },
        setTargetConnections: (state, action) => {
            state.targetConnections = action.payload;
        },
        setSelectedSource: (state, action) => {
            state.selectedSource = action.payload;
            // Reset table selections when source changes
            state.selectedTablePairs = [];
            state.selectedSourceTable = '';
            state.selectedTargetTable = '';
        },
        setSelectedTarget: (state, action) => {
            state.selectedTarget = action.payload;
            // Reset table selections when target changes
            state.selectedTablePairs = [];
            state.selectedSourceTable = '';
            state.selectedTargetTable = '';
        },
        setSourceSearchTerm: (state, action) => {
            state.sourceSearchTerm = action.payload;
        },
        setTargetSearchTerm: (state, action) => {
            state.targetSearchTerm = action.payload;
        },
        
        // Table Management
        setSourceTables: (state, action) => {
            state.sourceTables = action.payload;
        },
        setTargetTables: (state, action) => {
            state.targetTables = action.payload;
        },
        setMatchedTables: (state, action) => {
            state.matchedTables = action.payload;
            // Auto-select first matched table if available
            if (action.payload && action.payload.length > 0) {
                const firstMatch = action.payload[0];
                state.selectedSourceTable = firstMatch.source;
                state.selectedTargetTable = firstMatch.target;
            }
        },
        setUnmatchedSource: (state, action) => {
            state.unmatchedSource = action.payload;
        },
        setUnmatchedTarget: (state, action) => {
            state.unmatchedTarget = action.payload;
        },
        setSelectedSourceTable: (state, action) => {
            state.selectedSourceTable = action.payload;
        },
        setSelectedTargetTable: (state, action) => {
            state.selectedTargetTable = action.payload;
        },
        setSelectedTablePairs: (state, action) => {
            state.selectedTablePairs = action.payload;
        },
        toggleTablePairSelection: (state, action) => {
            const { source, target, match_type, confidence } = action.payload;
            const index = state.selectedTablePairs.findIndex(
                p => p.source === source && p.target === target
            );
            if (index > -1) {
                state.selectedTablePairs.splice(index, 1);
            } else {
                state.selectedTablePairs.push({ source, target, match_type, confidence });
            }
        },
        setSourceTableSearch: (state, action) => {
            state.sourceTableSearch = action.payload;
        },
        setTargetTableSearch: (state, action) => {
            state.targetTableSearch = action.payload;
        },
        setShowMatchedOnly: (state, action) => {
            state.showMatchedOnly = action.payload;
        },
        
        // Validation Results
        setRowCountValidation: (state, action) => {
            state.rowCountValidation = action.payload;
        },
        setColumnValidation: (state, action) => {
            state.columnValidation = action.payload;
        },
        setMultiTableResults: (state, action) => {
            state.multiTableResults = action.payload;
        },
        setSampleData: (state, action) => {
            state.sampleData = action.payload;
        },
        
        // Advanced Validation Results (Step 4)
        setAdvancedValidationResults: (state, action) => {
            state.advancedValidationResults = action.payload;
        },
        setAdvancedValidationLoading: (state, action) => {
            state.advancedValidationLoading = action.payload;
        },
        
        // Loading States
        setIsLoading: (state, action) => {
            state.isLoading = action.payload;
        },
        setValidationLoading: (state, action) => {
            state.validationLoading = action.payload;
        },
        setSampleDataLoading: (state, action) => {
            state.sampleDataLoading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        
        // Connection Configuration (right sidebar)
        setConnectionExpanded: (state, action) => {
            const { type, expanded } = action.payload;
            state.connectionConfiguration[`${type}Expanded`] = expanded;
        },
        
        // Reset
        clearAllSelections: (state) => {
            return { ...initialState, sourceConnections: state.sourceConnections, targetConnections: state.targetConnections };
        },
        resetValidationResults: (state) => {
            state.rowCountValidation = null;
            state.columnValidation = null;
            state.multiTableResults = [];
            state.sampleData = null;
            state.advancedValidationResults = [];
            state.advancedValidationLoading = false;
        },
        // NEW: Validation configuration actions
        setValidationLevel: (state, action) => {
            state.validationLevel = action.payload;
        },
        setUserColumnMappings: (state, action) => {
            // action.payload should be { tablePairKey: { "source_col": "target_col" } }
            state.userColumnMappings = {
                ...state.userColumnMappings,
                ...action.payload
            };
        },
        clearUserColumnMappings: (state) => {
            state.userColumnMappings = {};
        }
    }
});

export const {
    setCurrentStep,
    nextStep,
    previousStep,
    markStepCompleted,
    setSourceConnections,
    setTargetConnections,
    setSelectedSource,
    setSelectedTarget,
    setSourceSearchTerm,
    setTargetSearchTerm,
    setSourceTables,
    setTargetTables,
    setMatchedTables,
    setUnmatchedSource,
    setUnmatchedTarget,
    setSelectedSourceTable,
    setSelectedTargetTable,
    setSelectedTablePairs,
    toggleTablePairSelection,
    setSourceTableSearch,
    setTargetTableSearch,
    setShowMatchedOnly,
    setRowCountValidation,
    setColumnValidation,
    setMultiTableResults,
    setSampleData,
    setIsLoading,
    setValidationLoading,
    setSampleDataLoading,
    setError,
    setConnectionExpanded,
    clearAllSelections,
    resetValidationResults,
    setValidationLevel,
    setUserColumnMappings,
    clearUserColumnMappings,
    setAdvancedValidationResults,
    setAdvancedValidationLoading
} = validationStepperSlice.actions;

export default validationStepperSlice.reducer;
