"use client";

import React, { useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import {
    FiDatabase,
    FiCheck,
    FiChevronUp,
    FiChevronDown,
    FiSettings,
    FiUploadCloud,
} from 'react-icons/fi';
import { IoRocketOutline } from "react-icons/io5";
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { setConnectionExpanded } from '@/store/slices/data_ingestion/stepperSlice';

// Memoized Connection Card Component
const ConnectionCard = React.memo(({ title, type, connection, icon: Icon, colorScheme, completedSteps, effectiveTables, onToggleExpanded, isExpanded }) => {
    // Determine connection status based on requirements
    const connectionStatus = useMemo(() => {
        let isConnected = false;
        let status = 'pending';

        if (type === 'source') {
            // Source connection shows connected only after step 1 is completed
            isConnected = connection && Object.keys(connection).length > 0 && completedSteps.includes(1);
            status = isConnected ? 'connected' : 'pending';
        } else if (type === 'target') {
            // Target connection shows connected only after tables are selected in step 2
            isConnected = connection && Object.keys(connection).length > 0 && effectiveTables.length > 0;
            status = isConnected ? 'connected' : 'pending';
        }

        return { isConnected, status };
    }, [connection, type, completedSteps, effectiveTables]);

    const { isConnected } = connectionStatus;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-2"
        >
            {/* Header */}
            <div
                className={cn(
                    "flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all duration-200 shadow-md",
                    colorScheme === 'blue' ? "bg-blue-900 hover:bg-blue-950" : "bg-green-600 hover:bg-green-700",
                    !isExpanded && "rounded-lg"
                )}
                onClick={onToggleExpanded}
            >
                <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                        <Icon className="w-3 h-3 text-white" />
                    </div>
                    <div>
                        <h3 className="text-white font-medium text-sm">{title}</h3>
                    </div>
                </div>
                <div className="flex items-center space-x-1">
                    {connection && Object.keys(connection).length > 0 && (
                        <Badge variant="secondary" className={cn(
                            "text-white border-white border-opacity-30 text-xs px-1 py-0",
                            isConnected
                                ? "bg-white bg-opacity-20"
                                : "bg-yellow-500 bg-opacity-90"
                        )}>
                            {isConnected ? (
                                <>
                                    <FiCheck className="w-2 h-2 mr-1" />
                                    Connected
                                </>
                            ) : (
                                <>
                                    <FiSettings className="w-2 h-2 mr-1" />
                                    Pending
                                </>
                            )}
                        </Badge>
                    )}
                    {isExpanded ? (
                        <FiChevronUp className="w-4 h-4 text-white" />
                    ) : (
                        <FiChevronDown className="w-4 h-4 text-white" />
                    )}
                </div>
            </div>

            {/* Content */}
            {isExpanded && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="bg-white border border-gray-200 rounded-b-xl overflow-hidden shadow-sm"
                >
                    <div className="p-3">
                        {connection && Object.keys(connection).length > 0 ? (
                            <div className="space-y-2">
                                {type === 'source' && connection && (
                                    <>
                                        {/* Connection Type */}
                                        <div className="flex items-center justify-between py-1">
                                            <div className="flex items-center space-x-2">
                                                <FiDatabase className="w-4 h-4 text-blue-900" />
                                                <span className="text-sm font-medium text-gray-700">Connection Type:</span>
                                            </div>
                                            <Badge className="bg-blue-900 hover:bg-blue-950 text-white border-0 text-xs px-2 py-1">
                                                {connection.db_type || connection.connection_type || connection._apiData?.db_type || connection._apiData?.connection_type || connection.type || 'Unknown'}
                                            </Badge>
                                        </div>

                                        {/* Database */}
                                        {(connection.config?.database || connection._apiData?.config_json?.database) && (
                                            <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-2 h-2 rounded-full bg-blue-900"></div>
                                                    <span className="text-sm font-medium text-gray-700">Database:</span>
                                                </div>
                                                <span className="text-sm text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded text-right break-all max-w-[200px]">
                                                    {connection.config?.database || connection._apiData?.config_json?.database || connection.database}
                                                </span>
                                            </div>
                                        )}

                                        {/* Host */}
                                        {(connection.config?.host || connection._apiData?.config_json?.host) && (
                                            <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-2 h-2 rounded-full bg-blue-900"></div>
                                                    <span className="text-sm font-medium text-gray-700">Host:</span>
                                                </div>
                                                <span className="text-sm text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded text-right break-all max-w-[200px]">
                                                    {connection.config?.host || connection._apiData?.config_json?.host || connection.host}
                                                </span>
                                            </div>
                                        )}

                                        {/* Password */}
                                        {(connection.config?.password || connection._apiData?.config_json?.password) && (
                                            <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-2 h-2 rounded-full bg-blue-900"></div>
                                                    <span className="text-sm font-medium text-gray-700">Password:</span>
                                                </div>
                                                <div className="flex items-center space-x-1">
                                                    <span className="text-sm text-gray-800 font-medium">🔒</span>
                                                    <span className="text-sm text-gray-800 font-medium">
                                                        {'•'.repeat((connection.config?.password || connection._apiData?.config_json?.password || '').length)}
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Port */}
                                        {(connection.config?.port || connection._apiData?.config_json?.port) && (
                                            <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-2 h-2 rounded-full bg-blue-900"></div>
                                                    <span className="text-sm font-medium text-gray-700">Port:</span>
                                                </div>
                                                <span className="text-sm text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded">
                                                    {connection.config?.port || connection._apiData?.config_json?.port || connection.port}
                                                </span>
                                            </div>
                                        )}

                                        {/* Username */}
                                        {(connection.config?.username || connection._apiData?.config_json?.username) && (
                                            <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-2 h-2 rounded-full bg-blue-900"></div>
                                                    <span className="text-sm font-medium text-gray-700">Username:</span>
                                                </div>
                                                <span className="text-sm text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded">
                                                    {connection.config?.username || connection._apiData?.config_json?.username || connection.username}
                                                </span>
                                            </div>
                                        )}

                                        {/* Status */}
                                        <div className="flex items-center justify-between py-1 mt-2">
                                            <span className="text-sm font-medium text-gray-700">Status:</span>
                                            <Badge className={cn(
                                                "text-white border-0 text-xs px-2 py-1 flex items-center space-x-1",
                                                isConnected
                                                    ? "bg-green-600 hover:bg-green-700"
                                                    : "bg-yellow-600 hover:bg-yellow-700"
                                            )}>
                                                <FiCheck className="w-3 h-3" />
                                                <span>{isConnected ? 'Connected' : 'Pending'}</span>
                                            </Badge>
                                        </div>
                                    </>
                                )}

                                {type === 'target' && connection && (
                                    <>
                                        {/* Storage Type */}
                                        <div className="flex items-center justify-between py-1">
                                            <div className="flex items-center space-x-2">
                                                <FiUploadCloud className="w-4 h-4 text-green-600" />
                                                <span className="text-sm font-medium text-gray-700">Storage Type:</span>
                                            </div>
                                            <Badge className="bg-green-600 hover:bg-green-700 text-white border-0 text-xs px-2 py-1">
                                                {connection.db_type || connection.storage_type || connection._apiData?.db_type || connection._apiData?.storage_type || connection.type || 'Unknown'}
                                            </Badge>
                                        </div>

                                        {/* Account name */}
                                        {(connection.config?.account_name || connection._apiData?.config_json?.account_name) && (
                                            <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-2 h-2 rounded-full bg-green-600"></div>
                                                    <span className="text-sm font-medium text-gray-700">Account_name:</span>
                                                </div>
                                                <span className="text-sm text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded text-right break-all max-w-[200px]">
                                                    {connection.config?.account_name || connection._apiData?.config_json?.account_name || connection.account_name}
                                                </span>
                                            </div>
                                        )}

                                        {/* Client id */}
                                        {(connection.config?.client_id || connection._apiData?.config_json?.client_id) && (
                                            <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-2 h-2 rounded-full bg-green-600"></div>
                                                    <span className="text-sm font-medium text-gray-700">Client_id:</span>
                                                </div>
                                                <span className="text-sm text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded font-mono text-right break-all max-w-[200px]">
                                                    {connection.config?.client_id || connection._apiData?.config_json?.client_id || connection.client_id}
                                                </span>
                                            </div>
                                        )}

                                        {/* Client secret */}
                                        {(connection.config?.client_secret || connection._apiData?.config_json?.client_secret) && (
                                            <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-2 h-2 rounded-full bg-green-600"></div>
                                                    <span className="text-sm font-medium text-gray-700">Client_secret:</span>
                                                </div>
                                                <div className="flex items-center space-x-1">
                                                    <span className="text-sm text-gray-800 font-medium">🔒</span>
                                                    <span className="text-sm text-gray-800 font-medium">
                                                        {'•'.repeat((connection.config?.client_secret || connection._apiData?.config_json?.client_secret || '').length)}
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Container name */}
                                        {(connection.config?.container_name || connection._apiData?.config_json?.container_name) && (
                                            <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-2 h-2 rounded-full bg-green-600"></div>
                                                    <span className="text-sm font-medium text-gray-700">Container_name:</span>
                                                </div>
                                                <span className="text-sm text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded text-right break-all max-w-[200px]">
                                                    {connection.config?.container_name || connection._apiData?.config_json?.container_name || connection.container_name}
                                                </span>
                                            </div>
                                        )}

                                        {/* Directory path */}
                                        {(connection.config?.directory_path || connection._apiData?.config_json?.directory_path) && (
                                            <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-2 h-2 rounded-full bg-green-600"></div>
                                                    <span className="text-sm font-medium text-gray-700">Directory_path:</span>
                                                </div>
                                                <span className="text-sm text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded text-right break-all max-w-[200px]">
                                                    {connection.config?.directory_path || connection._apiData?.config_json?.directory_path || connection.directory_path}
                                                </span>
                                            </div>
                                        )}

                                        {/* Tenant id */}
                                        {(connection.config?.tenant_id || connection._apiData?.config_json?.tenant_id) && (
                                            <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-2 h-2 rounded-full bg-green-600"></div>
                                                    <span className="text-sm font-medium text-gray-700">Tenant_id:</span>
                                                </div>
                                                <span className="text-sm text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded font-mono text-right break-all max-w-[200px]">
                                                    {connection.config?.tenant_id || connection._apiData?.config_json?.tenant_id || connection.tenant_id}
                                                </span>
                                            </div>
                                        )}

                                        {/* Status */}
                                        <div className="flex items-center justify-between py-1 mt-2">
                                            <span className="text-sm font-medium text-gray-700">Status:</span>
                                            <Badge className={cn(
                                                "text-white border-0 text-xs px-2 py-1 flex items-center space-x-1",
                                                isConnected
                                                    ? "bg-green-600 hover:bg-green-700"
                                                    : "bg-yellow-600 hover:bg-yellow-700"
                                            )}>
                                                <FiCheck className="w-3 h-3" />
                                                <span>{isConnected ? 'Connected' : 'Pending'}</span>
                                            </Badge>
                                        </div>
                                    </>
                                )}
                            </div>
                        ) : (
                            <div className="text-center py-4">
                                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                    {type === 'source' ? (
                                        <Icon className="w-6 h-6 text-gray-400" />
                                    ) : (
                                        <FiUploadCloud className="w-6 h-6 text-gray-400" />
                                    )}
                                </div>
                                <p className="text-gray-500 text-xs">
                                    {type === 'source' ? 'No source connection configured yet' : 'No target connection configured yet'}
                                </p>
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
});

// Memoized Pipeline Details Card Component
const PipelineDetailsCard = React.memo(({ effectiveTables, effectivePipeline, effectiveTarget, isExpanded, onToggleExpanded }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-2"
        >
            {/* Header */}
            <div
                className={cn(
                    "flex items-center justify-between p-2 bg-purple-600 hover:bg-purple-700 rounded-lg cursor-pointer transition-all duration-200 shadow-md",
                    !isExpanded && "rounded-lg"
                )}
                onClick={onToggleExpanded}
            >
                <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                        <FiSettings className="w-3 h-3 text-white" />
                    </div>
                    <div>
                        <h3 className="text-white font-medium text-sm">Pipeline Details</h3>
                    </div>
                </div>
                <div className="flex items-center space-x-1">
                    {effectiveTables && effectiveTables.length > 0 && (
                        <Badge variant="secondary" className="bg-white bg-opacity-20 text-white border-white border-opacity-30 text-xs px-1 py-0">
                            <FiCheck className="w-2 h-2 mr-1" />
                            Configured
                        </Badge>
                    )}
                    {isExpanded ? (
                        <FiChevronUp className="w-4 h-4 text-white" />
                    ) : (
                        <FiChevronDown className="w-4 h-4 text-white" />
                    )}
                </div>
            </div>

            {/* Content */}
            {isExpanded && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="bg-white border border-gray-200 rounded-b-xl overflow-hidden shadow-sm"
                >
                    <div className="p-3">
                        {/* Check if pipeline is configured */}
                        {effectivePipeline?.type || (effectiveTables && effectiveTables.length > 0) ? (
                            <div className="space-y-2">
                                {/* Pipeline Type */}
                                <div className="flex items-center justify-between py-1">
                                    <div className="flex items-center space-x-2">
                                        <IoRocketOutline className="w-4 h-4 text-purple-600" />
                                        <span className="text-sm font-medium text-gray-700">Pipeline Type:</span>
                                    </div>
                                    <Badge className="bg-purple-600 hover:bg-purple-700 text-white border-0 text-xs px-2 py-1">
                                        {effectivePipeline?.type || 'POSTGRESQL_TO_ADLS'}
                                    </Badge>
                                </div>

                                {/* Schema */}
                                <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 rounded-full bg-purple-600"></div>
                                        <span className="text-sm font-medium text-gray-700">Schema:</span>
                                    </div>
                                    <span className="text-sm text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded">
                                        {effectivePipeline?.schema || 'DATA'}
                                    </span>
                                </div>

                                {/* Selected Tables */}
                                <div className="flex items-start justify-between py-1 border-b border-gray-100 last:border-b-0">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 rounded-full bg-purple-600 mt-1"></div>
                                        <span className="text-sm font-medium text-gray-700">Selected Tables:</span>
                                    </div>
                                    <div className="flex flex-col items-end max-w-[200px]">
                                        {effectiveTables && effectiveTables.length > 0 ? (
                                            <div className="flex flex-wrap gap-1 justify-end">
                                                {effectiveTables.map((table, index) => (
                                                    <Badge key={index} className="bg-green-600 hover:bg-green-700 text-white border-0 text-xs px-2 py-0.5">
                                                        {table}
                                                    </Badge>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-sm text-gray-500">No tables selected</span>
                                        )}
                                    </div>
                                </div>

                                {/* Target Configuration */}
                                <div className="py-1 border-b border-gray-100 last:border-b-0">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center space-x-2">
                                            <div className="w-2 h-2 rounded-full bg-purple-600 mt-1"></div>
                                            <span className="text-sm font-medium text-gray-700">Target Configuration:</span>
                                        </div>
                                        <div className="text-right text-sm max-w-[200px]">
                                            {effectiveTarget ? (
                                                <div className="space-y-1">
                                                    <div className="text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded">
                                                        Type: {effectiveTarget.type || 'ADLS'}
                                                    </div>
                                                    {/* Show path for ADLS */}
                                                    {(effectiveTarget.type === 'ADLS' || !effectiveTarget.type) && (
                                                        <div className="text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded break-all">
                                                            Path: {effectiveTarget.directory_path || effectiveTarget.config?.directory_path || effectiveTarget._apiData?.config_json?.directory_path || 'demo'}
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="text-gray-500">No target selected</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* Empty state for no pipeline configuration */
                            <div className="text-center py-4">
                                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <IoRocketOutline className="w-6 h-6 text-gray-400" />
                                </div>
                                <p className="text-gray-500 text-xs">No pipeline configured yet</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
});

// Memoized MDD Configuration Card Component
const MddConfigurationCard = React.memo(({ mddSelectedDatabase, mddProjectName, mddSolutionName, mddWatermarkDate, mddIsConfigured, isExpanded, onToggleExpanded }) => {
    // Check if MDD configuration has data
    const hasMddConfig = mddSelectedDatabase || mddProjectName || mddSolutionName;

    // Determine status: Configured if form is submitted successfully, Pending only after database is selected
    const isConfigured = mddIsConfigured;
    const shouldShowPending = mddSelectedDatabase && !isConfigured; // Only show pending after database selection

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-2"
        >
            {/* Header */}
            <div
                className={cn(
                    "flex items-center justify-between p-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer transition-all duration-200 shadow-md",
                    !isExpanded && "rounded-lg"
                )}
                onClick={onToggleExpanded}
            >
                <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                        <FiSettings className="w-3 h-3 text-white" />
                    </div>
                    <div>
                        <h3 className="text-white font-medium text-sm">MDD Configuration</h3>
                    </div>
                </div>
                <div className="flex items-center space-x-1">
                    {(isConfigured || shouldShowPending) && (
                        <Badge variant="secondary" className={cn(
                            "text-white border-white border-opacity-30 text-xs px-1 py-0",
                            isConfigured
                                ? "bg-white bg-opacity-20"
                                : "bg-yellow-500 bg-opacity-90"
                        )}>
                            {isConfigured ? (
                                <>
                                    <FiCheck className="w-2 h-2 mr-1" />
                                    Configured
                                </>
                            ) : (
                                <>
                                    <FiSettings className="w-2 h-2 mr-1" />
                                    Pending
                                </>
                            )}
                        </Badge>
                    )}
                    {isExpanded ? (
                        <FiChevronUp className="w-4 h-4 text-white" />
                    ) : (
                        <FiChevronDown className="w-4 h-4 text-white" />
                    )}
                </div>
            </div>

            {/* Content */}
            {isExpanded && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="bg-white border border-gray-200 rounded-b-xl overflow-hidden shadow-sm"
                >
                    <div className="p-3">
                        {mddSelectedDatabase ? (
                            <div className="space-y-2">
                                {/* Selected Database */}
                                <div className="flex items-center justify-between py-1">
                                    <div className="flex items-center space-x-2">
                                        <FiSettings className="w-4 h-4 text-indigo-600" />
                                        <span className="text-sm font-medium text-gray-700">Selected Database:</span>
                                    </div>
                                    <Badge className="bg-indigo-600 hover:bg-indigo-700 text-white border-0 text-xs px-2 py-1 max-w-[200px] truncate" title={typeof mddSelectedDatabase === 'object' ? mddSelectedDatabase.name : mddSelectedDatabase}>
                                        {typeof mddSelectedDatabase === 'object' ? mddSelectedDatabase.name : mddSelectedDatabase}
                                    </Badge>
                                </div>

                                {/* Project Name */}
                                <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
                                        <span className="text-sm font-medium text-gray-700">Project Name:</span>
                                    </div>
                                    <span className="text-sm text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded text-right break-all max-w-[200px]" title={mddProjectName || 'Not specified'}>
                                        {mddProjectName || 'Not specified'}
                                    </span>
                                </div>

                                {/* Solution Name */}
                                <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
                                        <span className="text-sm font-medium text-gray-700">Solution Name:</span>
                                    </div>
                                    <span className="text-sm text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded text-right break-all max-w-[200px]" title={mddSolutionName || 'Not specified'}>
                                        {mddSolutionName || 'Not specified'}
                                    </span>
                                </div>

                                {/* Watermark Date */}
                                <div className="flex items-center justify-between py-1 border-b border-gray-100 last:border-b-0">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 rounded-full bg-indigo-600"></div>
                                        <span className="text-sm font-medium text-gray-700">Watermark Date:</span>
                                    </div>
                                    <span className="text-sm text-gray-800 font-medium bg-gray-50 px-2 py-1 rounded">
                                        {mddWatermarkDate || 'Not specified'}
                                    </span>
                                </div>

                                {/* Status */}
                                <div className="flex items-center justify-between py-1 mt-2">
                                    <span className="text-sm font-medium text-gray-700">Status:</span>
                                    <Badge className={cn(
                                        "text-white border-0 text-xs px-2 py-1 flex items-center space-x-1",
                                        isConfigured
                                            ? "bg-green-600 hover:bg-green-700"
                                            : "bg-yellow-600 hover:bg-yellow-700"
                                    )}>
                                        <FiCheck className="w-3 h-3" />
                                        <span>{isConfigured ? 'Configured' : 'Pending'}</span>
                                    </Badge>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-4">
                                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <FiSettings className="w-6 h-6 text-gray-400" />
                                </div>
                                <p className="text-gray-500 text-xs">No MDD configuration yet</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
});

const ConnectionConfiguration = () => {
    const dispatch = useDispatch();

    // Direct Redux selectors
    const stepperState = useSelector((state) => state.stepper);

    // Memoized effective data calculation to prevent unnecessary re-renders
    const effectiveData = useMemo(() => {
        const {
            selectedSource,
            selectedTarget,
            selectedTables,
            pipeline,
            completedSteps,
            mddConfiguration,
            lastConfiguration
        } = stepperState;

        // Simple logic to determine if using current or last configuration
        const hasCurrentSelections = selectedSource || selectedTarget || selectedTables?.length > 0 || pipeline?.type;
        const hasLastConfiguration = lastConfiguration?.source || lastConfiguration?.target ||
            lastConfiguration?.tables?.length > 0 || lastConfiguration?.pipeline?.type ||
            lastConfiguration?.mdd?.isConfigured;
        const useCurrentData = hasCurrentSelections || !hasLastConfiguration;

        // Get effective data (current or last configuration)
        const effectiveSource = useCurrentData ? selectedSource : (lastConfiguration.source || selectedSource);
        const effectiveTarget = useCurrentData ? selectedTarget : (lastConfiguration.target || selectedTarget);
        const effectiveTables = useCurrentData ? selectedTables :
            (lastConfiguration.tables?.length > 0 ? lastConfiguration.tables : selectedTables);
        const effectivePipeline = useCurrentData ? pipeline :
            (lastConfiguration.pipeline?.type ? lastConfiguration.pipeline : pipeline);
        const mddSelectedDatabase = mddConfiguration.selectedDatabase || lastConfiguration.mdd?.selectedDatabase;
        const mddIsConfigured = mddConfiguration.isConfigured || lastConfiguration.mdd?.isConfigured;
        const mddProjectName = mddConfiguration.isConfigured ?
            mddConfiguration.configForm.projectName :
            (lastConfiguration.mdd?.projectName || '');
        const mddSolutionName = mddConfiguration.isConfigured ?
            mddConfiguration.configForm.solutionName :
            (lastConfiguration.mdd?.solutionName || '');
        const mddWatermarkDate = mddConfiguration.isConfigured ?
            mddConfiguration.configForm.watermarkDate :
            (lastConfiguration.mdd?.watermarkDate || '');

        return {
            effectiveSource,
            effectiveTarget,
            effectiveTables,
            effectivePipeline,
            completedSteps,
            mddSelectedDatabase,
            mddIsConfigured,
            mddProjectName,
            mddSolutionName,
            mddWatermarkDate
        };
    }, [stepperState]);

    const { connectionConfiguration } = stepperState;

    // Memoized toggle handlers to prevent unnecessary re-renders
    const handleToggleSource = useMemo(() => () => {
        dispatch(setConnectionExpanded({
            type: 'source',
            expanded: !connectionConfiguration.sourceExpanded
        }));
    }, [dispatch, connectionConfiguration.sourceExpanded]);

    const handleToggleTarget = useMemo(() => () => {
        dispatch(setConnectionExpanded({
            type: 'target',
            expanded: !connectionConfiguration.targetExpanded
        }));
    }, [dispatch, connectionConfiguration.targetExpanded]);

    const handleTogglePipeline = useMemo(() => () => {
        dispatch(setConnectionExpanded({
            type: 'pipeline',
            expanded: !connectionConfiguration.pipelineExpanded
        }));
    }, [dispatch, connectionConfiguration.pipelineExpanded]);

    const handleToggleMdd = useMemo(() => () => {
        dispatch(setConnectionExpanded({
            type: 'mdd',
            expanded: !connectionConfiguration.mddExpanded
        }));
    }, [dispatch, connectionConfiguration.mddExpanded]);

    return (
        <div className="h-full flex flex-col">
            {/* Header with gradient background */}
            <div className="bg-gradient-to-r from-blue-900 to-purple-600 text-white p-2 rounded-t-2xl flex-shrink-0">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center"
                >
                    <h2 className="text-base font-bold">Connection Configuration</h2>
                </motion.div>
            </div>

            {/* Content Area - Scrollable */}
            <div className="p-2 bg-white rounded-b-2xl flex-1 overflow-y-auto">
                <div className="space-y-2">
                    <ConnectionCard
                        title="Source Connection"
                        type="source"
                        connection={effectiveData.effectiveSource}
                        icon={FiDatabase}
                        colorScheme="blue"
                        completedSteps={effectiveData.completedSteps}
                        effectiveTables={effectiveData.effectiveTables}
                        onToggleExpanded={handleToggleSource}
                        isExpanded={connectionConfiguration.sourceExpanded}
                    />

                    <ConnectionCard
                        title="Target Connection"
                        type="target"
                        connection={effectiveData.effectiveTarget}
                        icon={FiUploadCloud}
                        colorScheme="green"
                        completedSteps={effectiveData.completedSteps}
                        effectiveTables={effectiveData.effectiveTables}
                        onToggleExpanded={handleToggleTarget}
                        isExpanded={connectionConfiguration.targetExpanded}
                    />

                    <PipelineDetailsCard
                        effectiveTables={effectiveData.effectiveTables}
                        effectivePipeline={effectiveData.effectivePipeline}
                        effectiveTarget={effectiveData.effectiveTarget}
                        isExpanded={connectionConfiguration.pipelineExpanded}
                        onToggleExpanded={handleTogglePipeline}
                    />

                    <MddConfigurationCard
                        mddSelectedDatabase={effectiveData.mddSelectedDatabase}
                        mddProjectName={effectiveData.mddProjectName}
                        mddSolutionName={effectiveData.mddSolutionName}
                        mddWatermarkDate={effectiveData.mddWatermarkDate}
                        mddIsConfigured={effectiveData.mddIsConfigured}
                        isExpanded={connectionConfiguration.mddExpanded}
                        onToggleExpanded={handleToggleMdd}
                    />
                </div>
            </div>
        </div>
    );
};

export default ConnectionConfiguration;
