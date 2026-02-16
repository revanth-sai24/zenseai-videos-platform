import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { combineReducers } from '@reduxjs/toolkit';

// Import slices
import authSlice from './slices/authSlice';
import connectionsSlice from './slices/connectionsSlice';
import featuresSlice from './slices/featuresSlice';
import uiSlice from './slices/uiSlice';
import dashboardSlice from './slices/dashboardSlice';
import kcSlice from './slices/kcSlice'; // Add KC slice
import tmSlice from './slices/tmSlice'; // Add TM slice
import metadataSlice from './slices/metadataSlice'; // Add metadata slice
import dataExportSlice from './slices/dataExportSlice'; // Add data export slice
import syntheticDataStepperSlice from './slices/syntheticDataStepperSlice'; // Add synthetic data stepper slice
import validationStepperSlice from './slices/pipeline_validation/validationStepperSlice'; // Add pipeline validation stepper slice

// data ingestion reducers
import chatReducer from './slices/data_ingestion/chatSlice';
import connectionReducer from './slices/data_ingestion/connectionSlice';
import stepperReducer from './slices/data_ingestion/stepperSlice'; // Add stepper slice
import modelIQReducer from './slices/modelSlice'; // Add this import

// data profiling reducers
import dataProfilingReducer from './slices/data_profiling/dataProfilingSlice';

// data quality reducers
import businessRulesReducer from './slices/businessRulesSlice'; // Add business rules slice
import historyFlowAgentReducer from './slices/historyFlowAgentSlice'; // Add history flow agent slice

const persistConfig = {
    key: 'root',
    storage,
    whitelist: ['auth'], // Only persist auth state
};

const rootReducer = combineReducers({
    auth: authSlice,
    connections: connectionsSlice,
    features: featuresSlice,
    ui: uiSlice,
    dashboard: dashboardSlice,
    kc: kcSlice, // Add KC slice
    tm: tmSlice, // Add TM slice
    metadata: metadataSlice, // Add metadata slice
    dataExport: dataExportSlice, // Add data export slice
    syntheticDataStepper: syntheticDataStepperSlice, // Add synthetic data stepper slice
    validationStepper: validationStepperSlice, // Add pipeline validation stepper slice

    // data-ingestion reducers
    chat: chatReducer,
    connection: connectionReducer,
    stepper: stepperReducer, // Add stepper reducer
    modelIQ: modelIQReducer, // Add this line

    // data-profiling reducers
    dataProfiling: dataProfilingReducer,
    
    // data-quality reducers
    businessRules: businessRulesReducer, // Add business rules reducer

    historyFlowAgent: historyFlowAgentReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [
                    'persist/PERSIST',
                    'persist/REHYDRATE',
                    'persist/REGISTER',
                    'persist/PURGE',
                    'persist/FLUSH',
                    'persist/PAUSE',
                    
                ],
                ignoredPaths: [
                    
                ],
            },
        }),
    devTools: process.env.NODE_ENV !== 'production',
});

export const persistor = persistStore(store);

// For TypeScript users, uncomment these lines in a .ts or .tsx file:
// export type RootState = ReturnType<typeof store.getState>;
// export type AppDispatch = typeof store.dispatch;