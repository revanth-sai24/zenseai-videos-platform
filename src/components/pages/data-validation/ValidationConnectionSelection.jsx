"use client";

import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import {
    FiDatabase,
    FiCheck,
    FiSearch,
    FiRefreshCw,
    FiCloud,
} from 'react-icons/fi';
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
    setIsLoading,
    setError
} from '@/store/slices/pipeline_validation/validationStepperSlice';
import axios from 'axios';
import { API_URLs } from '@/lib/apis';
import protectedApiClient from '@/lib/protectedApiClient';

const getDatabaseIcon = (type) => {
    return FiDatabase;
};

const getTargetIcon = (type) => {
    return FiCloud;
};

const ConnectionCard = ({ connection, isSelected, onSelect, type, index }) => {
    const Icon = type === 'source' ? getDatabaseIcon(connection.type) : getTargetIcon(connection.type);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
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
                        "text-xs mt-0.5 transition-colors duration-300 truncate",
                        isSelected ? "text-blue-900" : "text-gray-500"
                    )}>
                        {connection.type}
                    </p>
                </div>
            </div>
        </motion.div>
    );
};

const ValidationConnectionSelection = () => {
    const dispatch = useDispatch();
    const {
        sourceConnections,
        targetConnections,
        selectedSource,
        selectedTarget,
        sourceSearchTerm,
        targetSearchTerm,
        isLoading,
        error
    } = useSelector((state) => state.validationStepper);

    useEffect(() => {
        loadConnections();
    }, []);

    const loadConnections = async () => {
        dispatch(setIsLoading(true));
        dispatch(setError(null));
        try {
            // const response = await axios.get(API_URLs.validation_get_connections, {
            //     params: { user_id: 1 }
            // });

            const response = await protectedApiClient.pipelineValidation.getValidConnections(
                API_URLs.validation_get_connections);

            if (response.data.success) {
                const sourceConns = response.data.source_connections || [];
                const targetConns = response.data.target_connections || [];
                
                const transformSourceConnections = sourceConns.map((conn, index) => ({
                    id: `${conn.type || conn.resource_type}_${conn.user_id || 1}_${index}`,
                    name: conn.name || conn.connection_name,
                    type: (conn.type || conn.resource_type)?.toUpperCase(),
                    status: conn.status || conn.connection_status,
                    config: conn.config || conn.config_json,
                    _apiData: conn
                }));

                const transformTargetConnections = targetConns.map((conn, index) => ({
                    id: `${conn.type || conn.resource_type}_${conn.user_id || 1}_${index}`,
                    name: conn.name || conn.connection_name,
                    type: (conn.type || conn.resource_type)?.toUpperCase(),
                    status: conn.status || conn.connection_status,
                    config: conn.config || conn.config_json,
                    _apiData: conn
                }));

                dispatch(setSourceConnections(transformSourceConnections));
                dispatch(setTargetConnections(transformTargetConnections));
            } else {
                dispatch(setError('Failed to load connections'));
            }
        } catch (err) {
            console.error('Error loading connections:', err);
            dispatch(setError(err.message));
        } finally {
            dispatch(setIsLoading(false));
        }
    };

    const filteredSourceConnections = sourceConnections.filter(connection =>
        connection.name.toLowerCase().includes(sourceSearchTerm.toLowerCase()) ||
        connection.type.toLowerCase().includes(sourceSearchTerm.toLowerCase())
    );

    const filteredTargetConnections = targetConnections.filter(connection =>
        connection.name.toLowerCase().includes(targetSearchTerm.toLowerCase()) ||
        connection.type.toLowerCase().includes(targetSearchTerm.toLowerCase())
    );

    const handleSourceSelect = (source) => {
        dispatch(setError(null));
        dispatch(setSelectedSource(source));
    };

    const handleTargetSelect = (target) => {
        dispatch(setError(null));
        dispatch(setSelectedTarget(target));
    };

    const handleRefreshResources = () => {
        dispatch(setSelectedSource(null));
        dispatch(setSelectedTarget(null));
        loadConnections();
    };

    if (isLoading) {
        return (
            <div className="min-h-[500px] flex items-center justify-center">
                <div className="flex flex-col items-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
                    <span className="text-gray-600 text-lg">Loading connections...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4">
            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg"
                >
                    <p className="text-red-600 text-sm">{error}</p>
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

                        <button
                            onClick={handleRefreshResources}
                            disabled={isLoading}
                            className="flex items-center gap-1 px-2 py-1 text-xs text-blue-900 hover:text-blue-950 hover:bg-blue-50 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <FiRefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                            <span>Refresh</span>
                        </button>
                    </div>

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

export default ValidationConnectionSelection;
