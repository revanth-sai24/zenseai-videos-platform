"use client";

import React, { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import {
    FiDatabase,
    FiCloud,
    FiTable,
    FiCheck,
    FiChevronRight,
    FiArrowRight,
    FiSearch,
    FiDownload,
    FiSettings
} from 'react-icons/fi';
import { SiSnowflake, SiPostgresql, SiMysql, SiAmazons3, SiAmazonwebservices } from 'react-icons/si';
import { HiOutlineCloud } from 'react-icons/hi2'; // Using HiOutlineCloud as Azure icon
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    toggleTableSelection,
    setSelectedTables,
    markStepCompleted,
    nextStep,
    setMddDownloadStarted,
    setMddShowConfigForm,
    setTableSearchTerm,
    updateSourceTables,
    setConnectionResults,
    setMddConfigureMddClicked
} from '@/store/slices/data_ingestion/stepperSlice';
import {
    useEstablishConnections,
    useDownloadCode
} from './StepperQueries';

const getSourceIcon = (type) => {
    switch (type) {
        case 'SNOWFLAKE':
            return SiSnowflake;
        case 'POSTGRESQL':
        case 'POSTGRES':
            return SiPostgresql;
        case 'MYSQL':
            return SiMysql;
        case 'SQL_SERVER':
        case 'SQLSERVER':
            return FiDatabase;
        case 'ORACLE':
            return FiDatabase;
        default:
            return FiDatabase;
    }
};

const getTargetIcon = (type) => {
    switch (type) {
        case 'S3':
        case 'AWS_S3':
            return SiAmazons3;
        case 'AWS':
        case 'AMAZON':
            return SiAmazonwebservices;
        case 'ADLS':
        case 'AZURE':
            return HiOutlineCloud;
        default:
            return FiCloud;
    }
};

