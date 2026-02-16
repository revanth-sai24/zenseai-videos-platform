"use client";

import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import {
    FiDatabase,
    FiCloud,
    FiServer,
    FiHardDrive,
    FiCheck,
    FiChevronRight,
    FiSearch,
    FiRefreshCw
} from 'react-icons/fi';
import { SiSnowflake, SiPostgresql, SiMysql, SiAmazons3, SiAmazonwebservices } from 'react-icons/si';
import { HiOutlineCloud } from 'react-icons/hi2';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    setSelectedSource,
    setSelectedTarget,
    setSourceConnections,
    setTargetConnections,
    setSourceSearchTerm,
    setTargetSearchTerm,
    setValidationError,
    clearConnectionData,
    setLoading,
    setError
} from '@/store/slices/historyFlowAgentSlice';
import { API_URLs } from '@/lib/apis';

const getSourceIcon = (type) => {
    switch (type) {
        case 'SNOWFLAKE':
            return SiSnowflake;
        case 'POSTGRESQL':
            return SiPostgresql;
        case 'MYSQL':
            return SiMysql;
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

const ConnectionCard = ({ connection, isSelected, onSelect, type, index }) => {
    let Icon = type === 'source' ? getSourceIcon(connection.type) : getTargetIcon(connection.type);
    // Fallback to FiDatabase/FiCloud if Icon is not a valid function/component
    if (typeof Icon !== 'function') {
        Icon = type === 'source' ? FiDatabase : FiCloud;
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
                "relative p-3 rounded-lg border-2 cursor-pointer transition-all duration-300 hover:shadow-md group",
                isSelected
                    ? "border-blue-900 bg-blue-50 shadow-blue-100"
                    : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-gray-100"
            )}
            onClick={onSelect}
        >
            {isSelected && (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-blue-900 rounded-full flex items-center justify-center"
                >
                    <FiCheck className="w-2.5 h-2.5 text-white" />
                </motion.div>
            )}

            <div className="flex items-center space-x-3">
                <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-300",
                    isSelected ? "bg-blue-900 text-white" : "bg-gray-100 text-gray-600 group-hover:bg-gray-200"
                )}>
                    <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1 min-w-0">
                    <h3 className={cn(
                        "font-medium text-sm transition-colors duration-300 truncate",
                        isSelected ? "text-blue-950" : "text-gray-900"
                    )}>
                        {connection.name}
                    </h3>
                    <p className={cn(
                        "text-xs mt-0.5 transition-colors duration-300",
                        isSelected ? "text-blue-900" : "text-gray-500"
                    )}>
                        {connection.type}
                    </p>
                </div>
            </div>
        </motion.div>
    );
};



