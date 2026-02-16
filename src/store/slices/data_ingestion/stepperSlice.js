import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    currentStep: 1,
    completedSteps: [],
    sourceConnections: [], // Remove dummy data - will be populated from API
    targetConnections: [], // Remove dummy data - will be populated from API
    selectedSource: null,
    selectedTarget: null,
    sourceTables: {}, // Remove dummy data - will be populated from API
    selectedTables: [],
    tableSearchTerm: '',
    sourceSearchTerm: '',
    targetSearchTerm: '',
    validationError: '',
    pipeline: {
        type: null,
        schema: null
    },
    mddConfiguration: {
        isConfigured: false,
        projectName: '',
        solutionName: '',
        watermarkDate: '',
        selectedDatabase: '',
        showConfigForm: false,
        showSuccessDialog: false,
        downloadStarted: false,
        isFormValid: false,
        configureMddClicked: false,
        databaseSearchTerm: '',
        configForm: {
            projectName: '',
            solutionName: '',
            watermarkDate: new Date().toISOString().split('T')[0],
            selectedDatabase: ''
        }
    },
    connectionConfiguration: {
        sourceExpanded: false,
        targetExpanded: false,
        pipelineExpanded: false,
        mddExpanded: false
    },
    // Preserve last successful configuration for display in right sidebar
    lastConfiguration: {
        source: null,
        target: null,
        tables: [],
        pipeline: null,
        mdd: null
    },
    isLoading: false,
    error: null
};

