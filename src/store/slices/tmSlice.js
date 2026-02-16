import { createSlice } from '@reduxjs/toolkit';

// Initial state
const initialState = {
    // Source Selection
    selectedSource: '',
    selectedModel: 'Azure',

    // Repository Data
    repoContents: null,
    selectedRepo: null,
    selectedOwner: null,
    folderContents: null,
    currentFolderPath: '',
    availableRepos: [],

    // File Selection
    selectedFiles: [],
    selectAll: false,

    // UI States
    showFileExplorer: false,
    fileExplorerLoading: false,
    folderLoading: false,

    // Document Generation
    selectedDocType: '',
    targetLanguage: '',
    modifiedPrompt: '',
    modifiedPromptContent: '',
    savedPrompts: {},

    // Loading states
    loading: false,
    error: null,

    // Processed Files Table States
    processedFilesSearchTerm: '',
    processedFilesStatusFilter: 'all',
    processedFilesPagination: {
        page: 0,
        pageSize: 10
    },

    // Snackbar
    snackbar: {
        open: false,
        message: '',
        severity: 'info'
    },

    // Recent uploads table states
    recentUploadsLastDeletedId: null,
    recentUploadsSearchTerm: '',
    recentUploadsStatusFilter: 'all',
    recentUploadsDeleteModal: {
        open: false,
        fileId: null
    },

    // Dashboard chart data
    distributionChartData: null,
    weeklyChartData: null,
    statisticsData: null,

    // Pending uploads array
    pendingUploads: []
};