const HistorySourceTargetSelection = () => {
    const dispatch = useDispatch();
    const {
        sourceConnections,
        targetConnections,
        selectedSource,
        selectedTarget,
        sourceSearchTerm,
        targetSearchTerm,
        validationError,
        isLoading,
        error
    } = useSelector((state) => state.historyFlowAgent);

    
    // Process resources data (extracted to reusable function)
    const processResourcesData = (data) => {
        // Use all resources from the main resources array - let user select any as source or target
        const allResources = data.resources || [];

        const allConnections = allResources.map((resource, index) => ({
            id: `${resource.resource_type}_${resource.user_id}_${index}`,
            name: resource.connection_name,
            type: resource.resource_type?.toUpperCase(),
            status: resource.connection_status,
            config: resource.config_json,
            _apiData: {
                user_id: resource.user_id,
                resource_type: resource.resource_type,
                connection_name: resource.connection_name,
                connection_status: resource.connection_status,
                config_json: resource.config_json,
                required_fields: resource.required_fields || []
            }
        }));

        // Make all resources available for both source and target selection
        dispatch(setSourceConnections(allConnections));
        dispatch(setTargetConnections(allConnections));

        // console.log('✅ Dispatched to History Flow Agent Redux:');
        // console.log('   - All Connections Available:', allConnections.length);
    };

    // Fetch connections from backend HFA endpoint
    const fetchConnections = async () => {
        dispatch(setLoading(true));
        dispatch(setError(null));
        try {
            const resp = await fetch(API_URLs.hfa_get_connections);
            const data = await resp.json();
            console.log('🔍 HFA connections response:', data);

            // Normalize resources array (support multiple backend shapes)
            let resources = [];
            if (Array.isArray(data.resources)) resources = data.resources;
            else if (Array.isArray(data)) resources = data;
            else if (Array.isArray(data.connections)) resources = data.connections;
            else if (data && data.result && Array.isArray(data.result)) resources = data.result;

            // // Store in localStorage for hard-refresh scenarios
            // try {
            //     localStorage.setItem(HFA_LOCALSTORAGE_KEY, JSON.stringify({ resources }));
            // } catch (e) {
            //     console.warn('Failed to store HFA resources in localStorage', e);
            // }

            processResourcesData({ resources });
        } catch (err) {
            console.error('Failed to fetch HFA connections', err);
            dispatch(setError(err.message || 'Failed to fetch connections'));
        } finally {
            dispatch(setLoading(false));
        }
    };

    
     useEffect(() => {
        fetchConnections();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Filtered connections based on search terms
    const filteredSourceConnections = sourceConnections.filter(connection =>
        connection.name.toLowerCase().includes(sourceSearchTerm.toLowerCase()) ||
        connection.type.toLowerCase().includes(sourceSearchTerm.toLowerCase())
    );

    const filteredTargetConnections = targetConnections.filter(connection =>
        connection.name.toLowerCase().includes(targetSearchTerm.toLowerCase()) ||
        connection.type.toLowerCase().includes(targetSearchTerm.toLowerCase())
    );

    const handleSourceSelect = (source) => {
        // Validation: Check if same resource is selected as target
        if (selectedTarget && selectedTarget.id === source.id) {
            dispatch(setValidationError('Source and Target cannot be the same resource'));
            return;
        }
        dispatch(setValidationError(''));
        dispatch(setSelectedSource(source));
    };

    const handleTargetSelect = (target) => {
        // Validation: Check if same resource is selected as source
        if (selectedSource && selectedSource.id === target.id) {
            dispatch(setValidationError('Source and Target cannot be the same resource'));
            return;
        }
        dispatch(setValidationError(''));
        dispatch(setSelectedTarget(target));
    };

   
     const handleRefreshResources = () => {
        console.log('🔄 User triggered refresh...');
        dispatch(setValidationError(''));
        dispatch(clearConnectionData());
        fetchConnections();
    };

    return (
        <div className="p-4">
            {/* Validation Error */}
            {validationError && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg"
                >
                    <p className="text-red-600 text-sm">{validationError}</p>
                </motion.div>
            )}

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Source Connections */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-4"
                >
                    <div className="flex items-center space-x-2 mb-4">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                            <FiDatabase className="w-4 h-4 text-blue-900" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Source Resources</h3>
                            <p className="text-sm text-gray-500">Select your data source</p>
                        </div>
                    </div>

                    {/* Source Search Box */}
                    <div className="relative">
                        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input
                            placeholder="Search source resources..."
                            value={sourceSearchTerm}
                            onChange={(e) => dispatch(setSourceSearchTerm(e.target.value))}
                            className="pl-10"
                        />
                    </div>

                    <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                        {filteredSourceConnections.length > 0 ? (
                            filteredSourceConnections.map((connection, index) => (
                                <ConnectionCard
                                    key={connection.id}
                                    connection={connection}
                                    isSelected={selectedSource?.id === connection.id}
                                    onSelect={() => handleSourceSelect(connection)}
                                    type="source"
                                    index={index}
                                />
                            ))
                        ) : (
                            <div className="text-center py-8 text-gray-500">
                                {sourceSearchTerm ? 'No resources found matching your search' : 'No source resources available'}
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Target Connections */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="space-y-4"
                >
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                <FiCloud className="w-4 h-4 text-green-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900">Target Resources</h3>
                                <p className="text-sm text-gray-500">Select your target storage</p>
                            </div>
                        </div>

                        {/* Refresh button beside Target Resources */}
                        <button
                            onClick={handleRefreshResources}
                            disabled={isLoading}
                            className={`flex items-center gap-1 px-2 py-1 text-xs text-blue-900 hover:text-blue-950 hover:bg-blue-50 rounded-md transition-colors duration-200 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            <FiRefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                            <span>Refresh</span>
                        </button>
                    </div>

                    {/* Target Search Box */}
                    <div className="relative">
                        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input
                            placeholder="Search target resources..."
                            value={targetSearchTerm}
                            onChange={(e) => dispatch(setTargetSearchTerm(e.target.value))}
                            className="pl-10"
                        />
                    </div>

                    <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                        {filteredTargetConnections.length > 0 ? (
                            filteredTargetConnections.map((connection, index) => (
                                <ConnectionCard
                                    key={connection.id}
                                    connection={connection}
                                    isSelected={selectedTarget?.id === connection.id}
                                    onSelect={() => handleTargetSelect(connection)}
                                    type="target"
                                    index={index}
                                />
                            ))
                        ) : (
                            <div className="text-center py-8 text-gray-500">
                                {targetSearchTerm ? 'No resources found matching your search' : 'No target resources available'}
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default HistorySourceTargetSelection;
