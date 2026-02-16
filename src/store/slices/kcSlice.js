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
    // uploading removed since it's handled by TanStack Query mutations

    // Document Generation
    selectedDocType: '',
    targetLanguage: '',
    modifiedPrompt: '',
    modifiedPromptContent: '',
    savedPrompts: {},

    // Statistics (managed by TanStack Query)
    // fileStatistics and allUploadedFiles removed since they're handled by TanStack Query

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

    // Pending uploads tracking
    pendingUploads: [],
    // UI state for RecentUploadsTable
    recentUploadsSearchTerm: '',
    recentUploadsStatusFilter: 'All Status',
    recentUploadsIsLoading: false,
    recentUploadsLastDeletedId: null,
    recentUploadsDeleteModal: { open: false, fileId: null },
    // UI state for ProcessedFilesTable
    processedFilesDeleteModal: { open: false, fileId: null },
    // UI state for WeeklyChart
    weeklyChartData: null,
    // UI state for DistributionChart
    distributionChartData: null
};

// KC Slice
const kcSlice = createSlice({
    name: 'kc',
    initialState,
    reducers: {
        // Source Selection
        setSelectedSource: (state, action) => {
            state.selectedSource = action.payload;
            // Reset repo-related states when source changes
            state.repoContents = null;
            state.selectedRepo = null;
            state.selectedOwner = null;
            state.folderContents = null;
            state.showFileExplorer = false;
            state.currentFolderPath = '';
            state.selectedFiles = [];
            state.selectAll = false;
            // Clear selected status pending uploads when source changes
            state.pendingUploads = state.pendingUploads.filter(upload => upload.status !== 'selected');
        },

        setSelectedModel: (state, action) => {
            state.selectedModel = action.payload;
        },

        // Repository Selection
        setSelectedRepo: (state, action) => {
            state.selectedRepo = action.payload.repo;
            state.selectedOwner = action.payload.owner;
            state.showFileExplorer = true;
            state.currentFolderPath = '';
        },

        setAvailableRepos: (state, action) => {
            state.availableRepos = action.payload;
        },

        setFolderContents: (state, action) => {
            state.folderContents = action.payload;
        },

        setCurrentFolderPath: (state, action) => {
            state.currentFolderPath = action.payload;
        },

        // File Selection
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
                    docType: 'Pending Selection' // Placeholder until actual doc type is chosen
                });
            }

            // Update selectAll state based on current folder
            state.selectAll = state.folderContents &&
                state.selectedFiles.length === state.folderContents.length;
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
                                docType: 'Pending Selection'
                            });
                        }
                    });
                }
            } else {
                // Legacy behavior for backward compatibility
                if (state.selectAll) {
                    state.selectedFiles = [];
                    // Clear all pending uploads with 'selected' status
                    state.pendingUploads = state.pendingUploads.filter(upload => upload.status !== 'selected');
                } else {
                    state.selectedFiles = state.folderContents ?
                        state.folderContents.map(file => ({
                            name: file.name,
                            path: file.name,
                            folder: '',
                            type: file.type,
                            size: file.size
                        })) : [];

                    // Add all files to pendingUploads
                    if (state.folderContents) {
                        state.folderContents.forEach(file => {
                            const uploadId = `${file.name}-pending-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                            state.pendingUploads.push({
                                id: uploadId,
                                fileName: file.name,
                                filePath: file.name,
                                status: 'selected',
                                repo: state.selectedRepo,
                                owner: state.selectedOwner,
                                source: state.selectedSource,
                                timestamp: new Date().toISOString(),
                                docType: 'Pending Selection'
                            });
                        });
                    }
                }
                state.selectAll = !state.selectAll;
            }
        },

        clearSelectedFiles: (state) => {
            state.selectedFiles = [];
            state.selectAll = false;
            // Also clear pending uploads with 'selected' status
            state.pendingUploads = state.pendingUploads.filter(upload => upload.status !== 'selected');
        },

        // Document Generation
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

        // UI States
        setShowFileExplorer: (state, action) => {
            state.showFileExplorer = action.payload;
        },

        setFileExplorerLoading: (state, action) => {
            state.fileExplorerLoading = action.payload;
        },

        setFolderLoading: (state, action) => {
            state.folderLoading = action.payload;
        },

        // Snackbar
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
        },

        // Pending uploads management
        addPendingUpload: (state, action) => {
            const { id, fileName, docType, repo, owner, status = 'pending', timestamp } = action.payload;
            state.pendingUploads.push({
                id,
                fileName,
                docType,
                repo,
                owner,
                status,
                timestamp: timestamp || new Date().toISOString()
            });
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

        updatePendingUploadStatus: (state, action) => {
            const { id, status } = action.payload;
            const upload = state.pendingUploads.find(upload => upload.id === id);
            if (upload) {
                upload.status = status;
            }
        },

        removePendingUpload: (state, action) => {
            const id = action.payload;
            state.pendingUploads = state.pendingUploads.filter(upload => upload.id !== id);
        },

        clearPendingUploads: (state) => {
            state.pendingUploads = [];
        },

        // Reset states
        resetKCState: () => initialState,

        clearError: (state) => {
            state.error = null;
        },
        // RecentUploadsTable actions
        setRecentUploadsSearchTerm: (state, action) => {
            state.recentUploadsSearchTerm = action.payload;
        },
        setRecentUploadsStatusFilter: (state, action) => {
            state.recentUploadsStatusFilter = action.payload;
        },
        setRecentUploadsIsLoading: (state, action) => {
            state.recentUploadsIsLoading = action.payload;
        },
        setRecentUploadsLastDeletedId: (state, action) => {
            state.recentUploadsLastDeletedId = action.payload;
        },
        // RecentUploadsTable delete modal actions
        setRecentUploadsDeleteModal: (state, action) => {
            state.recentUploadsDeleteModal = action.payload;
        },
        // ProcessedFilesTable delete modal actions
        setProcessedFilesDeleteModal: (state, action) => {
            state.processedFilesDeleteModal = action.payload;
        },
        // WeeklyChart actions
        setWeeklyChartData: (state, action) => {
            state.weeklyChartData = action.payload;
        },
        // DistributionChart actions
        setDistributionChartData: (state, action) => {
            state.distributionChartData = action.payload;
        }
    }
});

// Export actions
export const {
    setSelectedSource,
    setSelectedModel,
    setSelectedRepo,
    setFolderContents,
    setCurrentFolderPath,
    toggleFileSelection,
    toggleSelectAll,
    clearSelectedFiles,
    setSelectedDocType,
    setTargetLanguage,
    setModifiedPrompt,
    setModifiedPromptContent,
    setSavedPrompt,
    setShowFileExplorer,
    setFileExplorerLoading,
    setFolderLoading,
    showSnackbar,
    hideSnackbar,
    setProcessedFilesSearchTerm,
    setProcessedFilesStatusFilter,
    setProcessedFilesPagination,
    clearProcessedFilesFilters,
    addPendingUpload,
    batchAddPendingUploads,
    updatePendingUploadStatus,
    removePendingUpload,
    clearPendingUploads,
    resetKCState,
    clearError,
    setRecentUploadsSearchTerm,
    setRecentUploadsStatusFilter,
    setRecentUploadsIsLoading,
    setRecentUploadsLastDeletedId,
    setRecentUploadsDeleteModal,
    setProcessedFilesDeleteModal,
    setWeeklyChartData,
    setDistributionChartData,
    setAvailableRepos
} = kcSlice.actions;

// Selectors
export const selectKCState = (state) => state.kc;
export const selectSelectedSource = (state) => state.kc.selectedSource;
export const selectSelectedModel = (state) => state.kc.selectedModel;
export const selectRepoContents = (state) => state.kc.repoContents;
export const selectSelectedRepo = (state) => state.kc.selectedRepo;
export const selectSelectedOwner = (state) => state.kc.selectedOwner;
export const selectFolderContents = (state) => state.kc.folderContents;
export const selectCurrentFolderPath = (state) => state.kc.currentFolderPath;
export const selectSelectedFiles = (state) => state.kc.selectedFiles;
export const selectSelectAll = (state) => state.kc.selectAll;
export const selectShowFileExplorer = (state) => state.kc.showFileExplorer;
export const selectFileExplorerLoading = (state) => state.kc.fileExplorerLoading;
export const selectFolderLoading = (state) => state.kc.folderLoading;
export const selectSelectedDocType = (state) => state.kc.selectedDocType;
export const selectTargetLanguage = (state) => state.kc.targetLanguage;
export const selectModifiedPrompt = (state) => state.kc.modifiedPrompt;
export const selectModifiedPromptContent = (state) => state.kc.modifiedPromptContent;
export const selectSavedPrompts = (state) => state.kc.savedPrompts;
export const selectKCLoading = (state) => state.kc.loading;
export const selectKCError = (state) => state.kc.error;
export const selectSnackbar = (state) => state.kc.snackbar;
export const selectProcessedFilesSearchTerm = (state) => state.kc.processedFilesSearchTerm;
export const selectProcessedFilesStatusFilter = (state) => state.kc.processedFilesStatusFilter;
export const selectProcessedFilesPagination = (state) => state.kc.processedFilesPagination;
export const selectPendingUploads = (state) => state.kc.pendingUploads;
// RecentUploadsTable selectors
export const selectRecentUploadsSearchTerm = (state) => state.kc.recentUploadsSearchTerm;
export const selectRecentUploadsStatusFilter = (state) => state.kc.recentUploadsStatusFilter;
export const selectRecentUploadsIsLoading = (state) => state.kc.recentUploadsIsLoading;
export const selectRecentUploadsLastDeletedId = (state) => state.kc.recentUploadsLastDeletedId;
export const selectRecentUploadsDeleteModal = (state) => state.kc.recentUploadsDeleteModal;
export const selectProcessedFilesDeleteModal = (state) => state.kc.processedFilesDeleteModal;
// WeeklyChart selectors
export const selectWeeklyChartData = (state) => state.kc.weeklyChartData;
// DistributionChart selectors
export const selectDistributionChartData = (state) => state.kc.distributionChartData;
export const selectAvailableRepos = (state) => state.kc.availableRepos;

export default kcSlice.reducer;