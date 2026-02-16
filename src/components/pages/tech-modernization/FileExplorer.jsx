"use client";

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import FilePreviewDialog from '@/components/ui/file-preview-dialog';
import {
    HiOutlineFolder,
    HiOutlineFolderOpen,
    HiOutlineDocument,
    HiOutlineDocumentText,
    HiOutlineArrowLeft,
    HiOutlineCheck,
    HiXMark as HiOutlineX,
    HiChevronRight,
    HiChevronDown
} from 'react-icons/hi2';

import {
    selectSelectedRepo,
    selectSelectedOwner,
    selectFolderContents,
    selectCurrentFolderPath,
    selectSelectedFiles,
    selectSelectAll,
    selectFileExplorerLoading,
    selectFolderLoading,
    setCurrentFolderPath,
    setFolderContents,
    toggleFileSelection,
    toggleSelectAll,
    addSelectedFile,
    removeSelectedFile,
    clearSelectedFiles
} from '@/store/slices/tmSlice';
import { useTMRepoContents } from './tmQueries';
import { API_URLs } from '@/lib/apis';

// Custom hook to manage multiple folder content fetches
const useFolderContents = (owner, repo) => {
    const [folderData, setFolderData] = useState({});

    // Fetch root contents
    const rootQuery = useTMRepoContents(owner, repo, '', {
        enabled: !!(owner && repo)
    });

    // Use useEffect to handle data updates safely
    useEffect(() => {
        if (rootQuery.data) {
            const filteredData = rootQuery.data.filter(item =>
                item.type === 'dir' || item.type === 'folder' || (item.type === 'file' && !isImageFile(item.name))
            ) || [];

            setFolderData(prev => {
                // Only update if data has actually changed
                if (JSON.stringify(prev['']) !== JSON.stringify(filteredData)) {
                    return { ...prev, '': filteredData };
                }
                return prev;
            });
        }
    }, [rootQuery.data]);

    return {
        folderData,
        setFolderData,
        isLoading: rootQuery.isLoading,
        error: rootQuery.error
    };
};

// Utility function to check if file is an image
const isImageFile = (filename) => {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.svg', '.webp'];
    return imageExtensions.some(ext => filename.toLowerCase().endsWith(ext));
};

// Helper function to format file sizes
const formatFileSize = (bytes) => {
    if (!bytes) return '';

    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
};

