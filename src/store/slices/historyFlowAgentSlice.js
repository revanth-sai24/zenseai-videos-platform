import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    currentStep: 1,
    completedSteps: [],
    sourceConnections: [],
    targetConnections: [],
    selectedSource: null,
    selectedTarget: null,
    sourceTables: {},
    targetTables: {},
    selectedTables: [],
    selectedSourceTable: null,
    selectedTargetTable: null,
    tableSearchTerm: '',
    sourceSearchTerm: '',
    targetSearchTerm: '',
    validationError: '',
    mappings: {},
    sourceData: null,
    targetData: null,
    sourceSchema: null,
    targetSchema: null,
    loadingSource: false,
    loadingTarget: false,
    loadingMapping: false,
    loadingSave: false,
    showSourceModal: false,
    showTargetModal: false,
    showMappingModal: false,
    connectionConfiguration: {
        sourceExpanded: false,
        targetExpanded: false,
        pipelineExpanded: false,
        mappingExpanded: false
    },
    // Preserve last successful configuration for display
    lastConfiguration: {
        source: null,
        target: null,
        tables: [],
        mappings: {},
        validation: null
    },
    isLoading: false,
    error: null
};

const historyFlowAgentSlice = createSlice({
    name: 'historyFlowAgent',
    initialState,
    reducers: {
        setCurrentStep: (state, action) => {
            state.currentStep = action.payload;
        },
        nextStep: (state) => {
            if (state.currentStep < 5) {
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
        setSelectedSource: (state, action) => {
            state.selectedSource = action.payload;
            state.selectedSourceTable = null;
            state.selectedTargetTable = null;
            state.mappings = {};
        },
        setSelectedTarget: (state, action) => {
            state.selectedTarget = action.payload;
            state.selectedSourceTable = null;
            state.selectedTargetTable = null;
            state.mappings = {};
        },
        setSelectedTables: (state, action) => {
            state.selectedTables = action.payload;
        },
        toggleTableSelection: (state, action) => {
            const tableId = action.payload;
            const index = state.selectedTables.indexOf(tableId);
            if (index > -1) {
                state.selectedTables.splice(index, 1);
            } else {
                state.selectedTables.push(tableId);
            }
        },
        setSelectedSourceTable: (state, action) => {
            state.selectedSourceTable = action.payload;
        },
        setSelectedTargetTable: (state, action) => {
            state.selectedTargetTable = action.payload;
        },
        setTableSearchTerm: (state, action) => {
            state.tableSearchTerm = action.payload;
        },
        setSourceSearchTerm: (state, action) => {
            state.sourceSearchTerm = action.payload;
        },
        setTargetSearchTerm: (state, action) => {
            state.targetSearchTerm = action.payload;
        },
        setValidationError: (state, action) => {
            state.validationError = action.payload;
        },
        setMappings: (state, action) => {
            state.mappings = action.payload;
        },
        updateMapping: (state, action) => {
            const { targetField, expression } = action.payload;
            if (state.mappings[targetField]) {
                state.mappings[targetField].expression = expression;
            } else {
                // If mapping doesn't exist, create it with default values
                state.mappings[targetField] = {
                    expression,
                    source_field: '',
                    explanation: 'Manually updated mapping'
                };
            }
        },
        setSourceData: (state, action) => {
            state.sourceData = action.payload;
        },
        setTargetData: (state, action) => {
            state.targetData = action.payload;
        },
        setSourceSchema: (state, action) => {
            state.sourceSchema = action.payload;
        },
        setTargetSchema: (state, action) => {
            state.targetSchema = action.payload;
        },
        setLoadingSource: (state, action) => {
            state.loadingSource = action.payload;
        },
        setLoadingTarget: (state, action) => {
            state.loadingTarget = action.payload;
        },
        setLoadingMapping: (state, action) => {
            state.loadingMapping = action.payload;
        },
        setLoadingSave: (state, action) => {
            state.loadingSave = action.payload;
        },
        setShowSourceModal: (state, action) => {
            state.showSourceModal = action.payload;
        },
        setShowTargetModal: (state, action) => {
            state.showTargetModal = action.payload;
        },
        setShowMappingModal: (state, action) => {
            state.showMappingModal = action.payload;
        },
        setConnectionExpanded: (state, action) => {
            const { type, expanded } = action.payload;
            state.connectionConfiguration[`${type}Expanded`] = expanded;
        },
        clearAllSelections: (state) => {
            state.selectedSource = null;
            state.selectedTarget = null;
            state.selectedSourceTable = null;
            state.selectedTargetTable = null;
            state.mappings = {};
            state.sourceData = null;
            state.targetData = null;
            state.sourceSchema = null;
            state.targetSchema = null;
            state.sourceSearchTerm = '';
            state.targetSearchTerm = '';
            state.tableSearchTerm = '';
            state.validationError = '';
            state.currentStep = 1;
            state.completedSteps = [];
            state.connectionConfiguration = {
                sourceExpanded: false,
                targetExpanded: false,
                pipelineExpanded: false,
                mappingExpanded: false
            };
            state.lastConfiguration = {
                source: null,
                target: null,
                tables: [],
                mappings: {},
                validation: null
            };
        },
        setSourceConnections: (state, action) => {
            state.sourceConnections = action.payload;
        },
        setTargetConnections: (state, action) => {
            state.targetConnections = action.payload;
        },
        updateSourceTables: (state, action) => {
            const { sourceId, tables } = action.payload;
            state.sourceTables[sourceId] = tables;
        },
        updateTargetTables: (state, action) => {
            const { targetId, tables } = action.payload;
            state.targetTables[targetId] = tables;
        },
        markStepCompleted: (state, action) => {
            const step = action.payload;
            if (!state.completedSteps.includes(step)) {
                state.completedSteps.push(step);
            }
        },
        setLoading: (state, action) => {
            state.isLoading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        }
    }
});

export const {
    setCurrentStep,
    nextStep,
    previousStep,
    setSelectedSource,
    setSelectedTarget,
    setSelectedTables,
    toggleTableSelection,
    setSelectedSourceTable,
    setSelectedTargetTable,
    setTableSearchTerm,
    setSourceSearchTerm,
    setTargetSearchTerm,
    setValidationError,
    setMappings,
    updateMapping,
    setSourceData,
    setTargetData,
    setSourceSchema,
    setTargetSchema,
    setLoadingSource,
    setLoadingTarget,
    setLoadingMapping,
    setLoadingSave,
    setShowSourceModal,
    setShowTargetModal,
    setShowMappingModal,
    setConnectionExpanded,
    clearAllSelections,
    setSourceConnections,
    setTargetConnections,
    updateSourceTables,
    updateTargetTables,
    markStepCompleted,
    setLoading,
    setError
} = historyFlowAgentSlice.actions;

export default historyFlowAgentSlice.reducer;
