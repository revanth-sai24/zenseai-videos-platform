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
    markStepCompleted,
    nextStep,
    setSourceConnections,
    setTargetConnections,
    setSourceSearchTerm,
    setTargetSearchTerm,
    setValidationError,
    clearConnectionData
} from '@/store/slices/data_ingestion/stepperSlice';
import { useStepperResources } from './StepperQueries';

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

const SourceTargetSelection = () => {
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
    } = useSelector((state) => state.stepper);

    console.log('🔍 Redux State:');
    console.log('   - sourceConnections:', sourceConnections);
    console.log('   - targetConnections:', targetConnections);
    console.log('   - selectedSource:', selectedSource);
    console.log('   - selectedTarget:', selectedTarget);

    // Fetch resources from API - Smart loading based on localStorage availability
    const userId = 1; // TODO: Get from auth context

    // Check if we have cached data in localStorage
    const hasCachedData = () => {
        try {
            const storedData = localStorage.getItem('stepper_resources_api_response');
            return !!(storedData && JSON.parse(storedData));
        } catch (error) {
            return false;
        }
    };

    const resourcesQuery = useStepperResources(userId, {
        enabled: !hasCachedData(), // Enable API call only if no cached data exists (first-time users)
    });

    // Load from localStorage if available (for hard refresh scenarios)
    const loadFromLocalStorage = () => {
        try {
            const storedData = localStorage.getItem('stepper_resources_api_response');
            if (storedData) {
                const data = JSON.parse(storedData);
                console.log('📦 Loading from localStorage (hard refresh):', data);
                processResourcesData(data);
                return true;
            }
        } catch (error) {
            console.warn('Failed to load from localStorage:', error);
        }
        return false;
    };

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

        console.log('✅ Dispatched to Redux:');
        console.log('   - All Connections Available:', allConnections.length);
    };

    // Handle API response with useEffect to prevent multiple dispatches
    useEffect(() => {
        if (resourcesQuery.data && resourcesQuery.isSuccess) {
            const data = resourcesQuery.data;

            console.log('🔍 Raw API Response:', data);
            console.log('🔍 All Resources:', data.resources);

            // Store the API response in localStorage for later use
            try {
                localStorage.setItem('stepper_resources_api_response', JSON.stringify(data));
                console.log('💾 Stored API response in localStorage');
            } catch (error) {
                console.warn('Failed to store resources in localStorage:', error);
            }

            processResourcesData(data);
        }
    }, [resourcesQuery.data, resourcesQuery.isSuccess, dispatch]);

    // Load from localStorage on component mount for hard refresh scenarios
    useEffect(() => {
        // Only load from localStorage if:
        // 1. We have cached data
        // 2. The Redux store is empty (no connections loaded yet)
        // 3. API is not running (to avoid conflicts)
        if (hasCachedData() &&
            sourceConnections.length === 0 &&
            targetConnections.length === 0 &&
            !resourcesQuery.isLoading) {
            console.log('📦 Loading from localStorage on mount (hard refresh with cached data)');
            loadFromLocalStorage();
        }
    }, [sourceConnections.length, targetConnections.length, resourcesQuery.isLoading]); // Re-run when store data or loading state changes

    // Filtered connections based on search terms - simple variables, no memoization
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

    // Refresh resources - Only triggered by user action
    const handleRefreshResources = () => {
        console.log('🔄 User triggered refresh, making API call...');
        dispatch(setValidationError(''));

        // Clear existing connection data using dedicated action
        dispatch(clearConnectionData());

        // Make API call to fetch fresh data
        resourcesQuery.refetch();
    };    // Show loading state
    if (resourcesQuery.isLoading) {
        return (
            <div className="min-h-[500px] flex items-center justify-center">
                <div className="flex flex-col items-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
                    <span className="text-gray-600 text-lg">Loading connections...</span>
                </div>
            </div>
        );
    }

    // Show error state
    if (resourcesQuery.error) {
        return (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600">Failed to load connections: {resourcesQuery.error.message}</p>
                <Button
                    onClick={() => resourcesQuery.refetch()}
                    className="mt-2 bg-red-500 hover:bg-red-600 text-white font-medium px-4 py-2 rounded-md shadow-sm transition-colors duration-200"
                    size="sm"
                >
                    Retry
                </Button>
            </div>
        );
    }

    const handleProceed = () => {
        dispatch(markStepCompleted(1));
        dispatch(nextStep());
    };

    const canProceed = selectedSource && selectedTarget;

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
                            disabled={resourcesQuery.isLoading}
                            className="flex items-center gap-1 px-2 py-1 text-xs text-blue-900 hover:text-blue-950 hover:bg-blue-50 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <FiRefreshCw className={`w-3 h-3 ${resourcesQuery.isLoading ? 'animate-spin' : ''}`} />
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

export default SourceTargetSelection;