const FileExplorer = () => {
    const dispatch = useDispatch();
    const [previewFile, setPreviewFile] = useState(null);
    const [previewContent, setPreviewContent] = useState('');
    const [previewLoading, setPreviewLoading] = useState(false);
    const [expandedFolders, setExpandedFolders] = useState(new Set([''])); // Root is expanded by default
    const [selectedFolder, setSelectedFolder] = useState(''); // Currently selected folder

    // Stepper states
    const [showStepper, setShowStepper] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [selectedDocumentTypes, setSelectedDocumentTypes] = useState([]);
    const [isGenerating, setIsGenerating] = useState(false);

    const selectedRepo = useSelector(selectSelectedRepo);
    const selectedOwner = useSelector(selectSelectedOwner);
    const selectedFiles = useSelector(selectSelectedFiles);
    const selectAll = useSelector(selectSelectAll);
    const fileExplorerLoading = useSelector(selectFileExplorerLoading);

    // Use custom hook to manage folder contents
    const { folderData, setFolderData, isLoading: isLoadingContents, error: contentsError } = useFolderContents(selectedOwner, selectedRepo);

    // State for managing checked items
    const [checkedItems, setCheckedItems] = useState(new Set());

    // State for tracking loading folders
    const [loadingFolders, setLoadingFolders] = useState(new Set());

    // State for tracking when files are loading
    const [isLoadingFiles, setIsLoadingFiles] = useState(false);

    // Get current files for the selected folder - memoized to prevent infinite re-renders
    const currentFiles = useMemo(() => {
        return folderData[selectedFolder]?.filter(item => item.type === 'file') || [];
    }, [folderData, selectedFolder]);

    // Compute if all current files are selected - this is the real "select all" state
    const areAllCurrentFilesSelected = useMemo(() => {
        if (currentFiles.length === 0) return false;
        return currentFiles.every(file => {
            const filePath = selectedFolder ? `${selectedFolder}/${file.name}` : file.name;
            return selectedFiles.some(selectedFile => {
                if (typeof selectedFile === 'string') {
                    return selectedFile === file.name || selectedFile === filePath;
                }
                return selectedFile.path === filePath;
            });
        });
    }, [currentFiles, selectedFiles, selectedFolder]);

    // Function to fetch folder contents for a specific path using the KC queries pattern
    const fetchFolderContents = useCallback(async (path) => {
        if (folderData[path]) {
            return folderData[path];
        }

        try {
            // Use the same pattern as kcQueries useGet hook
            const endpoint = path
                ? `${API_URLs.tm_repo_contents}/${selectedOwner}/${selectedRepo}/${path}`
                : `${API_URLs.tm_repo_contents}/${selectedOwner}/${selectedRepo}`;

            // Use axios (consistent with kcQueries pattern)
            const response = await axios.get(endpoint);

            if (response.data) {
                const filteredData = response.data?.filter(item =>
                    item.type === 'dir' || item.type === 'folder' || (item.type === 'file' && !isImageFile(item.name))
                ) || [];

                setFolderData(prev => ({
                    ...prev,
                    [path]: filteredData
                }));

                return filteredData;
            }
        } catch (error) {
            console.error('Error fetching folder contents:', error);
        }
        return [];
    }, [folderData, selectedOwner, selectedRepo, setFolderData]);

    const handleFolderToggle = useCallback(async (folderPath) => {
        setExpandedFolders(prev => {
            const newExpanded = new Set(prev);

            if (prev.has(folderPath)) {
                newExpanded.delete(folderPath);
            } else {
                newExpanded.add(folderPath);
                // Fetch contents if not cached (will be handled async)
                if (!folderData[folderPath]) {
                    setLoadingFolders(prev => new Set(prev).add(folderPath));
                    fetchFolderContents(folderPath).finally(() => {
                        setLoadingFolders(prev => {
                            const newSet = new Set(prev);
                            newSet.delete(folderPath);
                            return newSet;
                        });
                    });
                }
            }

            return newExpanded;
        });
    }, [folderData, fetchFolderContents]);

    const handleFolderSelect = useCallback(async (folderPath) => {
        setSelectedFolder(folderPath);

        // Fetch contents if not cached
        if (!folderData[folderPath]) {
            setIsLoadingFiles(true);
            try {
                await fetchFolderContents(folderPath);
            } finally {
                setIsLoadingFiles(false);
            }
        }

        // Update Redux state for backward compatibility
        dispatch(setCurrentFolderPath(folderPath));
    }, [folderData, fetchFolderContents, dispatch]);

    const handleFileSelect = useCallback((fileName) => {
        const filePath = selectedFolder ? `${selectedFolder}/${fileName}` : fileName;
        const file = currentFiles.find(f => f.name === fileName);

        if (file) {
            const fileInfo = {
                name: fileName,
                path: filePath,
                folder: selectedFolder || '',
                type: file.type,
                size: file.size
            };
            dispatch(toggleFileSelection(fileInfo));
        }

        // Also update checkedItems for the file
        if (file) {
            setCheckedItems(prev => {
                const newSet = new Set(prev);
                const isCurrentlySelected = selectedFiles.some(selectedFile => {
                    if (typeof selectedFile === 'string') {
                        return selectedFile === fileName || selectedFile === filePath;
                    }
                    return selectedFile.path === filePath;
                });

                if (isCurrentlySelected) {
                    // File is currently selected, so uncheck it
                    newSet.delete(filePath);
                } else {
                    // File is not selected, so check it
                    newSet.add(filePath);
                }
                return newSet;
            });
        }
    }, [dispatch, currentFiles, selectedFiles, selectedFolder]);

    const handleSelectAllClick = useCallback(() => {
        // Use the new toggleSelectAll with folder context
        dispatch(toggleSelectAll({
            currentFiles,
            folderPath: selectedFolder
        }));

        // Update the checkedItems for the current folder files
        setCheckedItems(prev => {
            const newSet = new Set(prev);
            if (areAllCurrentFilesSelected) {
                // Uncheck all current files
                currentFiles.forEach(file => {
                    const filePath = selectedFolder ? `${selectedFolder}/${file.name}` : file.name;
                    newSet.delete(filePath);
                });
            } else {
                // Check all current files
                currentFiles.forEach(file => {
                    const filePath = selectedFolder ? `${selectedFolder}/${file.name}` : file.name;
                    newSet.add(filePath);
                });
            }
            return newSet;
        });
    }, [dispatch, areAllCurrentFilesSelected, currentFiles, selectedFiles, selectedFolder]);

    // Stepper handler functions
    const handleProceedClick = useCallback(() => {
        if (selectedFiles.length === 0) {
            alert('Please select at least one file to proceed.');
            return;
        }
        setShowStepper(true);
        setCurrentStep(0);
    }, [selectedFiles]);

    const handleNextStep = useCallback(() => {
        if (currentStep < 1) {
            setCurrentStep(currentStep + 1);
        }
    }, [currentStep]);

    const handlePreviousStep = useCallback(() => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    }, [currentStep]);

    const handleDocumentTypeToggle = useCallback((docType) => {
        setSelectedDocumentTypes(prev => {
            const newTypes = prev.includes(docType)
                ? prev.filter(type => type !== docType)
                : [...prev, docType];
            return newTypes;
        });
    }, []);

    const handleFinish = useCallback(() => {
        if (selectedDocumentTypes.length === 0) {
            alert('Please select at least one document type.');
            return;
        }
        // Navigate to dashboard or process documents
        console.log('Processing documents with types:', selectedDocumentTypes);
        console.log('Selected files:', selectedFiles);

        // You can add navigation logic here
        // Example: router.push('/dashboard');

        // For now, just show generation state
        setIsGenerating(true);

        // Simulate generation process
        setTimeout(() => {
            setIsGenerating(false);
            alert('Documents generated successfully! Redirecting to dashboard...');
            // Add actual navigation here
        }, 3000);
    }, [selectedDocumentTypes, selectedFiles]);

    const handleClearSelection = useCallback(() => {
        dispatch(clearSelectedFiles());
        setCheckedItems(new Set());
    }, [dispatch]);

    const handlePreviewFile = useCallback(async (item) => {
        if (item.type !== 'file') return;

        setPreviewFile(item);
        setPreviewLoading(true);

        try {
            const filePath = selectedFolder ? `${selectedFolder}/${item.name}` : item.name;
            const url = `${API_URLs.tm_repo_contents}/${selectedOwner}/${selectedRepo}/${filePath}?raw=true`;
            const response = await axios.get(url);

            if (response.data) {
                setPreviewContent(response.data);
            } else {
                setPreviewContent('Failed to load file content.');
            }
        } catch (error) {
            setPreviewContent('Error loading file content.');
        } finally {
            setPreviewLoading(false);
        }
    }, [selectedFolder, selectedOwner, selectedRepo]);

    // Recursive component to render folder tree - memoized to prevent unnecessary re-renders
    const FolderTreeNode = useMemo(() => {
        const FolderTreeNodeComponent = ({ folderPath, level = 0 }) => {
            const contents = folderData[folderPath] || [];
            const folders = contents.filter(item => item.type === 'dir' || item.type === 'folder');
            const isExpanded = expandedFolders.has(folderPath);
            const isSelected = selectedFolder === folderPath;
            const folderName = folderPath === '' ? 'root' : folderPath.split('/').pop();
            const fileCount = contents.filter(item => item.type === 'file').length;

            return (
                <div className="select-none">
                    <div
                        className={`flex items-center space-x-2 p-2 rounded-lg cursor-pointer transition-all duration-200 group ${isSelected
                            ? 'bg-blue-100 border border-blue-200 shadow-sm'
                            : 'hover:bg-white hover:shadow-sm border border-transparent hover:border-gray-200'
                            }`}
                        style={{ paddingLeft: `${12 + level * 20}px` }}
                        onClick={() => handleFolderSelect(folderPath)}
                    >
                        <div
                            className="flex items-center justify-center w-5 h-5 hover:bg-gray-100 rounded transition-colors"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleFolderToggle(folderPath);
                            }}
                        >
                            {loadingFolders.has(folderPath) ? (
                                <div className="w-3 h-3 border border-blue-900 border-t-transparent rounded-full animate-spin"></div>
                            ) : folders.length > 0 ? (
                                isExpanded ?
                                    <HiChevronDown className="h-3 w-3 text-gray-600" /> :
                                    <HiChevronRight className="h-3 w-3 text-gray-600" />
                            ) : (
                                <div className="w-3 h-3" />
                            )}
                        </div>

                        <div className={`flex items-center justify-center w-6 h-6 rounded transition-colors ${isSelected ? 'bg-blue-50' : 'bg-gray-100 group-hover:bg-gray-200'
                            }`}>
                            {loadingFolders.has(folderPath) ? (
                                <div className="w-4 h-4 border border-blue-900 border-t-transparent rounded-full animate-spin"></div>
                            ) : isExpanded ?
                                <HiOutlineFolderOpen className="h-4 w-4 text-blue-900" /> :
                                <HiOutlineFolder className="h-4 w-4 text-blue-900" />
                            }
                        </div>

                        <div className="flex-1 flex items-center justify-between min-w-0">
                            <span className={`text-sm truncate ${isSelected
                                ? 'font-semibold text-blue-800'
                                : 'font-medium text-gray-700 group-hover:text-gray-900'
                                }`}>
                                {folderName}
                            </span>

                            {fileCount > 0 && (
                                <Badge
                                    variant="secondary"
                                    className={`text-xs ml-2 flex-shrink-0 ${isSelected
                                        ? 'bg-blue-200 text-blue-800 border-blue-300'
                                        : 'bg-gray-200 text-gray-600 border-gray-300 group-hover:bg-gray-300'
                                        }`}
                                >
                                    {fileCount}
                                </Badge>
                            )}
                        </div>
                    </div>

                    {isExpanded && (
                        <div className="mt-1 space-y-1">
                            {folders.map((folder, idx) => (
                                <FolderTreeNodeComponent
                                    key={`${folderPath}-${folder.name}-${idx}`}
                                    folderPath={folderPath ? `${folderPath}/${folder.name}` : folder.name}
                                    level={level + 1}
                                />
                            ))}
                        </div>
                    )}
                </div>
            );
        };

        return FolderTreeNodeComponent;
    }, [folderData, expandedFolders, selectedFolder, handleFolderSelect, handleFolderToggle, loadingFolders]);

    const getFileIcon = useCallback((item) => {
        const extension = item.name.split('.').pop()?.toLowerCase();
        const iconClass = "h-5 w-5";

        switch (extension) {
            case 'js':
            case 'jsx':
                return <div className="text-yellow-600"><HiOutlineDocument className={iconClass} /></div>;
            case 'ts':
            case 'tsx':
                return <div className="text-blue-900"><HiOutlineDocument className={iconClass} /></div>;
            case 'py':
                return <div className="text-green-600"><HiOutlineDocument className={iconClass} /></div>;
            case 'java':
                return <div className="text-red-600"><HiOutlineDocument className={iconClass} /></div>;
            case 'sql':
                return <div className="text-purple-600"><HiOutlineDocument className={iconClass} /></div>;
            case 'json':
                return <div className="text-orange-600"><HiOutlineDocument className={iconClass} /></div>;
            case 'xml':
            case 'html':
                return <div className="text-pink-600"><HiOutlineDocument className={iconClass} /></div>;
            case 'css':
            case 'scss':
                return <div className="text-indigo-600"><HiOutlineDocument className={iconClass} /></div>;
            case 'md':
                return <div className="text-gray-600"><HiOutlineDocumentText className={iconClass} /></div>;
            case 'txt':
                return <div className="text-gray-500"><HiOutlineDocumentText className={iconClass} /></div>;
            default:
                return <div className="text-gray-500"><HiOutlineDocument className={iconClass} /></div>;
        }
    }, []);

    const getFileExtension = useCallback((filename) => {
        const ext = filename.split('.').pop();
        return ext ? `.${ext}` : '';
    }, []);


    if (isLoadingContents || fileExplorerLoading) {
        return (
            <div className="w-full max-w-7xl mx-auto shadow-lg border border-gray-200 bg-white rounded-lg">
                <div className="p-8">
                    <div className="flex flex-col items-center justify-center py-12">
                        <div className="relative">
                            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-900 rounded-full animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <HiOutlineFolder className="w-6 h-6 text-blue-900" />
                            </div>
                        </div>
                        <div className="mt-6 text-center">
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">Loading Repository</h3>
                            <p className="text-sm text-gray-600 mb-1">Fetching repository contents...</p>
                            <p className="text-xs text-gray-500">
                                {selectedOwner}/{selectedRepo}
                            </p>
                        </div>
                        <div className="mt-4 w-64 bg-gray-200 rounded-full h-1">
                            <div className="bg-blue-900 h-1 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (contentsError) {
        return (
            <div className="w-full max-w-7xl mx-auto shadow-lg border border-red-200 bg-white rounded-lg">
                <div className="p-8">
                    <div className="text-center">
                        <div className="p-4 bg-red-50 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-red-800 mb-2">Repository Load Error</h3>
                        <p className="text-sm text-red-600 mb-4 max-w-md mx-auto">
                            {contentsError.message || 'Failed to fetch repository data. Please check your connection and try again.'}
                        </p>
                        <div className="space-y-3">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => window.location.reload()}
                                className="border-red-300 text-red-700 hover:bg-red-50"
                            >
                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                Try Again
                            </Button>
                            <div className="text-xs text-gray-500">
                                Repository: {selectedOwner}/{selectedRepo}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full bg-gray-50">
            <div className="w-full bg-white shadow-lg border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200 rounded-t-lg p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="p-3 bg-white rounded-lg shadow-sm border border-gray-200">
                                <HiOutlineFolder className="h-6 w-6 text-blue-900" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
                                    <span>File Explorer</span>
                                </h1>
                                <div className="flex items-center space-x-2 mt-1">
                                    <Badge variant="outline" className="text-sm font-medium border-blue-200 text-blue-950 bg-blue-50">
                                        {selectedOwner}/{selectedRepo}
                                    </Badge>
                                    <span className="text-sm text-gray-500">•</span>
                                    <span className="text-sm text-gray-600">Interactive file browser</span>
                                </div>
                            </div>
                        </div>
                        {selectedFiles.length > 0 && (
                            <div className="flex items-center space-x-3">
                                <div className="flex items-center space-x-2 bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-200">
                                    <div className="w-2 h-2 bg-blue-900 rounded-full animate-pulse"></div>
                                    <Badge variant="default" className="bg-blue-900 hover:bg-blue-950">
                                        {selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''} selected
                                    </Badge>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleClearSelection}
                                    className="h-9 px-3 hover:bg-white hover:shadow-sm border border-transparent hover:border-gray-200 transition-all"
                                >
                                    <HiOutlineX className="h-4 w-4 mr-1" />
                                    Clear
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* Enhanced Breadcrumb */}
                    <div className="flex items-center justify-between mt-4 p-3 bg-white rounded-lg shadow-sm border border-gray-200">
                        <div className="flex items-center space-x-2 text-sm">
                            <HiOutlineFolder className="h-4 w-4 text-gray-500" />
                            <span className="font-medium text-gray-700">Current Path:</span>
                            <div className="flex items-center space-x-1">
                                <span className="px-2 py-1 bg-gray-100 rounded text-gray-700 font-mono text-xs">
                                    /{selectedFolder || 'root'}
                                </span>
                            </div>
                        </div>
                        {currentFiles.length > 0 && (
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                                <div className="flex items-center space-x-1">
                                    <HiOutlineDocumentText className="h-4 w-4" />
                                    <span className="font-medium">{currentFiles.length}</span>
                                    <span>files</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="p-0">
                    <div className="flex h-[600px]">
                        {/* Left Panel - Enhanced Folder Tree */}
                        <div className="w-1/2 border-r border-gray-200 bg-gradient-to-b from-gray-50 to-gray-100">
                            <div className="p-4 border-b border-gray-200 bg-white">
                                <div className="flex items-center space-x-2">
                                    <div className="p-1.5 bg-blue-50 rounded">
                                        <HiOutlineFolder className="h-4 w-4 text-blue-900" />
                                    </div>
                                    <h3 className="font-semibold text-sm text-gray-800">
                                        Folder Structure
                                    </h3>
                                </div>
                                <div className="mt-2 text-xs text-gray-500">
                                    Click folders to explore • Click names to select
                                </div>
                            </div>
                            <ScrollArea className="h-[540px]">
                                <div className="p-4">
                                    {isLoadingContents ? (
                                        <div className="space-y-3">
                                            {/* Loading skeleton for folder tree */}
                                            {[1, 2, 3, 4, 5].map((item) => (
                                                <div key={item} className="flex items-center space-x-3 p-3 rounded-lg bg-white border border-gray-200">
                                                    <div className="flex items-center space-x-2">
                                                        <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
                                                        <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
                                                    </div>
                                                    <div className="flex-1 space-y-2">
                                                        <div className="h-3 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                                                        <div className="h-2 bg-gray-100 rounded w-1/2 animate-pulse"></div>
                                                    </div>
                                                    <div className="w-6 h-4 bg-gray-200 rounded animate-pulse"></div>
                                                </div>
                                            ))}
                                            <div className="flex items-center justify-center py-8">
                                                <div className="flex items-center space-x-3 text-blue-900">
                                                    <div className="w-5 h-5 border-2 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
                                                    <span className="text-sm font-medium">Loading folder structure...</span>
                                                </div>
                                            </div>
                                        </div>
                                    ) : contentsError ? (
                                        <div className="flex flex-col items-center justify-center py-12 space-y-4">
                                            <div className="p-4 bg-red-50 rounded-full">
                                                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-sm font-medium text-red-700 mb-1">Failed to load folder structure</p>
                                                <p className="text-xs text-red-600">{contentsError?.message || 'Unknown error occurred'}</p>
                                            </div>
                                            <button
                                                onClick={() => window.location.reload()}
                                                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
                                            >
                                                Retry
                                            </button>
                                        </div>
                                    ) : (
                                        <FolderTreeNode folderPath="" />
                                    )}
                                </div>
                            </ScrollArea>
                        </div>

                        {/* Right Panel - Enhanced Files Table */}
                        <div className="flex-1 flex flex-col bg-white">
                            <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-white to-gray-50">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="p-2 bg-green-50 rounded-lg">
                                            <HiOutlineDocument className="h-5 w-5 text-green-600" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-lg text-gray-800">
                                                Files in {selectedFolder || 'root'}
                                            </h3>
                                            <div className="text-sm text-gray-500 mt-1">
                                                {currentFiles.length === 0 ? 'No files to display' : `${currentFiles.length} files available`}
                                            </div>
                                        </div>
                                    </div>
                                    {currentFiles.length > 0 && (
                                        <div className="flex items-center space-x-4">
                                            <div className="flex items-center space-x-3 bg-white rounded-lg px-4 py-3 shadow-sm border border-gray-200">
                                                <Checkbox
                                                    checked={areAllCurrentFilesSelected}
                                                    onCheckedChange={handleSelectAllClick}
                                                    id="select-all-files"
                                                    className="data-[state=checked]:bg-blue-900 data-[state=checked]:border-blue-900"
                                                />
                                                <label htmlFor="select-all-files" className="text-sm font-medium cursor-pointer text-gray-700">
                                                    Select All ({currentFiles.length})
                                                </label>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <ScrollArea className="flex-1 bg-gray-50">
                                {isLoadingFiles ? (
                                    <div className="p-6">
                                        <div className="space-y-3">
                                            {/* Loading skeleton for files */}
                                            {[1, 2, 3, 4].map((item) => (
                                                <div key={item} className="flex items-center space-x-5 p-5 border-b bg-white border-gray-200">
                                                    <div className="w-5 h-5 bg-gray-200 rounded animate-pulse"></div>
                                                    <div className="w-12 h-12 bg-gray-200 rounded-xl animate-pulse"></div>
                                                    <div className="flex-1 space-y-2">
                                                        <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse"></div>
                                                        <div className="h-3 bg-gray-100 rounded w-1/3 animate-pulse"></div>
                                                    </div>
                                                    <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex items-center justify-center py-8">
                                            <div className="flex items-center space-x-3 text-blue-900">
                                                <div className="w-5 h-5 border-2 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
                                                <span className="text-sm font-medium">Loading files...</span>
                                            </div>
                                        </div>
                                    </div>
                                ) : currentFiles.length > 0 ? (
                                    <div className="p-6">
                                        <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                                            <ul className="divide-y divide-gray-200">
                                                {currentFiles.map((file, index) => (
                                                    <li
                                                        key={`${selectedFolder}-${file.name}-${index}`}
                                                        className={`flex items-center px-4 py-4 transition-all duration-200 hover:bg-blue-50 ${(() => {
                                                            const filePath = selectedFolder ? `${selectedFolder}/${file.name}` : file.name;
                                                            const isSelected = selectedFiles.some(selectedFile => {
                                                                if (typeof selectedFile === 'string') {
                                                                    return selectedFile === file.name || selectedFile === filePath;
                                                                }
                                                                return selectedFile.path === filePath;
                                                            });
                                                            return isSelected ? 'bg-blue-50' : 'bg-white';
                                                        })()}`}
                                                    >
                                                        <Checkbox
                                                            checked={(() => {
                                                                const filePath = selectedFolder ? `${selectedFolder}/${file.name}` : file.name;
                                                                return selectedFiles.some(selectedFile => {
                                                                    if (typeof selectedFile === 'string') {
                                                                        return selectedFile === file.name || selectedFile === filePath;
                                                                    }
                                                                    return selectedFile.path === filePath;
                                                                });
                                                            })()}
                                                            onCheckedChange={() => handleFileSelect(file.name)}
                                                            className="flex-shrink-0 data-[state=checked]:bg-blue-900 data-[state=checked]:border-blue-900 h-5 w-5 mr-3"
                                                        />
                                                        <div className="flex-shrink-0 p-2 bg-gray-100 rounded-lg mr-3">
                                                            {getFileIcon(file)}
                                                        </div>
                                                        <span className="text-base font-semibold text-gray-900 truncate flex-1">{file.name}</span>
                                                        <Badge variant="outline" className="text-xs flex-shrink-0 border-gray-300 text-gray-600 px-2 py-1 ml-2">
                                                            {getFileExtension(file.name)}
                                                        </Badge>
                                                        {(() => {
                                                            const filePath = selectedFolder ? `${selectedFolder}/${file.name}` : file.name;
                                                            const isSelected = selectedFiles.some(selectedFile => {
                                                                if (typeof selectedFile === 'string') {
                                                                    return selectedFile === file.name || selectedFile === filePath;
                                                                }
                                                                return selectedFile.path === filePath;
                                                            });
                                                            return isSelected && (
                                                                <div className="flex items-center space-x-2 ml-4">
                                                                    <HiOutlineCheck className="h-5 w-5 text-blue-900" />
                                                                    <span className="text-sm text-blue-900 font-medium">Selected</span>
                                                                </div>
                                                            );
                                                        })()}
                                                        {/* File meta info */}
                                                        <div className="flex flex-col items-end ml-6 text-xs text-gray-500 min-w-[120px]">
                                                            {file.size && (
                                                                <div className="flex items-center space-x-1">
                                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                                                    </svg>
                                                                    <span className="font-medium">{formatFileSize(file.size)}</span>
                                                                </div>
                                                            )}
                                                            <div className="flex items-center space-x-1 mt-1">
                                                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                                                                </svg>
                                                                <span>Modified: {file.lastModified || 'Unknown'}</span>
                                                            </div>
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full text-gray-500 p-12">
                                        <div className="p-8 bg-gray-100 rounded-full mb-6">
                                            <HiOutlineDocument className="h-20 w-20 text-gray-400" />
                                        </div>
                                        <p className="text-xl font-medium mb-3 text-gray-700">No files found</p>
                                        <p className="text-base text-center text-gray-500 max-w-lg">
                                            {selectedFolder === ''
                                                ? 'Navigate through the folder structure on the left to view files'
                                                : `The folder "${selectedFolder}" doesn't contain any files or all files are filtered out`
                                            }
                                        </p>
                                        <div className="mt-6 px-4 py-2 bg-blue-50 rounded-lg text-sm text-blue-900">
                                            💡 Tip: Click on folders in the left panel to explore their contents
                                        </div>
                                    </div>
                                )}
                            </ScrollArea>
                        </div>
                    </div>
                </div>
            </div>

            {/* File Preview Dialog */}
            {previewFile && (
                <FilePreviewDialog
                    fileName={previewFile.name}
                    fileContent={previewLoading ? 'Loading file content...' : previewContent}
                    open={!!previewFile}
                    onOpenChange={(open) => {
                        if (!open) {
                            setPreviewFile(null);
                        }
                    }}
                />
            )}
        </div>
    );
};

export default FileExplorer;