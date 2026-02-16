"use client";

import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { FiDatabase, FiCheck, FiSearch, FiX } from 'react-icons/fi';
import { SiSnowflake, SiPostgresql, SiMysql, SiMongodb } from 'react-icons/si';
import { HiDatabase } from 'react-icons/hi';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle } from 'lucide-react';
import {
    setAvailableConnections,
    addSourceConnection,
    removeSourceConnection,
    addTargetConnection,
    removeTargetConnection,
    setSourceSearchTerm,
    setTargetSearchTerm,
    setError
} from '@/store/slices/syntheticDataStepperSlice';
import axios from 'axios';

const getDBIcon = (type) => {
    const iconType = type?.toUpperCase();
    switch (iconType) {
        case 'SNOWFLAKE':
            return SiSnowflake;
        case 'POSTGRESQL':
        case 'POSTGRES':
            return SiPostgresql;
        case 'MYSQL':
            return SiMysql;
        case 'MONGODB':
        case 'MONGO':
            return SiMongodb;
        default:
            return HiDatabase;
    }
};

const ConnectionCard = ({ connection, isSelected, onSelect, index, isDisabled }) => {
    const Icon = getDBIcon(connection.resource_type);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={cn(
                "relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-300 hover:shadow-md group",
                isDisabled && "opacity-50 cursor-not-allowed",
                isSelected
                    ? "border-blue-500 bg-blue-50 shadow-blue-100"
                    : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-gray-100"
            )}
            onClick={() => !isDisabled && onSelect()}
        >
            {isSelected && (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shadow-md"
                >
                    <FiCheck className="w-3.5 h-3.5 text-white" />
                </motion.div>
            )}

            <div className="flex items-center space-x-3">
                <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center transition-colors duration-300",
                    isSelected ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-600 group-hover:bg-gray-200"
                )}>
                    <Icon className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0">
                    <h3 className={cn(
                        "font-semibold text-sm transition-colors duration-300 truncate",
                        isSelected ? "text-blue-700" : "text-gray-900"
                    )}>
                        {connection.connection_name}
                    </h3>
                    <p className={cn(
                        "text-xs mt-0.5 transition-colors duration-300",
                        isSelected ? "text-blue-600" : "text-gray-500"
                    )}>
                        {connection.resource_type}
                    </p>
                    {connection.resource_config?.config?.database && (
                        <p className={cn(
                            "text-xs mt-0.5 transition-colors duration-300",
                            isSelected ? "text-blue-500" : "text-gray-400"
                        )}>
                            {connection.resource_config.config.database}
                        </p>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export function DatabaseSelectionMulti({
    onNext = () => {}
}) {
    const dispatch = useDispatch();
    const {
        availableConnections = [],
        selectedSourceConnections = [],
        selectedTargetConnections = [],
        sourceSearchTerm = '',
        targetSearchTerm = '',
        error = null,
        isLoading = false
    } = useSelector((state) => state.syntheticDataStepper || {});

    useEffect(() => {
        // Connections are already loaded from parent page
    }, []);

    const handleSourceSelect = (connection) => {
        const isAlreadySelected = selectedSourceConnections.find(c => c.connection_id === connection.connection_id);
        if (isAlreadySelected) {
            dispatch(removeSourceConnection(connection.connection_id));
        } else {
            dispatch(addSourceConnection(connection));
        }
    };

    const handleTargetSelect = (connection) => {
        const isAlreadySelected = selectedTargetConnections.find(c => c.connection_id === connection.connection_id);
        if (isAlreadySelected) {
            dispatch(removeTargetConnection(connection.connection_id));
        } else {
            dispatch(addTargetConnection(connection));
        }
    };

    const filteredSourceConnections = availableConnections.filter(conn =>
        conn.connection_name.toLowerCase().includes(sourceSearchTerm.toLowerCase()) ||
        conn.resource_type?.toLowerCase().includes(sourceSearchTerm.toLowerCase())
    );

    const filteredTargetConnections = availableConnections.filter(conn =>
        conn.connection_name.toLowerCase().includes(targetSearchTerm.toLowerCase()) ||
        conn.resource_type?.toLowerCase().includes(targetSearchTerm.toLowerCase())
    );

    const handleNext = () => {
        if (selectedSourceConnections.length === 0) {
            dispatch(setError('Please select at least one source database'));
            return;
        }
        if (selectedTargetConnections.length === 0) {
            dispatch(setError('Please select at least one target database'));
            return;
        }
        dispatch(setError(null));
        onNext();
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            {error && (
                <Alert className="border-red-200 bg-red-50">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <AlertDescription className="text-red-800">{error}</AlertDescription>
                </Alert>
            )}

            <div className="grid md:grid-cols-2 gap-6">
                {/* Source Databases Selection */}
                <div>
                    <div className="mb-4">
                        <h2 className="text-lg font-semibold text-gray-900 mb-1 flex items-center">
                            <FiDatabase className="w-5 h-5 mr-2 text-blue-600" />
                            Source Databases
                            {selectedSourceConnections.length > 0 && (
                                <Badge variant="secondary" className="ml-2">
                                    {selectedSourceConnections.length} selected
                                </Badge>
                            )}
                        </h2>
                        <p className="text-sm text-gray-600">Select one or more source databases</p>
                    </div>

                    {/* Search */}
                    <div className="relative mb-4">
                        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input
                            placeholder="Search source databases..."
                            value={sourceSearchTerm}
                            onChange={(e) => dispatch(setSourceSearchTerm(e.target.value))}
                            className="pl-10"
                        />
                    </div>

                    {/* Selected Sources Pills */}
                    {selectedSourceConnections.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                            {selectedSourceConnections.map((conn) => (
                                <Badge
                                    key={conn.connection_id}
                                    variant="default"
                                    className="bg-blue-100 text-blue-700 hover:bg-blue-200 pr-1"
                                >
                                    {conn.connection_name}
                                    <button
                                        onClick={() => dispatch(removeSourceConnection(conn.connection_id))}
                                        className="ml-1 hover:bg-blue-300 rounded-full p-0.5"
                                    >
                                        <FiX className="w-3 h-3" />
                                    </button>
                                </Badge>
                            ))}
                        </div>
                    )}

                    {/* Connection Cards */}
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                        {filteredSourceConnections.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                <FiDatabase className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                <p>No source databases found</p>
                            </div>
                        ) : (
                            filteredSourceConnections.map((connection, index) => (
                                <ConnectionCard
                                    key={connection.connection_id}
                                    connection={connection}
                                    isSelected={selectedSourceConnections.some(c => c.connection_id === connection.connection_id)}
                                    onSelect={() => handleSourceSelect(connection)}
                                    index={index}
                                />
                            ))
                        )}
                    </div>
                </div>

                {/* Target Database Selection */}
                <div>
                    <div className="mb-4">
                        <h2 className="text-lg font-semibold text-gray-900 mb-1 flex items-center">
                            <FiDatabase className="w-5 h-5 mr-2 text-green-600" />
                            Target Databases
                            {selectedTargetConnections.length > 0 && (
                                <Badge variant="secondary" className="ml-2 bg-green-100 text-green-700">
                                    {selectedTargetConnections.length} selected
                                </Badge>
                            )}
                        </h2>
                        <p className="text-sm text-gray-600">Select one or more target databases for storing synthetic data</p>
                    </div>

                    {/* Search */}
                    <div className="relative mb-4">
                        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <Input
                            placeholder="Search target databases..."
                            value={targetSearchTerm}
                            onChange={(e) => dispatch(setTargetSearchTerm(e.target.value))}
                            className="pl-10"
                        />
                    </div>

                    {/* Selected Target Pills */}
                    {selectedTargetConnections.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                            {selectedTargetConnections.map((conn) => (
                                <Badge
                                    key={conn.connection_id}
                                    variant="default"
                                    className="bg-green-100 text-green-700 hover:bg-green-200 pr-1"
                                >
                                    {conn.connection_name}
                                    <button
                                        onClick={() => dispatch(removeTargetConnection(conn.connection_id))}
                                        className="ml-1 hover:bg-green-300 rounded-full p-0.5"
                                    >
                                        <FiX className="w-3 h-3" />
                                    </button>
                                </Badge>
                            ))}
                        </div>
                    )}

                    {/* Connection Cards */}
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                        {filteredTargetConnections.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                <FiDatabase className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                <p>No target databases found</p>
                            </div>
                        ) : (
                            filteredTargetConnections.map((connection, index) => (
                                <ConnectionCard
                                    key={connection.connection_id}
                                    connection={connection}
                                    isSelected={selectedTargetConnections.some(c => c.connection_id === connection.connection_id)}
                                    onSelect={() => handleTargetSelect(connection)}
                                    index={index}
                                />
                            ))
                        )}
                    </div>
                </div>
            </div>

        </div>
    );
}

export default DatabaseSelectionMulti;