const stepperSlice = createSlice({
    name: 'stepper',
    initialState,
    reducers: {
        setCurrentStep: (state, action) => {
            state.currentStep = action.payload;
            // Reset configureMddClicked flag when navigating back to step 2
            if (action.payload === 2) {
                state.mddConfiguration.configureMddClicked = false;
            }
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
                // Reset configureMddClicked flag when going back to step 2
                if (state.currentStep === 2) {
                    state.mddConfiguration.configureMddClicked = false;
                }
            }
        },
        setSelectedSource: (state, action) => {
            state.selectedSource = action.payload;
            state.selectedTables = []; // Reset selected tables when source changes

            // Update MDD configuration form with new source database ONLY if no database has been explicitly selected yet
            if (action.payload && !state.mddConfiguration.selectedDatabase) {
                state.mddConfiguration.configForm.selectedDatabase = action.payload.name;
            }

            // Update pipeline type dynamically
            if (action.payload && state.selectedTarget) {
                state.pipeline.type = `${action.payload.type}_TO_${state.selectedTarget.type}`;
                state.pipeline.schema = action.payload.database || action.payload.name?.split('_').slice(-1)[0] || null;
            } else {
                state.pipeline.type = null;
                state.pipeline.schema = null;
            }
        },
        setSelectedTarget: (state, action) => {
            state.selectedTarget = action.payload;

            // Update pipeline type dynamically
            if (state.selectedSource && action.payload) {
                state.pipeline.type = `${state.selectedSource.type}_TO_${action.payload.type}`;
                state.pipeline.schema = state.selectedSource.database || state.selectedSource.name?.split('_').slice(-1)[0] || null;
            } else {
                state.pipeline.type = null;
                state.pipeline.schema = null;
            }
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
        setMddConfiguration: (state, action) => {
            state.mddConfiguration = {
                ...state.mddConfiguration,
                ...action.payload
            };
        },
        setMddConfigForm: (state, action) => {
            state.mddConfiguration.configForm = {
                ...state.mddConfiguration.configForm,
                ...action.payload
            };
            // Calculate form validity
            const form = state.mddConfiguration.configForm;
            state.mddConfiguration.isFormValid = !!(
                form.projectName?.trim() &&
                form.solutionName?.trim() &&
                form.watermarkDate
            );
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
        setMddShowConfigForm: (state, action) => {
            state.mddConfiguration.showConfigForm = action.payload;
        },
        setMddShowSuccessDialog: (state, action) => {
            state.mddConfiguration.showSuccessDialog = action.payload;
        },
        setMddDownloadStarted: (state, action) => {
            state.mddConfiguration.downloadStarted = action.payload;
        },
        setMddConfigureMddClicked: (state, action) => {
            state.mddConfiguration.configureMddClicked = action.payload;
        },
        configureMdd: (state, action) => {
            const selectedDb = action.payload.selectedDatabase || state.mddConfiguration.configForm.selectedDatabase;
            state.mddConfiguration = {
                ...state.mddConfiguration,
                ...action.payload,
                isConfigured: true,
                showConfigForm: false,
                showSuccessDialog: true,
                // Ensure selectedDatabase is always stored as a string (name only)
                selectedDatabase: typeof selectedDb === 'object' ? selectedDb.name : selectedDb
            };

            // Update lastConfiguration with current complete configuration
            state.lastConfiguration = {
                source: state.selectedSource,
                target: state.selectedTarget,
                tables: [...state.selectedTables],
                pipeline: { ...state.pipeline },
                mdd: {
                    isConfigured: true,
                    selectedDatabase: typeof selectedDb === 'object' ? selectedDb.name : selectedDb,
                    projectName: action.payload.projectName || state.mddConfiguration.configForm.projectName,
                    solutionName: action.payload.solutionName || state.mddConfiguration.configForm.solutionName,
                    watermarkDate: action.payload.watermarkDate || state.mddConfiguration.configForm.watermarkDate,
                    configuredAt: action.payload.configuredAt
                }
            };
        },
        setConnectionExpanded: (state, action) => {
            const { type, expanded } = action.payload;
            state.connectionConfiguration[`${type}Expanded`] = expanded;
        },
        clearAllSelections: (state) => {
            // Clear step 1 selections (but keep connection data for localStorage persistence)
            state.selectedSource = null;
            state.selectedTarget = null;
            state.sourceSearchTerm = '';
            state.targetSearchTerm = '';
            state.validationError = '';

            // DON'T clear sourceConnections and targetConnections - they should persist from localStorage

            // Clear step 2 selections
            state.selectedTables = [];
            state.tableSearchTerm = '';

            // Clear MDD configuration completely
            state.mddConfiguration = {
                isConfigured: false,
                projectName: '',
                solutionName: '',
                watermarkDate: '',
                selectedDatabase: '',
                showConfigForm: false,
                showSuccessDialog: false,
                downloadStarted: false,
                isFormValid: false,
                configureMddClicked: false,
                databaseSearchTerm: '',
                configForm: {
                    projectName: '',
                    solutionName: '',
                    watermarkDate: new Date().toISOString().split('T')[0],
                    selectedDatabase: ''
                }
            };

            // Reset pipeline configuration
            state.pipeline = {
                type: null,
                schema: null
            };

            // Reset stepper to step 1
            state.currentStep = 1;
            state.completedSteps = [];

            // Clear connection configuration (right sidebar)
            state.connectionConfiguration = {
                sourceExpanded: false,
                targetExpanded: false,
                pipelineExpanded: false,
                mddExpanded: false
            };

            // Clear connection results
            state.connectionResults = null;

            // Clear last configuration data to ensure connection configuration is completely cleared
            state.lastConfiguration = {
                source: null,
                target: null,
                tables: [],
                pipeline: null,
                mdd: null
            };
        },
        clearConnectionData: (state) => {
            // Clear connection data only (used when explicitly refreshing)
            state.sourceConnections = [];
            state.targetConnections = [];
            state.selectedSource = null;
            state.selectedTarget = null;
        },
        resetStepper: (state) => {
            return { ...initialState };
        },
        setLoading: (state, action) => {
            state.isLoading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        markStepCompleted: (state, action) => {
            const step = action.payload;
            if (!state.completedSteps.includes(step)) {
                state.completedSteps.push(step);
            }
        },
        setMddSelectedDatabase: (state, action) => {
            state.mddConfiguration.selectedDatabase = action.payload;
        },
        setMddDatabaseSearchTerm: (state, action) => {
            state.mddConfiguration.databaseSearchTerm = action.payload;
        },
        // New actions for API integration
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
        setConnectionResults: (state, action) => {
            const { sourceConnection, targetConnection } = action.payload;

            // Update source connection with db_id and other details
            if (sourceConnection && state.selectedSource) {
                state.selectedSource = {
                    ...state.selectedSource,
                    db_id: sourceConnection.db_id,
                    schemas: sourceConnection.schemas || [],
                    selected_schema: sourceConnection.selected_schema,
                    tables: sourceConnection.tables || []
                };

                // Update source tables in the lookup
                if (sourceConnection.tables) {
                    state.sourceTables[state.selectedSource.id] = sourceConnection.tables;
                }
            }

            // Update target connection with db_id
            if (targetConnection && state.selectedTarget) {
                state.selectedTarget = {
                    ...state.selectedTarget,
                    db_id: targetConnection.db_id
                };
            }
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
    setTableSearchTerm,
    setSourceSearchTerm,
    setTargetSearchTerm,
    setValidationError,
    setMddConfiguration,
    setMddConfigForm,
    setMddShowConfigForm,
    setMddShowSuccessDialog,
    setMddDownloadStarted,
    setMddConfigureMddClicked,
    configureMdd,
    setConnectionExpanded,
    clearAllSelections,
    clearConnectionData,
    resetStepper,
    setLoading,
    setError,
    markStepCompleted,
    setMddSelectedDatabase,
    setMddDatabaseSearchTerm,
    // New exports
    setSourceConnections,
    setTargetConnections,
    updateSourceTables,
    setConnectionResults
} = stepperSlice.actions;

export default stepperSlice.reducer;