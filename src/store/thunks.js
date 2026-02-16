import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import {
    setLoading,
    addMessage,
    setIsPasswordField,
    setInput,
    setLatestResponseData
} from './slices/data_ingestion/chatSlice';
import {
    setSourceConnection,
    updateSourceConnection,
    setCurrentSourceIndex,
    setTotalSources,
    setTargetConnection,
    setPipeline,
    setSchemaForSource,
    setTablesForSource,
    setAvailableSchemas,
    setAvailableTables,
    resetConnectionState
} from './slices/data_ingestion/connectionSlice';
import { API_URLs } from '@/lib/apis';



// Initialize chat conversation
export const initializeChat = createAsyncThunk(
    'chat/initialize',
    async (_, { dispatch }) => {
        dispatch(setLoading(true));
        try {
            const response = await axios.post(API_URLs.ingestion_chat, {
                message: '',
                history: [],
                user_email: 'admin@zensar.com',
                user_id: 1
            });

            const responseData = response.data;

            // Add the welcome message
            dispatch(addMessage({ role: 'assistant', content: responseData.response }));
            // update the response in the chat state
            dispatch(setLatestResponseData(responseData));

            // Handle special states that require UI changes
            if (responseData.password_field) {
                dispatch(setIsPasswordField(true));
            } else {
                dispatch(setIsPasswordField(false));
            }

            return responseData;
        } catch (error) {
            console.error('Error initializing chat:', error);
            dispatch(addMessage({
                role: 'assistant',
                content: 'Welcome to the Data Ingestion Assistant! I encountered an error connecting to the server. Please try again later.'
            }));
            throw error;
        } finally {
            dispatch(setLoading(false));
        }
    }
);

// Send a message to the chat API
// export const sendMessage = createAsyncThunk(
//     'chat/sendMessage',
//     async (messageText, { dispatch, getState }) => {
//         const state = getState();
//         // Use the provided messageText or the input from state
//         const inputText = messageText || state.chat.input;
//         const messages = state.chat.messages;
//         const isPasswordField = state.chat.isPasswordField;

//         dispatch(setLoading(true));

//         try {
//             // Convert messages to history format for API
//             const history = messages.map(msg => ({
//                 user: msg.role === 'user' ? msg.content : '',
//                 assistant: msg.role === 'assistant' ? msg.content : ''
//             }));

//             // Send message to API
//             const response = await axios.post(API_URLs.ingestion_chat, {
//                 message: inputText,
//                 history: history,
//                 user_email: "admin@zensar.com",
//                 user_id: 1,
//             });

//             // Handle response
//             const responseData = response.data;

//             // Add the user message to the chat (if not a password)
//             if (!isPasswordField) {
//                 dispatch(addMessage({ role: 'user', content: inputText }));
//             }

//             // Add the assistant response to the chat
//             if (responseData.response) {
//                 dispatch(addMessage({ role: 'assistant', content: responseData.response }));
//             }

//             // Clear the input field
//             dispatch(setInput(''));

//             // Update latest response data
//             dispatch(setLatestResponseData(responseData));

//             // Check if context has been reset for a new pipeline
//             if (responseData.context_reset) {
//                 // Reset all frontend state for a new pipeline
//                 dispatch(resetConnectionState());
//                 dispatch(setIsPasswordField(false));
//             } else {
//                 // Regular response handling
//                 // Check if it's a password field
//                 if (responseData.password_field) {
//                     dispatch(setIsPasswordField(true));
//                 } else {
//                     dispatch(setIsPasswordField(false));
//                 }

//                 // Update connection state based on context
//                 updateConnectionStateFromResponse(dispatch, responseData);
//             }

//             return responseData;
//         } catch (error) {
//             console.error('Error sending message:', error);
//             throw error;
//         } finally {
//             dispatch(setLoading(false));
//         }
//     }
// );

