
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    sources: [{
        connected: false,
        connectionType: null,
        details: {},
        missingFields: [],
    }],  // Array of source connections
    currentSourceIndex: 0,  // Track which source is being configured
    totalSources: 1, // Total number of sources for the pipeline
    target: {
        connected: false,
        connectionType: null,
        details: {},
        missingFields: [],
    },
    pipeline: {
        type: null,
        schemas: {},  // Object with source index as key, schema as value
        tables: {},   // Object with source index as key, array of tables as value
        ready: false,
        status: null,
        results: null,
        completed_at: null,
        summary: null,
        isMultiSource: false
    },
    availableSchemas: [],
    availableTables: [],
    selectedTables: [],
    currentTab: 0,
};

export const connectionSlice = createSlice({
    name: 'connection',
    initialState,
    reducers: {
        addSourceConnection: (state, action) => {
            state.sources.push({
                connected: false,
                connectionType: null,
                details: {},
                missingFields: [],
                ...action.payload
            });
        },
        updateSourceConnection: (state, action) => {
            const { index, ...data } = action.payload;
            if (index >= 0 && index < state.sources.length) {
                state.sources[index] = { ...state.sources[index], ...data };
            }
        },
        // For backward compatibility with existing code
        setSourceConnection: (state, action) => {
            // Update the source at current index
            if (state.currentSourceIndex < state.sources.length) {
                state.sources[state.currentSourceIndex] = {
                    ...state.sources[state.currentSourceIndex],
                    ...action.payload
                };
            }
        },
        setCurrentSourceIndex: (state, action) => {
            state.currentSourceIndex = action.payload;
        },
        setTotalSources: (state, action) => {
            state.totalSources = action.payload;
            // Initialize sources array if needed
            if (state.sources.length < action.payload) {
                const additionalSources = action.payload - state.sources.length;
                for (let i = 0; i < additionalSources; i++) {
                    state.sources.push({
                        connected: false,
                        connectionType: null,
                        details: {},
                        missingFields: []
                    });
                }
            }
            state.pipeline.isMultiSource = action.payload > 1;
        },
        setTargetConnection: (state, action) => {
            state.target = { ...state.target, ...action.payload };
        },
        setPipeline: (state, action) => {
            state.pipeline = { ...state.pipeline, ...action.payload };

            // For backward compatibility - map schema and tables to schemas and tables objects
            if (action.payload.schema) {
                if (!state.pipeline.schemas) {
                    state.pipeline.schemas = {};
                }
                state.pipeline.schemas[state.currentSourceIndex] = action.payload.schema;
            }

            if (action.payload.tables) {
                if (!state.pipeline.tables) {
                    state.pipeline.tables = {};
                }
                // Create a new array instead of modifying the existing one
                state.pipeline.tables[state.currentSourceIndex] = Array.isArray(action.payload.tables)
                    ? [...action.payload.tables]
                    : action.payload.tables;
            }
        },
        setSchemaForSource: (state, action) => {
            const { sourceIndex, schema } = action.payload;
            if (!state.pipeline.schemas) {
                state.pipeline.schemas = {};
            }
            state.pipeline.schemas[sourceIndex] = schema;
        },
        setTablesForSource: (state, action) => {
            const { sourceIndex, tables } = action.payload;
            if (!state.pipeline.tables) {
                state.pipeline.tables = {};
            }
            state.pipeline.tables[sourceIndex] = tables;
        },
        setAvailableSchemas: (state, action) => {
            state.availableSchemas = action.payload;
        },
        setAvailableTables: (state, action) => {
            state.availableTables = action.payload;
        },
        addSelectedTable: (state, action) => {
            if (!state.selectedTables.includes(action.payload)) {
                state.selectedTables.push(action.payload);
            }
        },
        removeSelectedTable: (state, action) => {
            state.selectedTables = state.selectedTables.filter(
                table => table !== action.payload
            );
        },
        setCurrentTab: (state, action) => {
            state.currentTab = action.payload;
        },
        resetConnectionState: (state) => {
            return initialState;
        },

        updateSourceAtIndex: (state, action) => {
            const { index, connectionType, connected, missingFields, details, schema, tables } = action.payload;

            // Ensure sources array is initialized
            if (!state.sources) state.sources = [];

            // Ensure there's space in the array for this source
            while (state.sources.length <= index) {
                state.sources.push({
                    connectionType: "",
                    connected: false,
                    missingFields: [],
                    details: {},
                });
            }

            // Update the source
            state.sources[index] = {
                ...state.sources[index],
                connectionType: connectionType || state.sources[index].connectionType,
                connected: connected !== undefined ? connected : state.sources[index].connected,
                missingFields: missingFields || state.sources[index].missingFields,
                details: details || state.sources[index].details,
            };

            // Update schema and tables if provided
            if (schema) {
                if (!state.schemas) state.schemas = {};
                state.schemas[index] = schema;
            }

            if (tables && tables.length > 0) {
                if (!state.tables) state.tables = {};
                state.tables[index] = tables;
            }
        }
    },
});

export const {
    addSourceConnection,
    updateSourceConnection,
    setSourceConnection,
    setCurrentSourceIndex,
    setTotalSources,
    setTargetConnection,
    setPipeline,
    setSchemaForSource,
    setTablesForSource,
    setAvailableSchemas,
    setAvailableTables,
    addSelectedTable,
    removeSelectedTable,
    setCurrentTab,
    resetConnectionState,
    updateSourceAtIndex
} = connectionSlice.actions;

// Selectors
export const selectSources = (state) => state.connection.sources;
export const selectCurrentSourceIndex = (state) => state.connection.currentSourceIndex;
export const selectTotalSources = (state) => state.connection.totalSources;
export const selectCurrentSource = (state) => {
    const idx = state.connection.currentSourceIndex;
    return idx < state.connection.sources.length ? state.connection.sources[idx] : null;
};
// For backward compatibility
export const selectSourceConnection = (state) => {
    const idx = state.connection.currentSourceIndex;
    return idx < state.connection.sources.length ? state.connection.sources[idx] : state.connection.sources[0];
};
export const selectTargetConnection = (state) => state.connection.target;
export const selectPipeline = (state) => state.connection.pipeline;
export const selectAvailableSchemas = (state) => state.connection.availableSchemas;
export const selectAvailableTables = (state) => state.connection.availableTables;
export const selectSelectedTables = (state) => state.connection.selectedTables;
export const selectCurrentTab = (state) => state.connection.currentTab;


export default connectionSlice.reducer;