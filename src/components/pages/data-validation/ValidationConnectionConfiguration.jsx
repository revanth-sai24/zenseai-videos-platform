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
} from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { setConnectionExpanded } from '@/store/slices/pipeline_validation/validationStepperSlice';

const ConnectionCard = React.memo(({ title, type, connection, icon: Icon, colorScheme, completedSteps, onToggleExpanded, isExpanded }) => {
    const connectionStatus = useMemo(() => {
        let isConnected = false;
        
        if (type === 'source') {
            isConnected = connection && Object.keys(connection).length > 0 && completedSteps.includes(1);
        } else if (type === 'target') {
            isConnected = connection && Object.keys(connection).length > 0 && completedSteps.includes(1);
        }

        return { isConnected };
    }, [connection, type, completedSteps]);

    const { isConnected } = connectionStatus;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-2"
        >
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

            {isExpanded && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="bg-white border border-gray-200 rounded-b-xl overflow-hidden shadow-sm"
                >
                    <div className="p-4 space-y-3">
                        {connection && Object.keys(connection).length > 0 ? (
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-500 font-medium">Name:</span>
                                    <span className="text-gray-900 font-semibold">{connection.name || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-500 font-medium">Type:</span>
                                    <span className="text-gray-900 font-semibold">{connection.type || 'N/A'}</span>
                                </div>
                                {connection.config?.database && (
                                    <div className="flex justify-between text-xs">
                                        <span className="text-gray-500 font-medium">Database:</span>
                                        <span className="text-gray-900 font-semibold">{connection.config.database}</span>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="text-center py-4">
                                <p className="text-sm text-gray-500 italic">No connection selected yet</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
});

ConnectionCard.displayName = 'ConnectionCard';

const ValidationConnectionConfiguration = () => {
    const dispatch = useDispatch();
    const {
        selectedSource,
        selectedTarget,
        completedSteps,
        connectionConfiguration
    } = useSelector((state) => state.validationStepper);

    const handleToggleExpanded = (type) => {
        dispatch(setConnectionExpanded({
            type,
            expanded: !connectionConfiguration[`${type}Expanded`]
        }));
    };

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
                <h2 className="text-base font-bold">Connection Configuration</h2>
            </div>

            {/* Content */}
            <div className="flex-1 p-4 space-y-2 overflow-y-auto">
                {/* Source Connection */}
                <ConnectionCard
                    title="Source Connection"
                    type="source"
                    connection={selectedSource}
                    icon={FiDatabase}
                    colorScheme="blue"
                    completedSteps={completedSteps}
                    isExpanded={connectionConfiguration.sourceExpanded}
                    onToggleExpanded={() => handleToggleExpanded('source')}
                />

                {/* Target Connection */}
                <ConnectionCard
                    title="Target Connection"
                    type="target"
                    connection={selectedTarget}
                    icon={FiDatabase}
                    colorScheme="green"
                    completedSteps={completedSteps}
                    isExpanded={connectionConfiguration.targetExpanded}
                    onToggleExpanded={() => handleToggleExpanded('target')}
                />
            </div>
        </div>
    );
};

export default ValidationConnectionConfiguration;