const TableSelection = () => {
    const dispatch = useDispatch();
    const {
        selectedSource,
        selectedTarget,
        sourceTables,
        selectedTables,
        tableSearchTerm,
        mddConfiguration,
        isLoading
    } = useSelector((state) => state.stepper);

    const { downloadStarted } = mddConfiguration;

    // Establish connections mutation
    const userId = 1; // TODO: Get from auth context
    const establishConnectionsMutation = useEstablishConnections();

    // Download code mutation
    const downloadCodeMutation = useDownloadCode();

    // Track if connection is being established to prevent duplicate calls
    const connectionAttemptRef = useRef(false);

    // Reset connection attempt flag when source or target changes
    useEffect(() => {
        connectionAttemptRef.current = false;
    }, [selectedSource?.id, selectedTarget?.id]);

    // Prepare data before any conditional returns
    const availableTables = sourceTables[selectedSource?.id] || [];
    const selectedTablesArray = Array.isArray(selectedTables) ? selectedTables : [];

    // Filter tables based on search term - simple variable, no memoization
    const filteredTables = !tableSearchTerm.trim()
        ? availableTables
        : availableTables.filter(table =>
            table.toLowerCase().includes(tableSearchTerm.toLowerCase())
        );

    // Handle mutation success/error with useEffect to prevent multiple calls
    useEffect(() => {
        if (establishConnectionsMutation.isSuccess && establishConnectionsMutation.data) {
            const data = establishConnectionsMutation.data;
            if (data.success) {
                // Update Redux with connection results
                dispatch(setConnectionResults({
                    sourceConnection: data.source_connection,
                    targetConnection: data.target_connection
                }));

                // Update source tables
                if (data.source_connection?.tables) {
                    dispatch(updateSourceTables({
                        sourceId: selectedSource?.id,
                        tables: data.source_connection.tables
                    }));
                }

                console.log('✅ Connections established successfully');
                connectionAttemptRef.current = false; // Reset flag on success
            }
        }

        if (establishConnectionsMutation.isError) {
            console.error('❌ Failed to establish connections:', establishConnectionsMutation.error);
            connectionAttemptRef.current = false; // Reset flag on error
        }
    }, [establishConnectionsMutation.isSuccess, establishConnectionsMutation.isError, establishConnectionsMutation.data, dispatch, selectedSource?.id]);

    // Handle download code mutation results
    useEffect(() => {
        if (downloadCodeMutation.isSuccess) {
            console.log('✅ Code downloaded successfully via API');
        }

        if (downloadCodeMutation.isError) {
            console.error('❌ Failed to download code via API:', downloadCodeMutation.error);
        }
    }, [downloadCodeMutation.isSuccess, downloadCodeMutation.isError, downloadCodeMutation.error]);

    // Establish connections when component mounts (if not already done)
    useEffect(() => {
        if (selectedSource && selectedTarget && !selectedSource.db_id && selectedSource._apiData && !connectionAttemptRef.current && !establishConnectionsMutation.isPending) {
            connectionAttemptRef.current = true; // Set flag to prevent duplicate calls

            // Fix the resource_type to use the correct database type
            const sourceParams = {
                ...selectedSource._apiData,
                resource_type: selectedSource._apiData.config_json?.database_type ||
                    selectedSource.type?.toLowerCase() ||
                    selectedSource.db_type?.toLowerCase() ||
                    'postgresql'
            };

            const targetParams = {
                ...selectedTarget._apiData,
                resource_type: selectedTarget._apiData.config_json?.db_type ||
                    selectedTarget.type?.toLowerCase() ||
                    selectedTarget.db_type?.toLowerCase() ||
                    'storage'
            };

            const payload = {
                user_id: userId,
                source_conn_params: sourceParams,
                target_conn_params: targetParams
            };
            establishConnectionsMutation.mutate(payload);
        }
    }, [selectedSource?.id, selectedTarget?.id, userId]); // Use only IDs in dependency array

    // Show loading state while establishing connections
    if (establishConnectionsMutation.isPending) {
        return (
            <div className="min-h-[500px] flex items-center justify-center">
                <div className="flex flex-col items-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
                    <span className="text-gray-600 text-lg">Establishing connections and fetching tables...</span>
                </div>
            </div>
        );
    }

    // Defensive checks to ensure we have valid data
    if (!selectedSource || !selectedTarget) {
        return (
            <div className="p-8 text-center">
                <p className="text-gray-500">Please select both source and target before proceeding.</p>
            </div>
        );
    }    // Ensure icons are valid React components
    const SourceIcon = getSourceIcon(selectedSource?.type) || FiDatabase;
    const TargetIcon = getTargetIcon(selectedTarget?.type) || FiCloud;

    const handleTableToggle = (tableId) => {
        dispatch(toggleTableSelection(tableId));
    };

    const handleSelectAll = () => {
        if (selectedTablesArray.length === filteredTables.length) {
            // Deselect all filtered tables
            const remainingSelected = selectedTablesArray.filter(table => !filteredTables.includes(table));
            dispatch(setSelectedTables(remainingSelected));
        } else {
            // Select all filtered tables
            const newSelected = [...new Set([...selectedTablesArray, ...filteredTables])];
            dispatch(setSelectedTables(newSelected));
        }
    };

    const handleProceed = () => {
        dispatch(markStepCompleted(2));
        dispatch(nextStep());
    };

    const downloadPipelineFile = (content, filename) => {
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    };

    const handleDownload = async () => {
        dispatch(setMddDownloadStarted(true));

        try {
            // Prepare payload for download code API - use correct resource types
            const sourceResourceType = selectedSource?._apiData?.config_json?.database_type ||
                selectedSource?.db_type?.toLowerCase() ||
                selectedSource?.type?.toLowerCase() ||
                'postgresql';

            const targetResourceType = selectedTarget?._apiData?.config_json?.db_type ||
                selectedTarget?.db_type?.toLowerCase() ||
                selectedTarget?.type?.toLowerCase() ||
                'storage';

            const payload = {
                user_id: userId,
                source_conn_params: {
                    config_json: {
                        connection_name: selectedSource?.name,
                        database: selectedSource?.config?.database || selectedSource?._apiData?.config_json?.database,
                        database_type: sourceResourceType,
                        host: selectedSource?.config?.host || selectedSource?._apiData?.config_json?.host,
                        name: selectedSource?.name,
                        password: selectedSource?.config?.password || selectedSource?._apiData?.config_json?.password,
                        port: selectedSource?.config?.port || selectedSource?._apiData?.config_json?.port,
                        schema: selectedSource?.config?.schema || selectedSource?._apiData?.config_json?.schema || "public",
                        username: selectedSource?.config?.username || selectedSource?._apiData?.config_json?.username,
                    },
                    connection_name: selectedSource?.name,
                    connection_status: "ACTIVE",
                    required_fields: selectedSource?.required_fields || ["host", "port", "username", "password", "database"],
                    resource_type: sourceResourceType,
                    user_id: userId
                },
                target_conn_params: {
                    config_json: {
                        account_name: selectedTarget?.config?.account_name || selectedTarget?._apiData?.config_json?.account_name,
                        client_id: selectedTarget?.config?.client_id || selectedTarget?._apiData?.config_json?.client_id,
                        client_secret: selectedTarget?.config?.client_secret || selectedTarget?._apiData?.config_json?.client_secret,
                        connection_name: selectedTarget?.name,
                        container_name: selectedTarget?.config?.container_name || selectedTarget?._apiData?.config_json?.container_name,
                        db_type: targetResourceType,
                        directory_path: selectedTarget?.config?.directory_path || selectedTarget?._apiData?.config_json?.directory_path,
                        name: selectedTarget?.name,
                        tenant_id: selectedTarget?.config?.tenant_id || selectedTarget?._apiData?.config_json?.tenant_id,
                    },
                    connection_name: selectedTarget?.name,
                    connection_status: "ACTIVE",
                    required_fields: selectedTarget?.required_fields || ["account_name", "account_key", "container"],
                    resource_type: targetResourceType,
                    user_id: userId
                },
                selected_tables: selectedTablesArray,
                selected_schema: selectedSource?.config?.schema || selectedSource?._apiData?.config_json?.schema || "public"
            };

            console.log('📤 Download Code API Payload:', JSON.stringify(payload, null, 2));

            // Call the download code API
            const response = await downloadCodeMutation.mutateAsync(payload);

            // Handle the response - check multiple possible response structures
            let codeContent = null;
            if (response?.code) {
                codeContent = response.code;
            } else if (response?.data?.code) {
                codeContent = response.data.code;
            } else if (response?.pipeline_code) {
                codeContent = response.pipeline_code;
            } else if (typeof response === 'string') {
                codeContent = response;
            }

            if (codeContent) {
                // Generate filename based on pipeline configuration - use the correct resource types
                const sourceType = sourceResourceType;
                const targetType = targetResourceType;
                const timestamp = new Date().toISOString().split('T')[0];
                const filename = `${sourceType}_to_${targetType}_pipeline_${timestamp}.py`;

                // Download the file
                downloadPipelineFile(codeContent, filename);
                console.log('Pipeline code downloaded successfully from API');
            } else {
                throw new Error('Invalid response from download code API - no code content found');
            }

            dispatch(setMddDownloadStarted(false));
        } catch (error) {
            console.error('Error downloading pipeline code:', error);
            dispatch(setMddDownloadStarted(false));
        }
    };

    const handleConfigureMdd = () => {
        // Set the flag that Configure MDD was clicked
        dispatch(setMddConfigureMddClicked(true));
        // Show the MDD configuration form
        dispatch(setMddShowConfigForm(true));
        // Mark current step as completed and proceed to step 3
        dispatch(markStepCompleted(2));
        dispatch(nextStep());
    };

    const canProceed = selectedTablesArray.length > 0;

    return (
        <div className="p-4">
            {/* Header removed */}

            <div className="grid lg:grid-cols-1 gap-6">
                {/* Table Selection Section */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-4"
                >
                    {/* Table Selection */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h4 className="text-base font-semibold text-gray-900">Available Tables</h4>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleSelectAll}
                                className="text-xs px-3 py-1"
                            >
                                {selectedTablesArray.length === filteredTables.length && filteredTables.length > 0 ? 'Deselect All' : 'Select All'}
                            </Button>
                        </div>

                        {/* Search Box */}
                        <div className="relative">
                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <Input
                                type="text"
                                placeholder="Search tables..."
                                value={tableSearchTerm}
                                onChange={(e) => dispatch(setTableSearchTerm(e.target.value))}
                                className="pl-10 h-9 text-sm"
                            />
                        </div>

                        {/* Tables List with conditional height */}
                        <div className={cn(
                            "space-y-2 border rounded-lg p-3",
                            filteredTables.length > 10 ? "max-h-80 overflow-y-auto" : "max-h-64"
                        )}>
                            {filteredTables.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                    <FiTable className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                                    <p className="text-sm">
                                        {tableSearchTerm ? 'No tables found matching your search' : 'No tables available'}
                                    </p>
                                </div>
                            ) : (
                                filteredTables.map((table, index) => {
                                    const isSelected = selectedTablesArray.includes(table);

                                    return (
                                        <motion.div
                                            key={table}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            className={cn(
                                                "flex items-center space-x-2 p-2 rounded border cursor-pointer transition-all duration-200",
                                                isSelected
                                                    ? "bg-blue-50 border-blue-200 shadow-sm"
                                                    : "bg-white border-gray-200 hover:bg-gray-50"
                                            )}
                                            onClick={() => handleTableToggle(table)}
                                        >
                                            <Checkbox
                                                checked={isSelected}
                                                className="pointer-events-none scale-75"
                                            />
                                            <div className="flex-1 flex items-center space-x-2">
                                                <FiTable className={cn(
                                                    "w-3 h-3",
                                                    isSelected ? "text-blue-900" : "text-gray-400"
                                                )} />
                                                <span className={cn(
                                                    "font-medium text-sm",
                                                    isSelected ? "text-blue-900" : "text-gray-700"
                                                )}>
                                                    {table}
                                                </span>
                                            </div>
                                            {isSelected && (
                                                <motion.div
                                                    initial={{ scale: 0 }}
                                                    animate={{ scale: 1 }}
                                                    className="w-4 h-4 bg-blue-900 rounded-full flex items-center justify-center"
                                                >
                                                    <FiCheck className="w-2 h-2 text-white" />
                                                </motion.div>
                                            )}
                                        </motion.div>
                                    );
                                })
                            )}
                        </div>

                        {/* Action Buttons */}
                        {canProceed && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="flex justify-center space-x-4 pt-4"
                            >
                                <Button
                                    onClick={handleDownload}
                                    disabled={downloadStarted || downloadCodeMutation.isPending}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-900 hover:bg-blue-900 text-white font-medium rounded-md shadow-sm transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                                >
                                    {(downloadStarted || downloadCodeMutation.isPending) ? (
                                        <>
                                            <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            <span>Downloading...</span>
                                        </>
                                    ) : (
                                        <>
                                            <FiDownload className="w-4 h-4" />
                                            <span>Download Pipeline Code</span>
                                        </>
                                    )}
                                </Button>

                                <Button
                                    onClick={handleConfigureMdd}
                                    className="flex items-center gap-2 px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white font-medium rounded-md shadow-sm transition-colors duration-200 text-sm"
                                >
                                    <FiSettings className="w-4 h-4" />
                                    <span>Configure MDD Framework</span>
                                </Button>
                            </motion.div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default TableSelection;
