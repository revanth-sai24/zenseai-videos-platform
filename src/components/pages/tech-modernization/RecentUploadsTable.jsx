"use client";

import { useMemo, useCallback, useRef, useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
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
} from '@/store/slices/tmSlice';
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
    HiOutlineArrowDownTray,
} from 'react-icons/hi2';

import { useTMAllUploadedFiles, useTMDeleteUploadedFile } from './tmQueries';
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
        return (
            <span className="status-badge-success">
                Successful
            </span>
        );
    } else if (statusLower === 'selected') {
        return <span className="status-badge-selected">Selected</span>;
    } else if (statusLower === 'pending' || statusLower === 'processing' || statusLower === 'in progress') {
        return (
            <span className="status-badge-pending animate-pulse">
                {statusLower === 'processing' ? 'Processing' : 'Pending'}
            </span>
        );
    } else if (statusLower === 'failed' || statusLower === 'error') {
        return (
            <span className="status-badge-failed">
                Failed
            </span>
        );
    }

    return (
        <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
            {params.value || 'Unknown'}
        </span>
    );
};

// Custom cell renderer for actions
const ActionsRenderer = (params) => {
    const { data, context } = params;
    const { onView, onDelete, onRetry, onDownload } = context;

    const handleView = () => {
        if (data.enriched_doc_path) {
            onView(data.enriched_doc_path);
        }
    };

    const handleDownload = () => {
        if (data.file_name) {
            onDownload(data);
        }
    };

    const handleDelete = () => {
        onDelete(data.file_id);
    };

    const handleRetry = () => {
        onRetry(data.file_id);
    };

    const userRole = localStorage.getItem("user_role");

    // Check if processing_type is 'migrate' (for actual code migration files)
    const isMigrationType = data.processing_type?.toLowerCase() === 'migrate';

    // Use case-insensitive status comparison for consistency with KC module
    const statusLower = data.status?.toLowerCase();
    const isSuccessful = statusLower === 'successful' || statusLower === 'success';

    return (
        <div className="flex gap-2 items-center h-full">
            {/* For migration types, show download icon; for others, show view icon */}
            {isMigrationType ? (
                <button
                    onClick={handleDownload}
                    disabled={!isSuccessful}
                    className={`h-8 w-8 flex items-center justify-center rounded ${isSuccessful
                        ? "text-green-600 hover:bg-green-50"
                        : "text-gray-400 cursor-not-allowed"
                        }`}
                    title={!isSuccessful ? "Download available only for successful migrations" : "Download migrated code as .txt"}
                >
                    <HiOutlineArrowDownTray className="h-4 w-4" />
                </button>
            ) : (
                <button
                    onClick={handleView}
                    disabled={!isSuccessful}
                    className={`h-8 w-8 flex items-center justify-center rounded ${isSuccessful
                        ? "text-blue-600 hover:bg-blue-50"
                        : "text-gray-400 cursor-not-allowed"
                        }`}
                >
                    <HiOutlineEye className="h-4 w-4" />
                </button>
            )}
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
                // Use case-insensitive status check for retry button visibility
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
        useAllUploadedFiles: useTMAllUploadedFiles,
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
            // Map API files by name and include their status (case-insensitive)
            const apiFileMap = new Map();
            files.forEach(file => {
                apiFileMap.set(file.file_name, file.status?.toLowerCase());
            });

            // Only remove pending uploads that have been in final state AND exist in DB
            // This prevents premature removal during processing
            pendingUploads.forEach(pendingUpload => {
                const apiStatus = apiFileMap.get(pendingUpload.fileName);
                // Only remove if:
                // 1. File exists in API with final status (successful/failed) - case insensitive
                // 2. The pending upload also has final status (matches API)
                const isFinalApiStatus = apiStatus === 'successful' || apiStatus === 'failed';
                const isFinalPendingStatus = pendingUpload.status === 'successful' || pendingUpload.status === 'failed';

                if (apiStatus && isFinalApiStatus && isFinalPendingStatus) {
                    dispatch(removePendingUpload(pendingUpload.id));
                }
            });
        }
    }, [files, pendingUploads, dispatch]);

    const deleteFileMutation = useTMDeleteUploadedFile({
        onSuccess: (data, fileId) => {
            dispatch(setRecentUploadsLastDeletedId(fileId));
            // toast.success(`File with id ${fileId} deleted successfully`);

            toast.success(data?.message || "File deleted successfully");
            refetch();
        },
        onError: (error) => {
            handleApiError(error, 'Failed to delete file');
            toast.error(error?.response?.data?.message || "Failed to delete file");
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

    const handleDownload = useCallback(async (row) => {
        console.log(`Download item:`, row);
        const baseFileName = row.file_name.split(".")[0]; // Remove extension

        // Check if this is a migration file (processing_type = "migrate")
        const isMigration = row.processing_type?.toLowerCase() === 'migrate';

        try {
            const baseURL = API_URLs.baseURL;

            if (isMigration) {
                // For migration files, use the new code migration download endpoint
                // Pattern: basefilename_streamsets_migration.txt or basefilename_datastage_migration.txt
                const migrationTypes = ['streamsets', 'datastage'];
                let downloadSuccess = false;

                for (const migrationType of migrationTypes) {
                    try {
                        const migrationFileName = `${baseFileName}_${migrationType}_migration.txt`;
                        const downloadUrl = API_URLs.code_migration_download(migrationFileName);

                        // Test if file exists
                        const testResponse = await fetch(downloadUrl, { method: 'HEAD' });
                        if (testResponse.ok) {
                            // File exists, trigger download by navigating to the URL
                            window.location.href = downloadUrl;

                            console.log(`Migration file downloaded successfully: ${migrationFileName}`);
                            toast.success(`File downloaded successfully as ${migrationFileName}`);
                            downloadSuccess = true;
                            break;
                        }
                    } catch (error) {
                        console.log(`Migration file not found for ${migrationType}:`, error);
                    }
                }

                if (downloadSuccess) return;
            }

            // Fallback: Use existing find-output-file API for regular conversion files
            const findResponse = await fetch(API_URLs.find_output_file(baseFileName));

            if (findResponse.ok) {
                const findData = await findResponse.json();
                console.log("Found files:", findData);

                if (findData.recommended) {
                    // Download the recommended file as .txt
                    const filename = findData.recommended.filename;
                    console.log(`Downloading file: ${filename} as .txt`);

                    // Create download URL and trigger download
                    const downloadUrl = API_URLs.download_output_file(filename);

                    // Generate a .txt filename for download
                    const baseNameForDownload = filename.split(".")[0];
                    const downloadName = `${baseNameForDownload}.txt`;

                    const link = document.createElement("a");
                    link.href = downloadUrl;
                    link.download = downloadName;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);

                    console.log(`File downloaded successfully as: ${downloadName}`);
                    toast.success(`File downloaded successfully as ${downloadName}`);
                    return;
                }
            } else {
                const errorData = await findResponse.json();
                console.error("Error finding file:", errorData);
            }
        } catch (error) {
            console.error("Error in download process:", error);
        }

        // If no files found, show error
        const fileType = isMigration ? "migration" : "converted";
        toast.error(`No ${fileType} file found for download for "${row.file_name}".\n\nPlease ensure the processing completed successfully.`);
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

    const handleRetry = useCallback(() => {
        console.log("Refreshing data...");
        refetch();
        toast.loading("Refreshing data from server...", { duration: 2000 });
    }, [refetch]);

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

    // Process type display name mapping for Tech Modernization
    const getProcessTypeDisplayName = (technicalType) => {
        const typeMapping = {
            'Code Migration': 'Code Migration',
            'Tech Modernization': 'Tech Modernization',
            'API Migration': 'API Migration',
            'migrate': 'Code Migration', // Map backend 'migrate' to display name
            'convert': 'Code Migration', // Map backend 'convert' to display name
            'brd_short': 'Business Requirement Document',
            'brd_long': 'Business Requirement Document (Detailed)',
            'tech_doc': 'Technical Document',
            'test_case': 'Test Cases',
            'performance_test_case': 'Performance Test Cases'
        };
        return typeMapping[technicalType] || technicalType;
    };

    // Process data for AG Grid with pending uploads
    const processedData = useMemo(() => {
        // Start with pending uploads FIRST to ensure they always appear
        let allData = [];

        // Add pending uploads first (they should always be visible immediately)
        pendingUploads.forEach(upload => {
            // Normalize file names for comparison (remove extensions if present)
            const uploadFileNameNormalized = upload.fileName?.replace(/\.(sql|py|java|xml|txt)$/i, '').toLowerCase();

            // Check if this file already exists in API files with the same processing type
            const existsInApi = (files || []).some(apiFile => {
                const apiFileNameNormalized = apiFile.file_name?.replace(/\.(sql|py|java|xml|txt)$/i, '').toLowerCase();
                const apiDocType = apiFile.processing_type?.toLowerCase();
                const uploadDocType = upload.docType?.toLowerCase();

                // Match by file name AND document type
                return apiFileNameNormalized === uploadFileNameNormalized &&
                    (apiDocType === uploadDocType ||
                        getProcessTypeDisplayName(apiDocType)?.toLowerCase() === getProcessTypeDisplayName(uploadDocType)?.toLowerCase());
            });

            // Only add if it doesn't exist in API yet
            if (!existsInApi) {
                allData.push({
                    file_id: upload.id,
                    file_name: upload.fileName,
                    repo: upload.repo || 'Code Migration',
                    processing_type_display: getProcessTypeDisplayName(upload.docType || upload.targetLanguage),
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
                processing_type_display: getProcessTypeDisplayName(file.processing_type),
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

        // Apply status filter - handle both 'all'/'All' cases
        if (statusFilter &&
            statusFilter.toLowerCase() !== 'all' &&
            statusFilter !== 'All Status') {
            data = data.filter(row => row.status?.toLowerCase() === statusFilter.toLowerCase());
        }

        // Apply search filter
        if (searchTerm && searchTerm.trim() !== '') {
            const lowerSearchTerm = searchTerm.toLowerCase();
            data = data.filter(row =>
                row.file_name?.toLowerCase().includes(lowerSearchTerm) ||
                row.repo?.toLowerCase().includes(lowerSearchTerm) ||
                row.processing_type?.toLowerCase().includes(lowerSearchTerm) ||
                row.status?.toLowerCase().includes(lowerSearchTerm)
            );
        }

        return data;
    }, [processedData, statusFilter, searchTerm]);

    // Column definitions for AG Grid
    const columnDefs = useMemo(() => [
        { field: 'file_name', headerName: 'File/Folder', flex: 2, minWidth: 200, sortable: true, filter: false, suppressHeaderMenuButton: true },
        { field: 'repo', headerName: 'Repository', flex: 1.5, minWidth: 150, sortable: true, filter: false, suppressHeaderMenuButton: true },
        { field: 'processing_type_display', headerName: 'Process Type', flex: 1.5, minWidth: 140, sortable: true, filter: false, suppressHeaderMenuButton: true },
        { field: 'uploaded_at', headerName: 'Date', flex: 1.5, minWidth: 130, sortable: true, filter: false, valueFormatter: (params) => params.value ? formatDate(params.value) : 'N/A', suppressHeaderMenuButton: true },
        { field: 'status', headerName: 'Status', flex: 1, minWidth: 100, sortable: true, filter: false, cellRenderer: StatusRenderer, suppressHeaderMenuButton: true },
        { field: 'actions', headerName: 'Actions', flex: 1, minWidth: 120, maxWidth: 150, cellRenderer: ActionsRenderer, sortable: false, filter: false, suppressHeaderMenuButton: true }
    ], []);

    // Default column properties
    const defaultColDef = useMemo(() => ({
        resizable: true,
        sortable: true,
        filter: true,
        flex: 1,
        suppressHeaderMenuButton: false
    }), []);

    // Context for action buttons
    const context = useMemo(() => ({
        onView: handleView,
        onDelete: handleDelete,
        onRetry: handleRetry,
        onDownload: handleDownload
    }), [handleView, handleDelete, handleRetry, handleDownload]);

    if (isLoading || deleteFileMutation.isPending) {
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
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-4"></div>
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
                                    <div className="animate-spin h-3 w-3 border border-blue-600 border-t-transparent rounded-full"></div>
                                    Auto-refreshing
                                </span>
                            )}
                        </h3>
                        {/* Static note - always display */}
                        <p className="text-sm text-blue-600 mt-1 font-medium">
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
                                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                        <select
                            value={statusFilter}
                            onChange={(e) => dispatch(setRecentUploadsStatusFilter(e.target.value))}
                            className="px-3 py-2 border border-gray-300 bg-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                            getRowId={(params) => {
                                const id = params.data.file_id || params.data.id || `row-${params.data.file_name}-${params.data.uploaded_at}`;
                                return String(id); // Ensure string ID
                            }}
                            onGridReady={(params) => {
                                params.api.sizeColumnsToFit();
                                // Add event listener for window resize to maintain proper column sizing
                                window.addEventListener('resize', () => {
                                    setTimeout(() => {
                                        if (params.api && !params.api.isDestroyed()) {
                                            params.api.sizeColumnsToFit();
                                        }
                                    }, 100);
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
                            onClick={() => router.push('/modules/tech-modernization/Processed-Files-Tables')}
                            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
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