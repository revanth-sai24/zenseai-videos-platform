import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    messages: [],
    input: '',
    loading: false,
    isPasswordField: false,
    // Additional state properties can be added here if needed
    latestResponseData: null,
};

export const chatSlice = createSlice({
    name: 'chat',
    initialState,
    reducers: {
        setInput: (state, action) => {
            state.input = action.payload;
        },
        addMessage: (state, action) => {
            state.messages.push(action.payload);
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setIsPasswordField: (state, action) => {
            state.isPasswordField = action.payload;
        },
        setLatestResponseData: (state, action) => {
            state.latestResponseData = action.payload;
        },
        clearMessages: (state) => {
      state.messages = [];
    },
    },
});

export const { setInput, addMessage, setLoading, setIsPasswordField, setLatestResponseData ,clearMessages  } = chatSlice.actions;

export const selectMessages = (state) => state.chat.messages;
export const selectInput = (state) => state.chat.input;
export const selectLoading = (state) => state.chat.loading;
export const selectIsPasswordField = (state) => state.chat.isPasswordField;
export const selectLatestResponseData = (state) => state.chat.latestResponseData;

export default chatSlice.reducer;