// Create slice
const tmSlice = createSlice({
    name: 'tm',
    initialState,
    reducers: {
        // Source Selection Actions
        setSelectedSource: (state, action) => {
            state.selectedSource = action.payload;
            // Reset dependent state when source changes
            state.selectedRepo = null;
            state.selectedOwner = null;
            state.availableRepos = [];
            state.showFileExplorer = false;
            state.selectedFiles = [];
            state.folderContents = null;
            state.currentFolderPath = '';
            // Clear selected status pending uploads when source changes
            state.pendingUploads = state.pendingUploads.filter(upload => upload.status !== 'selected');
        },

        setSelectedModel: (state, action) => {
            state.selectedModel = action.payload;
        },

        // Repository Actions
        setAvailableRepos: (state, action) => {
            state.availableRepos = Array.isArray(action.payload) ? action.payload : [];
        },

        setSelectedRepo: (state, action) => {
            const { owner, repo } = action.payload;
            state.selectedRepo = repo;
            state.selectedOwner = owner;
            state.showFileExplorer = true;
            // Reset file selection when repo changes
            state.selectedFiles = [];
            state.folderContents = null;
            state.currentFolderPath = '';
        },

        setRepoContents: (state, action) => {
            state.repoContents = action.payload;
        },

        setFolderContents: (state, action) => {
            const { path, contents } = action.payload;
            state.folderContents = contents;
            state.currentFolderPath = path;
        },

        // File Selection Actions
        setSelectedFiles: (state, action) => {
            state.selectedFiles = action.payload;
        },

        addSelectedFile: (state, action) => {
            if (!state.selectedFiles.includes(action.payload)) {
                state.selectedFiles.push(action.payload);
            }
        },

        removeSelectedFile: (state, action) => {
            state.selectedFiles = state.selectedFiles.filter(file => file !== action.payload);
        },

        toggleSelectAll: (state, action) => {
            const { currentFiles, folderPath } = action.payload || {};

            if (currentFiles && folderPath !== undefined) {
                // New behavior - only toggle files in current folder
                const currentFolderFiles = currentFiles.filter(file => file.type === 'file');
                const currentFolderFilePaths = currentFolderFiles.map(file =>
                    folderPath ? `${folderPath}/${file.name}` : file.name
                );

                // Check if all current folder files are selected
                const allCurrentSelected = currentFolderFilePaths.every(filePath =>
                    state.selectedFiles.some(selectedFile => {
                        if (typeof selectedFile === 'string') {
                            return selectedFile === filePath;
                        }
                        return selectedFile.path === filePath;
                    })
                );

                if (allCurrentSelected) {
                    // Remove all current folder files from selection
                    state.selectedFiles = state.selectedFiles.filter(selectedFile => {
                        const selectedPath = typeof selectedFile === 'string' ? selectedFile : selectedFile.path;
                        return !currentFolderFilePaths.includes(selectedPath);
                    });

                    // Also remove corresponding pending uploads
                    state.pendingUploads = state.pendingUploads.filter(upload =>
                        !currentFolderFilePaths.includes(upload.filePath)
                    );
                } else {
                    // Add all current folder files to selection
                    currentFolderFiles.forEach(file => {
                        const filePath = folderPath ? `${folderPath}/${file.name}` : file.name;
                        const alreadySelected = state.selectedFiles.some(selectedFile => {
                            if (typeof selectedFile === 'string') {
                                return selectedFile === filePath;
                            }
                            return selectedFile.path === filePath;
                        });

                        if (!alreadySelected) {
                            state.selectedFiles.push({
                                name: file.name,
                                path: filePath,
                                folder: folderPath || '',
                                type: file.type,
                                size: file.size
                            });

                            // Also add to pendingUploads
                            const uploadId = `${file.name}-pending-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                            state.pendingUploads.push({
                                id: uploadId,
                                fileName: file.name,
                                filePath,
                                status: 'selected',
                                repo: state.selectedRepo,
                                owner: state.selectedOwner,
                                source: state.selectedSource,
                                timestamp: new Date().toISOString(),
                                docType: 'Code Migration'
                            });
                        }
                    });
                }
                state.selectAll = !allCurrentSelected;
            } else {
                // Legacy behavior for backward compatibility
                state.selectAll = action.payload;
            }
        },

        toggleFileSelection: (state, action) => {
            const fileInfo = action.payload;
            // Handle both string (old format) and object (new format) for backward compatibility
            const filePath = typeof fileInfo === 'string' ? fileInfo : fileInfo.path;
            const fileName = typeof fileInfo === 'string' ? fileInfo : fileInfo.name;

            const index = state.selectedFiles.findIndex(selectedFile => {
                // Handle both old format (strings) and new format (objects)
                if (typeof selectedFile === 'string') {
                    return selectedFile === fileName || selectedFile === filePath;
                }
                return selectedFile.path === filePath;
            });

            if (index > -1) {
                // File is being deselected - remove from selectedFiles
                state.selectedFiles.splice(index, 1);

                // Also remove from pendingUploads if it exists there
                state.pendingUploads = state.pendingUploads.filter(upload =>
                    upload.fileName !== fileName || upload.filePath !== filePath
                );
            } else {
                // File is being selected - add to selectedFiles
                const fileToAdd = typeof fileInfo === 'string'
                    ? { name: fileInfo, path: fileInfo, folder: '' }
                    : fileInfo;
                state.selectedFiles.push(fileToAdd);

                // Also add to pendingUploads for dashboard display
                const uploadId = `${fileName}-pending-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                state.pendingUploads.push({
                    id: uploadId,
                    fileName,
                    filePath,
                    status: 'selected', // New status to indicate file is selected but not yet uploaded
                    repo: state.selectedRepo,
                    owner: state.selectedOwner,
                    source: state.selectedSource,
                    timestamp: new Date().toISOString(),
                    docType: 'Code Migration' // Default type for tech modernization
                });
            }
        },

        setCurrentFolderPath: (state, action) => {
            state.currentFolderPath = action.payload;
        },

        clearSelectedFiles: (state) => {
            state.selectedFiles = [];
            state.selectAll = false;
            // Also clear pending uploads with 'selected' status
            state.pendingUploads = state.pendingUploads.filter(upload => upload.status !== 'selected');
        },

        // UI State Actions
        setShowFileExplorer: (state, action) => {
            state.showFileExplorer = action.payload;
        },

        setFileExplorerLoading: (state, action) => {
            state.fileExplorerLoading = action.payload;
        },

        setFolderLoading: (state, action) => {
            state.folderLoading = action.payload;
        },

        // Document Generation Actions
        setSelectedDocType: (state, action) => {
            state.selectedDocType = action.payload;
        },

        setTargetLanguage: (state, action) => {
            state.targetLanguage = action.payload;
        },

        setModifiedPrompt: (state, action) => {
            state.modifiedPrompt = action.payload;
        },

        setModifiedPromptContent: (state, action) => {
            state.modifiedPromptContent = action.payload;
        },

        setSavedPrompt: (state, action) => {
            const { docType, content } = action.payload;
            state.savedPrompts[docType] = content;
        },

        // Loading and Error Actions
        setLoading: (state, action) => {
            state.loading = action.payload;
        },

        setError: (state, action) => {
            state.error = action.payload;
        },

        // Processed Files Table Actions
        setProcessedFilesSearchTerm: (state, action) => {
            state.processedFilesSearchTerm = action.payload;
        },

        setProcessedFilesStatusFilter: (state, action) => {
            state.processedFilesStatusFilter = action.payload;
        },

        setProcessedFilesPagination: (state, action) => {
            state.processedFilesPagination = { ...state.processedFilesPagination, ...action.payload };
        },

        clearProcessedFilesFilters: (state) => {
            state.processedFilesSearchTerm = '';
            state.processedFilesStatusFilter = 'all';
            state.processedFilesPagination = {
                page: 0,
                pageSize: 10
            };
        },

        // Snackbar Actions
        showSnackbar: (state, action) => {
            state.snackbar = {
                open: true,
                message: action.payload.message,
                severity: action.payload.severity || 'info'
            };
        },

        hideSnackbar: (state) => {
            state.snackbar.open = false;
        },

        // Recent uploads table actions
        setRecentUploadsLastDeletedId: (state, action) => {
            state.recentUploadsLastDeletedId = action.payload;
        },

        setRecentUploadsSearchTerm: (state, action) => {
            state.recentUploadsSearchTerm = action.payload;
        },

        setRecentUploadsStatusFilter: (state, action) => {
            state.recentUploadsStatusFilter = action.payload;
        },

        setRecentUploadsDeleteModal: (state, action) => {
            state.recentUploadsDeleteModal = action.payload;
        },

        // Dashboard chart data actions
        setDistributionChartData: (state, action) => {
            state.distributionChartData = action.payload;
        },

        setWeeklyChartData: (state, action) => {
            state.weeklyChartData = action.payload;
        },

        setStatisticsData: (state, action) => {
            state.statisticsData = action.payload;
        },

        // Pending uploads actions
        addPendingUpload: (state, action) => {
            state.pendingUploads.push(action.payload);
        },

        // Batch add multiple pending uploads at once (for parallel processing)
        batchAddPendingUploads: (state, action) => {
            const uploads = action.payload;
            uploads.forEach(upload => {
                state.pendingUploads.push({
                    id: upload.id,
                    fileName: upload.fileName,
                    filePath: upload.filePath,
                    docType: upload.docType,
                    repo: upload.repo,
                    owner: upload.owner,
                    status: upload.status || 'pending',
                    timestamp: upload.timestamp || new Date().toISOString()
                });
            });
        },

        removePendingUpload: (state, action) => {
            state.pendingUploads = state.pendingUploads.filter(
                upload => upload.id !== action.payload
            );
        },

        updatePendingUploadStatus: (state, action) => {
            const { id, status } = action.payload;
            const upload = state.pendingUploads.find(upload => upload.id === id);
            if (upload) {
                upload.status = status;
            }
        },

        clearPendingUploads: (state) => {
            state.pendingUploads = [];
        },

        // Reset Action
        resetTMState: (state) => {
            return { ...initialState };
        }
    }
});

// Export actions
export const {
    setSelectedSource,
    setSelectedModel,
    setAvailableRepos,
    setSelectedRepo,
    setRepoContents,
    setFolderContents,
    setSelectedFiles,
    addSelectedFile,
    removeSelectedFile,
    toggleSelectAll,
    toggleFileSelection,
    setCurrentFolderPath,
    clearSelectedFiles,
    setShowFileExplorer,
    setFileExplorerLoading,
    setFolderLoading,
    setSelectedDocType,
    setTargetLanguage,
    setModifiedPrompt,
    setModifiedPromptContent,
    setSavedPrompt,
    setLoading,
    setError,
    setProcessedFilesSearchTerm,
    setProcessedFilesStatusFilter,
    setProcessedFilesPagination,
    clearProcessedFilesFilters,
    showSnackbar,
    hideSnackbar,
    setRecentUploadsLastDeletedId,
    setRecentUploadsSearchTerm,
    setRecentUploadsStatusFilter,
    setRecentUploadsDeleteModal,
    setDistributionChartData,
    setWeeklyChartData,
    setStatisticsData,
    addPendingUpload,
    batchAddPendingUploads,
    removePendingUpload,
    updatePendingUploadStatus,
    clearPendingUploads,
    resetTMState
} = tmSlice.actions;

// Export selectors
export const selectSelectedSource = (state) => state.tm.selectedSource;
export const selectSelectedModel = (state) => state.tm.selectedModel;
export const selectAvailableRepos = (state) => state.tm.availableRepos;
export const selectSelectedRepo = (state) => state.tm.selectedRepo;
export const selectSelectedOwner = (state) => state.tm.selectedOwner;
export const selectRepoContents = (state) => state.tm.repoContents;
export const selectFolderContents = (state) => state.tm.folderContents;
export const selectCurrentFolderPath = (state) => state.tm.currentFolderPath;
export const selectSelectedFiles = (state) => state.tm.selectedFiles;
export const selectSelectAll = (state) => state.tm.selectAll;
export const selectShowFileExplorer = (state) => state.tm.showFileExplorer;
export const selectFileExplorerLoading = (state) => state.tm.fileExplorerLoading;
export const selectFolderLoading = (state) => state.tm.folderLoading;
export const selectSelectedDocType = (state) => state.tm.selectedDocType;
export const selectTargetLanguage = (state) => state.tm.targetLanguage;
export const selectModifiedPrompt = (state) => state.tm.modifiedPrompt;
export const selectModifiedPromptContent = (state) => state.tm.modifiedPromptContent;
export const selectSavedPrompts = (state) => state.tm.savedPrompts;
export const selectTMLoading = (state) => state.tm.loading;
export const selectTMError = (state) => state.tm.error;
export const selectProcessedFilesSearchTerm = (state) => state.tm.processedFilesSearchTerm;
export const selectProcessedFilesStatusFilter = (state) => state.tm.processedFilesStatusFilter;
export const selectProcessedFilesPagination = (state) => state.tm.processedFilesPagination;
export const selectSnackbar = (state) => state.tm.snackbar;
export const selectRecentUploadsLastDeletedId = (state) => state.tm.recentUploadsLastDeletedId;
export const selectRecentUploadsSearchTerm = (state) => state.tm.recentUploadsSearchTerm;
export const selectRecentUploadsStatusFilter = (state) => state.tm.recentUploadsStatusFilter;
export const selectRecentUploadsDeleteModal = (state) => state.tm.recentUploadsDeleteModal;
export const selectDistributionChartData = (state) => state.tm.distributionChartData;
export const selectWeeklyChartData = (state) => state.tm.weeklyChartData;
export const selectStatisticsData = (state) => state.tm.statisticsData;
export const selectPendingUploads = (state) => state.tm.pendingUploads;

// Export reducer
export default tmSlice.reducer;