export const sendMessage = createAsyncThunk(
    'chat/sendMessage',
    async (inputText, { dispatch, getState }) => {
        const state = getState();
        const messages = state.chat.messages;
        const isPasswordField = state.chat.isPasswordField;
        const user = state.auth.user; // Get user from auth state

        dispatch(setLoading(true));

        try {
            // Convert messages to history format for API
            const history = messages.map(msg => ({
                user: msg.role === 'user' ? msg.content : '',
                assistant: msg.role === 'assistant' ? msg.content : ''
            }));

            // Send message to API with dynamic user data
            const response = await axios.post(API_URLs.ingestion_chat, {
                message: inputText,
                history: history,
                user_email: user?.email || "user@example.com", // Use dynamic email
                user_id: user?.id || 1, // Use dynamic user ID
            });

            // Handle response
            const responseData = response.data;

            // Add the user message to the chat (if not a password)
            if (!isPasswordField) {
                dispatch(addMessage({ role: 'user', content: inputText }));
            }

            // Add the assistant response to the chat
            if (responseData.response) {
                dispatch(addMessage({ role: 'assistant', content: responseData.response }));
            }

            // Clear the input field
            dispatch(setInput(''));

            // Update latest response data
            dispatch(setLatestResponseData(responseData));

            // Check if context has been reset for a new pipeline
            if (responseData.context_reset) {
                // Reset all frontend state for a new pipeline
                dispatch(resetConnectionState());
                dispatch(setIsPasswordField(false));
            } else {
                // Regular response handling
                // Check if it's a password field
                if (responseData.password_field) {
                    dispatch(setIsPasswordField(true));
                } else {
                    dispatch(setIsPasswordField(false));
                }

                // Update connection state based on context
                updateConnectionStateFromResponse(dispatch, responseData);
            }

            return responseData;
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        } finally {
            dispatch(setLoading(false));
        }
    }
);

// Helper function to update connection state from API response
// const updateConnectionStateFromResponse = (dispatch, responseData) => {
//     // Handle multi-source information
//     if (responseData.num_sources && responseData.num_sources > 0) {
//         dispatch(setTotalSources(responseData.num_sources));
//     }

//     if (responseData.current_source_index !== undefined) {
//         dispatch(setCurrentSourceIndex(responseData.current_source_index));
//     }

//     // Extract source connection information
//     if (responseData.source_connection) {
//         const sourceIndex = responseData.current_source_index || 0;

//         // Check if this is a new source or update to existing source
//         dispatch(updateSourceConnection({
//             index: sourceIndex,
//             connectionType: responseData.source_connection.type,
//             connected: responseData.source_connection.connected,
//             missingFields: responseData.source_connection.missing_fields || [],
//             details: responseData.source_connection.provided_fields || {}
//         }));
//     }

//     // Extract target connection information
//     if (responseData.target_connection) {
//         dispatch(setTargetConnection({
//             connectionType: responseData.target_connection.type,
//             connected: responseData.target_connection.connected,
//             missingFields: responseData.target_connection.missing_fields || [],
//             details: responseData.target_connection.provided_fields || {}
//         }));
//     }

//     // Update pipeline type
//     if (responseData.pipeline_type) {
//         dispatch(setPipeline({
//             type: responseData.pipeline_type
//         }));
//     }

//     // Update selected schema for current source
//     if (responseData.selected_schema) {
//         const sourceIndex = responseData.current_source_index || 0;
//         dispatch(setSchemaForSource({
//             sourceIndex: sourceIndex,
//             schema: responseData.selected_schema
//         }));
//     }

//     // Update selected tables for current source
//     if (responseData.selected_tables) {
//         const sourceIndex = responseData.current_source_index || 0;
//         dispatch(setTablesForSource({
//             sourceIndex: sourceIndex,
//             tables: responseData.selected_tables
//         }));
//     }

//     // Handle source_connections array if present (multi-source)
//     if (responseData.source_connections && Array.isArray(responseData.source_connections)) {
//         responseData.source_connections.forEach((conn, index) => {
//             if (conn) {
//                 dispatch(updateSourceConnection({
//                     index,
//                     connectionType: conn.type,
//                     connected: conn.connected || false,
//                     missingFields: conn.missing_fields || [],
//                     details: conn.provided_fields || {}
//                 }));
//             }
//         });
//     }

