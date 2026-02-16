"use client";

import { useMemo, useCallback, useRef, useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import {
    selectRecentUploadsSearchTerm,
    selectRecentUploadsStatusFilter,
    selectRecentUploadsLastDeletedId,
    selectRecentUploadsDeleteModal,
    setRecentUploadsSearchTerm,
    setRecentUploadsStatusFilter,
    setRecentUploadsLastDeletedId,
    setRecentUploadsDeleteModal,
    selectPendingUploads,
    removePendingUpload,
    updatePendingUploadStatus
} from '@/store/slices/kcSlice';
import { useRouter } from 'next/navigation';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
// import './ag-grid-custom.css';

import "@/styles/ag-grid-custom.css";// Custom AG Grid styles

import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
ModuleRegistry.registerModules([AllCommunityModule]);
// import './ag-grid-custom.css';
import {
    HiOutlineDocumentText,
    HiOutlineEye,
    HiOutlineTrash,
    HiOutlineArrowPath,
} from 'react-icons/hi2';

import { useKCAllUploadedFiles, useKCDeleteUploadedFile, useKCGenerateFromDDL, kcQueryKeys } from './kcQueries';
import useSharedFileData from '@/hooks/useSharedFileData';
import toast, { Toaster } from 'react-hot-toast';
import { API_URLs } from '@/lib/apis';

const handleApiError = (error, message) => {
    if (typeof window !== 'undefined') {
        console.error(message, error);
    }
};

// Custom cell renderer for status badges with pending animation
const StatusRenderer = (params) => {
    const statusLower = params.value?.toLowerCase();

    if (statusLower === 'successful' || statusLower === 'success') {
        return <span className="status-badge-success">Successful</span>;
    } else if (statusLower === 'selected') {
        return <span className="status-badge-selected">Selected</span>;
    } else if (statusLower === 'pending' || statusLower === 'processing' || statusLower === 'in progress') {
        return <span className="status-badge-pending animate-pulse">Pending</span>;
    } else if (statusLower === 'failed' || statusLower === 'error') {
        return <span className="status-badge-failed">Failed</span>;
    }

    return <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">{params.value}</span>;
};

// Custom cell renderer for actions
const ActionsRenderer = (params) => {
    const { data, context } = params;
    const { onView, onDelete, onRetry } = context;

    const handleView = () => {
        if (data.enriched_doc_path) {
            onView(data.enriched_doc_path);
        }
    };

    const handleDelete = () => {
        onDelete(data.file_id);
    };

    const handleRetry = () => {
        onRetry(data.file_id);
    };

    const userRole = localStorage.getItem("user_role");

    return (
        <div className="flex gap-2 items-center h-full">
            <button
                onClick={handleView}
                disabled={(() => {
                    const statusLower = data.status?.toLowerCase();
                    return !(statusLower === "successful" || statusLower === "success");
                })()}
                className={`h-8 w-8 flex items-center justify-center rounded ${(() => {
                    const statusLower = data.status?.toLowerCase();
                    return (statusLower === "successful" || statusLower === "success")
                        ? "text-blue-900 hover:bg-blue-50"
                        : "text-gray-400 cursor-not-allowed";
                })()}`}
            >
                <HiOutlineEye className="h-4 w-4" />
            </button>
            <button
                onClick={handleDelete}
                disabled={userRole === "Reader"}
                className={`h-8 w-8 flex items-center justify-center rounded ${userRole === "Reader"
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-red-600 hover:bg-red-50"
                    }`}
            >
                <HiOutlineTrash className="h-4 w-4" />
            </button>
            {(() => {
                const statusLower = data.status?.toLowerCase();
                const showRetry = statusLower === "pending" || statusLower === "processing" ||
                    statusLower === "in progress" || statusLower === "selected" ||
                    statusLower === "failed" || statusLower === "error";

                return showRetry && (
                    <button
                        onClick={handleRetry}
                        disabled={userRole === "Reader"}
                        className={`h-8 w-8 flex items-center justify-center rounded ${userRole === "Reader"
                            ? "text-gray-400 cursor-not-allowed"
                            : "text-orange-600 hover:bg-orange-50"
                            }`}
                    >
                        <HiOutlineArrowPath className="h-4 w-4" />
                    </button>
                );
            })()}
        </div>
    );
};

const RecentUploadsTable = () => {
    const gridRef = useRef();
    const router = useRouter();
    const dispatch = useDispatch();
    const queryClient = useQueryClient();
    const searchTerm = useSelector(selectRecentUploadsSearchTerm);
    const statusFilter = useSelector(selectRecentUploadsStatusFilter);
    // const isLoadingFiles = useSelector(selectRecentUploadsIsLoading); // No longer used
    const lastDeletedFileId = useSelector(selectRecentUploadsLastDeletedId);
    const pendingUploads = useSelector(selectPendingUploads);
    const deleteModal = useSelector(selectRecentUploadsDeleteModal);

    // Auto-refresh logic: refresh every 1 second when there are pending uploads for immediate display
    const [lastActivityTime, setLastActivityTime] = useState(Date.now());
    const [lastPendingTime, setLastPendingTime] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    // Track when pending uploads change
    useEffect(() => {
        if (pendingUploads.length > 0) {
            setLastPendingTime(Date.now());
            setLastActivityTime(Date.now());
        }
    }, [pendingUploads.length]);

    // Check if there was recent activity (within last 2 minutes)
    const hasRecentActivity = (Date.now() - lastActivityTime) < (2 * 60 * 1000);

    // Use shared data hook - this will be synchronized with StatisticsDashboard
    const { files: filesData, forceRefresh } = useSharedFileData({
        useFileStatistics: () => ({ data: null, isLoading: false, error: null }), // Not needed here
        useAllUploadedFiles: useKCAllUploadedFiles,
        pendingUploads,
        hasRecentActivity,
        lastPendingTime,
        onDataUpdate: (type, data) => {
            if (type === 'files' && data && data.length !== undefined) {
                setLastActivityTime(Date.now());
            }
        }
    });

    // Extract data and refetch function
    const { data: files = [], isLoading, error, refetch } = filesData;

    // For backward compatibility with existing logic
    const shouldAutoRefresh = pendingUploads.length > 0 || hasRecentActivity;

    // Stop auto-refresh immediately when all files are processed
    const allFilesProcessed = files && files.length > 0 && files.every(file => {
        const status = file.status?.toLowerCase();
        return status === 'successful' || status === 'failed';
    });

    // Update refetch interval dynamically
    const finalShouldAutoRefresh = shouldAutoRefresh && !allFilesProcessed;

    // Update last activity time when files data changes (indicating new uploads/processing)
    useEffect(() => {
        if (files && files.length > 0) {
            setLastActivityTime(Date.now());
            // Force AG Grid to refresh by updating key when data changes
            setRefreshKey(prev => prev + 1);
        }
    }, [files?.length, JSON.stringify(files?.map(f => ({ id: f.file_id, status: f.status })))]);

    // Effect to clean up pending uploads that now exist in API data with proper status
    useEffect(() => {
        if (files && files.length > 0 && pendingUploads.length > 0) {
            // Map API files by name and include their status
            const apiFileMap = new Map();
            files.forEach(file => {
                apiFileMap.set(file.file_name, file.status);
            });

            // Only remove pending uploads that have been in final state AND exist in DB
            // This prevents premature removal during processing
            pendingUploads.forEach(pendingUpload => {
                const apiStatus = apiFileMap.get(pendingUpload.fileName);
                // Only remove if:
                // 1. File exists in API with final status (Successful/Failed)
                // 2. The pending upload also has final status (matches API)
                if (apiStatus && ['Successful', 'Failed'].includes(apiStatus) &&
                    pendingUpload.status && ['successful', 'failed'].includes(pendingUpload.status)) {
                    dispatch(removePendingUpload(pendingUpload.id));
                }
            });
        }
    }, [files, pendingUploads, dispatch]);

    const deleteFileMutation = useKCDeleteUploadedFile({
        onSuccess: (data, fileId) => {
            dispatch(setRecentUploadsLastDeletedId(fileId));
            // toast.success(`File with id ${fileId} deleted successfully`);

            toast.success(data?.message || "File deleted successfully");

            // Invalidate relevant queries to update the statistics and file list
            const processing_type = 'brd_short,brd_long,tech_doc,test_case,performance_test_case';
            queryClient.invalidateQueries({
                queryKey: kcQueryKeys.fileStatistics(processing_type)
            });
            queryClient.invalidateQueries({
                queryKey: kcQueryKeys.allUploadedFiles(processing_type)
            });

            // Also refetch the current data immediately
            refetch();
        },
        onError: (error) => {
            handleApiError(error, 'Failed to delete file');
            toast.error(error?.response?.data?.message || "Failed to delete file");
        }
    });

    const retryMutation = useKCGenerateFromDDL({
        onSuccess: (data, variables) => {
            console.log('Retry mutation success:', data);
            toast.success("File processing completed successfully!");
            refetch(); // Refresh the table
        },
        onError: (error, variables) => {
            console.error('Retry mutation failed:', error);
            console.error('Error response:', error?.response?.data);
            toast.error(error?.response?.data?.error || error?.message || "Retry failed. Please try again.");
        }
    });

    const handleView = useCallback((enrichedDocPath) => {
        if (!enrichedDocPath) {
            console.warn("enriched_doc_path is undefined or null");
            return;
        }
        const viewId = enrichedDocPath.split("\\")[1] || enrichedDocPath.split("/")[1];
        console.log("viewId", viewId);
        const baseURL = API_URLs.baseURL;
        window.open(`${baseURL}/static/${viewId}`, "_blank");
    }, []);

    const handleDelete = useCallback(async (fileId) => {
        dispatch(setRecentUploadsDeleteModal({ open: true, fileId }));
    }, [dispatch]);

    // Modal handlers
    const closeDeleteModal = () => {
        dispatch(setRecentUploadsDeleteModal({ open: false, fileId: null }));
    };

    const confirmDelete = () => {
        if (deleteModal.fileId) {
            dispatch(setRecentUploadsLastDeletedId(deleteModal.fileId));
            deleteFileMutation.mutate(deleteModal.fileId);
        }
        closeDeleteModal();
    };

    const handleRetry = useCallback(async (fileId) => {
        console.log('=== KC RETRY FILE FROM TABLE ===');
        console.log('File ID:', fileId);

        // Find the file in the current data
        const fileToRetry = files.find(file => file.file_id === fileId);
        if (!fileToRetry) {
            toast.error("File not found for retry");
            return;
        }

        // Find matching pending upload for additional context
        const pendingUpload = pendingUploads.find(upload =>
            upload.fileName === fileToRetry.file_name ||
            upload.id.toString() === fileId.toString()
        );

        try {
            // Update pending upload status if exists
            if (pendingUpload) {
                dispatch(updatePendingUploadStatus({
                    id: pendingUpload.id,
                    status: 'processing'
                }));
            }

            // Extract table name from filename (remove .sql extension)
            const tableName = fileToRetry.file_name.replace('.sql', '');

            // Determine object type based on repository
            let objectType = 'tables'; // default
            if (fileToRetry.repo === 'local_procedures') {
                objectType = 'procedures';
            } else if (fileToRetry.repo === 'local_functions') {
                objectType = 'functions';
            }

            // Determine doc_type based on processing_type, with validation
            const validDocTypes = ['brd_short', 'brd_long', 'tech_doc', 'convert', 'enhance', 'test_case', 'code_review', 'performance_test_case'];
            let docType = fileToRetry.processing_type;

            // If processing_type is invalid, map to appropriate doc_type based on repo
            if (!validDocTypes.includes(docType)) {
                if (fileToRetry.repo?.includes('local_tables') || fileToRetry.repo?.includes('local_procedures') || fileToRetry.repo?.includes('local_functions')) {
                    docType = 'tech_doc'; // Technical document for database objects
                } else {
                    docType = 'brd_short'; // Default fallback
                }
            }

            // Create retry payload
            const payload = {
                model_choice: 'Azure', // default model
                doc_type: docType,
                table_names: [tableName],
                object_type: objectType,
                modified_prompt: true,
                modified_prompt_content: `Generate a detailed document for the uploaded DDL content.

Based on the request: {input}

DDL Content:
{code}

Please provide a comprehensive document based on the above DDL schema, including all relevant details, requirements, and specifications.`
            };

            // Only add target_language if doc_type is 'convert'
            if (docType === 'convert') {
                payload.target_language = pendingUpload?.docType || 'Java';
            }

            console.log('=== KC RETRY DEBUG INFO ===');
            console.log('File to retry:', fileToRetry);
            console.log('Original processing_type:', fileToRetry.processing_type);
            console.log('Mapped doc_type:', docType);
            console.log('Object type:', objectType);
            console.log('Table name:', tableName);
            console.log('Pending upload:', pendingUpload);
            console.log('Final payload:', payload);
            toast.loading("Retrying file processing...", { id: `retry-${fileId}` });

            // Perform the retry
            await retryMutation.mutateAsync(payload);

            // Don't immediately mark as successful - let the async processing complete
            // The status will be updated automatically when processing finishes

            toast.success("File retry submitted! Processing will continue in background.", { id: `retry-${fileId}` });

        } catch (error) {
            console.error('Retry failed:', error);

            // Update pending upload status to failed if exists
            if (pendingUpload) {
                dispatch(updatePendingUploadStatus({
                    id: pendingUpload.id,
                    status: 'failed'
                }));
            }

            toast.error(error?.response?.data?.error || "Retry failed", { id: `retry-${fileId}` });
        }
    }, [files, pendingUploads, dispatch, retryMutation]);

    const formatDate = (dateString) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                weekday: 'short',
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return dateString;
        }
    };

    // Process type display name mapping
    const getProcessTypeDisplayName = (technicalType) => {
        const typeMapping = {
            'brd_short': 'Business Requirement Document',
            'brd_long': 'Business Requirement Document (Detailed)',
            'tech_doc': 'Technical Document',
            'test_case': 'Test Cases',
            'performance_test_case': 'Performance Test Cases',
            'user_manual': 'User Manual',
            'api_doc': 'API Documentation'
        };
        return typeMapping[technicalType] || technicalType;
    };

    // Process data for AG Grid with pending uploads - SIMPLIFIED FOR SPEED
    const processedData = useMemo(() => {
        // Start with pending uploads FIRST to ensure they always appear
        let allData = [];

        // Add pending uploads first (they should always be visible immediately)
        pendingUploads.forEach(upload => {
            // Normalize file names for comparison (remove .sql extension if present)
            const uploadFileNameNormalized = upload.fileName?.replace(/\.sql$/i, '').toLowerCase();

            // Check if this file already exists in API files with the same processing type
            const existsInApi = (files || []).some(apiFile => {
                const apiFileNameNormalized = apiFile.file_name?.replace(/\.sql$/i, '').toLowerCase();
                const apiDocType = apiFile.processing_type?.toLowerCase();
                const uploadDocType = upload.docType?.toLowerCase();

                // Match by file name AND document type to allow same file with different doc types
                return apiFileNameNormalized === uploadFileNameNormalized &&
                    (apiDocType === uploadDocType ||
                        getProcessTypeDisplayName(apiDocType)?.toLowerCase() === getProcessTypeDisplayName(uploadDocType)?.toLowerCase());
            });

            // Only add if it doesn't exist in API yet
            if (!existsInApi) {
                allData.push({
                    file_id: upload.id,
                    file_name: upload.fileName,
                    repo: upload.repo || 'DDL Generation',
                    processing_type: getProcessTypeDisplayName(upload.docType),
                    status: upload.status === 'processing' ? 'Pending' :
                        upload.status === 'successful' ? 'Successful' :
                            upload.status === 'failed' ? 'Failed' : 'Pending',
                    uploaded_at: upload.timestamp,
                    enriched_doc_path: null,
                    isPendingUpload: true // Mark as pending upload for identification
                });
            }
        });

        // Then add API files and map their processing_type to display names
        (files || []).forEach(file => {
            allData.push({
                ...file,
                processing_type: getProcessTypeDisplayName(file.processing_type),
                isPendingUpload: false
            });
        });

        // Sort by upload time (newest first), with pending uploads at the top
        return allData.sort((a, b) => {
            // Pending uploads should always be at top
            if (a.isPendingUpload && !b.isPendingUpload) return -1;
            if (!a.isPendingUpload && b.isPendingUpload) return 1;

            // Then sort by timestamp
            return new Date(b.uploaded_at) - new Date(a.uploaded_at);
        });
    }, [files, pendingUploads]);

    const filteredData = useMemo(() => {
        let data = processedData;
        if (statusFilter !== 'All Status') {
            data = data.filter(row => row.status?.toLowerCase() === statusFilter.toLowerCase());
        }

        // Sort to prioritize pending/processing files at the top, then by upload timestamp
        data = data.sort((a, b) => {
            const aStatus = a.status?.toLowerCase();
            const bStatus = b.status?.toLowerCase();

            // Define priority order: pending, processing, failed, then others
            const statusPriority = {
                'pending': 1,
                'processing': 2,
                'failed': 3,
                'success': 4,
                'successful': 4
            };

            const aPriority = statusPriority[aStatus] || 5;
            const bPriority = statusPriority[bStatus] || 5;

            // First sort by status priority
            if (aPriority !== bPriority) {
                return aPriority - bPriority;
            }

            // Then sort by upload timestamp (newest first)
            const aTime = new Date(a.uploaded_at);
            const bTime = new Date(b.uploaded_at);
            return bTime - aTime;
        });

        return data;
    }, [processedData, statusFilter]);

    // Column definitions for AG Grid
    const columnDefs = useMemo(() => [
        { field: 'file_name', headerName: 'File/Folder', flex: 2, minWidth: 200, sortable: true, filter: false, suppressMenu: true },
        { field: 'repo', headerName: 'Repository', flex: 1.5, minWidth: 150, sortable: true, filter: false, suppressMenu: true },
        { field: 'processing_type', headerName: 'Process Type', flex: 1.5, minWidth: 140, sortable: true, filter: false, suppressMenu: true },
        { field: 'uploaded_at', headerName: 'Date', flex: 1.5, minWidth: 130, sortable: true, filter: false, valueFormatter: (params) => params.value ? formatDate(params.value) : 'N/A', suppressMenu: true },
        { field: 'status', headerName: 'Status', flex: 1, minWidth: 100, sortable: true, filter: false, cellRenderer: StatusRenderer, suppressMenu: true },
        { field: 'actions', headerName: 'Actions', flex: 1, minWidth: 120, maxWidth: 150, cellRenderer: ActionsRenderer, sortable: false, filter: false, suppressMenu: true }
    ], []);

    // Default column properties
    const defaultColDef = useMemo(() => ({
        resizable: true,
        sortable: true,
        filter: true,
        flex: 1,
        menuTabs: ['filterMenuTab', 'generalMenuTab', 'columnsMenuTab'],
        floatingFilter: false,
        suppressMenu: false
    }), []);

    // Context for action buttons
    const context = useMemo(() => ({
        onView: handleView,
        onDelete: handleDelete,
        onRetry: handleRetry
    }), [handleView, handleDelete, handleRetry]);

    if (isLoading || deleteFileMutation.isPending || retryMutation.isPending) {
        return (
            <div className="bg-white rounded-lg shadow">
                <div className="p-6 border-b">
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                        <HiOutlineDocumentText className="h-5 w-5" />
                        Recent Files
                    </h3>
                </div>
                <div className="p-6">
                    <div className="flex flex-col items-center justify-center h-60">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-900 mb-4"></div>
                        <p className="text-gray-600 text-lg">Loading files...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        handleApiError(error, 'Failed to load recent files');
        return (
            <div className="bg-white rounded-lg shadow">
                <div className="p-6 border-b">
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                        <HiOutlineDocumentText className="h-5 w-5" />
                        Recent Files
                    </h3>
                </div>
                <div className="p-6">
                    <div className="text-center py-8">
                        <p className="text-gray-600">Failed to load recent files</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow">
            {/* Toaster for instant feedback */}
            <Toaster position="top-right" />

            <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <h3 className="text-xl font-semibold flex items-center gap-2">
                            <HiOutlineDocumentText className="h-5 w-5" />
                            Recent Files
                            {/* Auto-refresh indicator */}
                            {finalShouldAutoRefresh && (
                                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full flex items-center gap-1">
                                    <div className="animate-spin h-3 w-3 border border-blue-900 border-t-transparent rounded-full"></div>
                                    Auto-refreshing
                                </span>
                            )}
                        </h3>
                        {/* Static note - always display */}
                        <p className="text-sm text-blue-900 mt-1 font-medium">
                            <span className="inline-flex items-center gap-1">
                                <svg className="h-3 w-3 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                </svg>
                                Note: Uploaded files may take a few seconds to appear in the list.
                            </span>
                        </p>
                    </div>
                </div>
            </div>
            <div className="p-6">
                <div className="space-y-4">
                    {/* Search and Filter Row */}
                    <div className="flex gap-4">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                placeholder="Search File..."
                                value={searchTerm}
                                onChange={(e) => dispatch(setRecentUploadsSearchTerm(e.target.value))}
                                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent"
                            />
                        </div>
                        <select
                            value={statusFilter}
                            onChange={(e) => dispatch(setRecentUploadsStatusFilter(e.target.value))}
                            className="px-3 py-2 border border-gray-300 bg-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
                        >
                            <option value="All Status">All Status</option>
                            <option value="Successful">Successful</option>
                            <option value="Pending">Pending</option>
                            <option value="Failed">Failed</option>
                        </select>
                    </div>

                    {/* AG Grid Table */}
                    <div className="ag-theme-alpine dashboard-table" style={{ height: '600px', width: '100%', maxWidth: '100%' }}>
                        <AgGridReact
                            key={refreshKey}
                            ref={gridRef}
                            rowData={filteredData.slice(0, 10)}
                            columnDefs={columnDefs}
                            defaultColDef={defaultColDef}
                            context={context}
                            animateRows={true}
                            rowHeight={60}
                            headerHeight={50}
                            domLayout='normal'
                            suppressRowClickSelection={true}
                            quickFilterText={searchTerm}
                            suppressMenuHide={true}
                            suppressMovableColumns={false}
                            enableRangeSelection={false}
                            pagination={false}
                            suppressPaginationPanel={true}
                            paginationAutoPageSize={false}
                            paginationPageSize={Math.max(10, filteredData.length)}
                            suppressPagination={true}
                            maxRowsToShow={10}
                            infiniteInitialRowCount={10}
                            suppressPaginationUI={true}
                            paginationPageSizeSelector={false}
                            getRowId={(params) => params.data.file_id || params.data.id || `row-${Math.random()}`}
                            onGridReady={(params) => {
                                params.api.sizeColumnsToFit();
                                // Add event listener for window resize to maintain proper column sizing
                                window.addEventListener('resize', () => {
                                    setTimeout(() => params.api.sizeColumnsToFit(), 100);
                                });
                            }}
                            suppressHorizontalScroll={false}
                            alwaysShowHorizontalScroll={false}
                        />
                    </div>

                    {filteredData.length === 0 && !isLoading && (
                        <div className="text-center py-8 text-gray-600">
                            No files found matching your criteria
                        </div>
                    )}

                    {/* View More Button */}
                    <div className="flex justify-end mt-4">
                        <button
                            onClick={() => router.push('/modules/knowledge-curation/Processed-Files-Tables')}
                            className="px-6 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-950 transition-colors"
                        >
                            View More
                        </button>
                    </div>
                </div>
            </div>

            {/* Custom Delete Modal */}
            {deleteModal.open && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    background: 'rgba(0,0,0,0.18)',
                    zIndex: 9999,
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                    paddingTop: '10vh',
                }}>
                    <div style={{
                        background: '#fff',
                        borderRadius: 8,
                        boxShadow: '0 2px 16px rgba(0,0,0,0.18)',
                        minWidth: 400,
                        maxWidth: 420,
                        width: 420,
                        minHeight: 120,
                        padding: '28px 32px 18px 32px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                    }}>
                        <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 18, color: '#222', textAlign: 'center' }}>
                            Are you sure you want to delete this file?
                        </div>
                        <div style={{ display: 'flex', gap: 18, marginTop: 8, justifyContent: 'center', width: '100%' }}>
                            <button
                                onClick={confirmDelete}
                                style={{
                                    minWidth: 80,
                                    padding: '8px 0',
                                    background: '#1976d2',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 4,
                                    fontWeight: 600,
                                    fontSize: 15,
                                    cursor: 'pointer',
                                    boxShadow: '0 1px 4px rgba(25, 118, 210, 0.08)',
                                    transition: 'background 0.18s',
                                }}
                            >
                                OK
                            </button>
                            <button
                                onClick={closeDeleteModal}
                                style={{
                                    minWidth: 80,
                                    padding: '8px 0',
                                    background: '#f3f4f6',
                                    color: '#222',
                                    border: '1px solid #cbd5e1',
                                    borderRadius: 4,
                                    fontWeight: 600,
                                    fontSize: 15,
                                    cursor: 'pointer',
                                    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                                    transition: 'background 0.18s',
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RecentUploadsTable;
