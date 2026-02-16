import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
    name: 'ui',
    initialState: {
        sidebarCollapsed: false,
        showGridMenu: false,
        notifications: [],
        modals: {
            createConnection: false,
            editConnection: false,
            deleteConfirmation: false,
        },
        loading: {
            global: false,
            connections: false,
            features: false,
        },
        toast: {
            message: '',
            type: 'info', // info, success, warning, error
            isVisible: false,
        },
    },
    reducers: {
        toggleSidebar: (state) => {
            state.sidebarCollapsed = !state.sidebarCollapsed;
        },
        setSidebarCollapsed: (state, action) => {
            state.sidebarCollapsed = action.payload;
        },
        toggleGridMenu: (state) => {
            state.showGridMenu = !state.showGridMenu;
        },
        setGridMenu: (state, action) => {
            state.showGridMenu = action.payload;
        },
        openModal: (state, action) => {
            state.modals[action.payload] = true;
        },
        closeModal: (state, action) => {
            state.modals[action.payload] = false;
        },
        closeAllModals: (state) => {
            Object.keys(state.modals).forEach(modal => {
                state.modals[modal] = false;
            });
        },
        setLoading: (state, action) => {
            const { key, value } = action.payload;
            state.loading[key] = value;
        },
        showToast: (state, action) => {
            state.toast = {
                message: action.payload.message,
                type: action.payload.type || 'info',
                isVisible: true,
            };
        },
        hideToast: (state) => {
            state.toast.isVisible = false;
        },
        addNotification: (state, action) => {
            state.notifications.push({
                id: Date.now(),
                ...action.payload,
                timestamp: new Date().toISOString(),
            });
        },
        removeNotification: (state, action) => {
            state.notifications = state.notifications.filter(
                notification => notification.id !== action.payload
            );
        },
        clearNotifications: (state) => {
            state.notifications = [];
        },
    },
});

export const {
    toggleSidebar,
    setSidebarCollapsed,
    toggleGridMenu,
    setGridMenu,
    openModal,
    closeModal,
    closeAllModals,
    setLoading,
    showToast,
    hideToast,
    addNotification,
    removeNotification,
    clearNotifications,
} = uiSlice.actions;

export default uiSlice.reducer;