//     // Update schemas and tables if available
//     if (responseData.schemas) {
//         dispatch(setAvailableSchemas(responseData.schemas));
//     }

//     if (responseData.tables) {
//         dispatch(setAvailableTables(responseData.tables));
//     }

//     // Update pipeline ready status
//     if (responseData.pipeline_ready !== undefined) {
//         dispatch(setPipeline({
//             ready: responseData.pipeline_ready
//         }));
//     }

//     // Multi-source pipeline indicator
//     if (responseData.multi_source !== undefined) {
//         dispatch(setPipeline({
//             isMultiSource: responseData.multi_source
//         }));
//     }

//     // Pipeline status and results
//     if (responseData.pipeline_status) {
//         dispatch(setPipeline({
//             status: responseData.pipeline_status
//         }));
//     }

//     if (responseData.pipeline_results) {
//         dispatch(setPipeline({
//             results: responseData.pipeline_results
//         }));
//     }
// };

const updateConnectionStateFromResponse = (dispatch, responseData) => {
    // Handle multi-source information
    if (responseData.num_sources && responseData.num_sources > 0) {
        dispatch(setTotalSources(responseData.num_sources));
    }

    // Handle current source information
    if (responseData.current_source !== undefined) {
        dispatch(setCurrentSource(responseData.current_source));
    }

    // Handle connection status updates
    if (responseData.connection_status) {
        dispatch(setConnectionStatus(responseData.connection_status));
    }

    // Handle step progression
    if (responseData.step) {
        dispatch(setCurrentStep(responseData.step));
    }

    // Handle connection details
    if (responseData.connection_details) {
        dispatch(setConnectionDetails(responseData.connection_details));
    }
};

// Reset pipeline state
export const resetPipeline = () => (dispatch) => {
    dispatch(resetConnectionState());
};

// Handle schema selection
export const handleSchemaSelection = (schema) => (dispatch, getState) => {
    dispatch(setInput(schema));
    dispatch(sendMessage(schema));
};

// Handle table selection
export const handleTableSelection = (tables) => (dispatch, getState) => {
    try {
        // Ensure tables is a simple array of strings
        let tablesList;

        if (Array.isArray(tables)) {
            tablesList = tables.join(', ');
        } else if (typeof tables === 'string') {
            tablesList = tables;
        } else if (tables && typeof tables === 'object' && tables.type === 'click') {
            // This is a React synthetic event, get selected tables from state instead
            const state = getState();
            tablesList = state.connection.selectedTables.join(', ');
        } else {
            tablesList = '';
        }

        // Set the input to a string value (not an event object)
        dispatch(setInput(tablesList));

        // Send the message with the string value
        if (tablesList) {
            // We need to pass just the string, not the event
            dispatch(sendMessage(tablesList));
        }
    } catch (error) {
        console.error('Error in handleTableSelection:', error);
    }
};

// Switch between sources in multi-source pipeline
export const switchSourceContext = (sourceIndex) => (dispatch, getState) => {
    dispatch(setCurrentSourceIndex(sourceIndex));

    // Notify backend about source switch
    dispatch(sendMessage(`switch to source ${sourceIndex + 1}`));
};

// Update available schemas
export const updateAvailableSchemas = (schemas) => (dispatch) => {
    dispatch(setAvailableSchemas(schemas));
};

// Update available tables
export const updateAvailableTables = (tables) => (dispatch) => {
    dispatch(setAvailableTables(tables));
};

export const updateAllSources = (sources) => (dispatch) => {
    sources.forEach((source, index) => {
        // Update each source in the state
        dispatch(updateSourceAtIndex({
            index: source.index,
            connectionType: source.connection_type,
            connected: source.connected,
            missingFields: source.missing_fields || [],
            details: source.provided_fields || {},
            schema: source.schema || "",
            tables: source.tables || []
        }));
    });
};

export const setSourcesCount = (numSources) => (dispatch) => {
    dispatch(setTotalSources(numSources));
};