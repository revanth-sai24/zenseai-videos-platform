
"use client";

import React, { useEffect, useRef, useState } from 'react'; // Added useState
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import {
    FiDatabase,
    FiTable,
    FiCheck,
    FiSearch
} from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { API_URLs } from "@/lib/apis";
import {
    setSelectedSourceTable,
    setSelectedTargetTable,
    // setTableSearchTerm, // Removed: No longer needed for global state
    updateSourceTables,
    updateTargetTables,
    setLoadingSource,
    setLoadingTarget,
    markStepCompleted
} from '@/store/slices/historyFlowAgentSlice';

const HistoryTableSelection = () => {
    const dispatch = useDispatch();
    
    // 1. Define separate local states for search
    const [sourceSearchTerm, setSourceSearchTerm] = useState("");
    const [targetSearchTerm, setTargetSearchTerm] = useState("");

    const {
        selectedSource,
        selectedTarget,
        sourceTables,
        targetTables,
        selectedSourceTable,
        selectedTargetTable,
        // tableSearchTerm, // Removed: We use local state now
        loadingSource,
        loadingTarget
    } = useSelector((state) => state.historyFlowAgent);

    const connectionAttemptRef = useRef(false);

    // Fetch tables only when selectedSource changes and we haven't fetched them yet
    useEffect(() => {
        if (selectedSource && !loadingSource && !sourceTables[selectedSource.id]) {
            dispatch(setLoadingSource(true));

            const fetchSourceTables = async () => {
                try {
                    const response = await fetch(API_URLs.hfa_get_tables, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            connection_name: selectedSource._apiData?.connection_name || selectedSource.connection_name,
                            user_id: selectedSource._apiData?.user_id || localStorage.getItem('user_id') || '1'
                        })
                    });

                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }

                    const data = await response.json();
                    console.log('📦 Fetched tables from API for source:', selectedSource.name, data);

                    if (data.tables && Array.isArray(data.tables)) {
                        dispatch(updateSourceTables({
                            sourceId: selectedSource.id,
                            tables: data.tables
                        }));
                    } else {
                        dispatch(updateSourceTables({
                            sourceId: selectedSource.id,
                            tables: []
                        }));
                    }
                } catch (error) {
                    console.error('❌ Failed to fetch tables:', error);
                    dispatch(updateSourceTables({
                        sourceId: selectedSource.id,
                        tables: []
                    }));
                } finally {
                    dispatch(setLoadingSource(false));
                }
            };

            fetchSourceTables();
        }
    }, [selectedSource?.id, dispatch, loadingSource, sourceTables]);

    // Fetch tables for target when selectedTarget changes and we haven't fetched them yet
    useEffect(() => {
        if (selectedTarget && !loadingTarget && !targetTables[selectedTarget.id]) {
            dispatch(setLoadingTarget(true));

            const fetchTargetTables = async () => {
                try {
                    const response = await fetch(API_URLs.hfa_get_tables, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            connection_name: selectedTarget._apiData?.connection_name || selectedTarget.connection_name,
                            user_id: selectedTarget._apiData?.user_id || localStorage.getItem('user_id') || '1'
                        })
                    });

                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }

                    const data = await response.json();
                    console.log('📦 Fetched tables from API for target:', selectedTarget.name, data);

                    if (data.tables && Array.isArray(data.tables)) {
                        dispatch(updateTargetTables({
                            targetId: selectedTarget.id,
                            tables: data.tables
                        }));
                    } else {
                        dispatch(updateTargetTables({
                            targetId: selectedTarget.id,
                            tables: []
                        }));
                    }
                } catch (error) {
                    console.error('❌ Failed to fetch tables:', error);
                    dispatch(updateTargetTables({
                        targetId: selectedTarget.id,
                        tables: []
                    }));
                } finally {
                    dispatch(setLoadingTarget(false));
                }
            };

            fetchTargetTables();
        }
    }, [selectedTarget?.id, dispatch, loadingTarget, targetTables]);

    if (loadingSource || loadingTarget) {
        return (
            <div className="min-h-[500px] flex items-center justify-center">
                <div className="flex flex-col items-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
                    <span className="text-gray-600 text-lg">Establishing connection and fetching tables...</span>
                </div>
            </div>
        );
    }

    if (!selectedSource || !selectedTarget) {
        return (
            <div className="p-8 text-center">
                <p className="text-gray-500">Please select both source and target before proceeding.</p>
            </div>
        );
    }

    const availableSourceTables = sourceTables[selectedSource?.id] || [];
    const availableTargetTables = targetTables[selectedTarget?.id] || [];

    // 2. Update filtering logic to use specific search terms
    const filteredSourceTables = !sourceSearchTerm.trim()
        ? availableSourceTables
        : availableSourceTables.filter(table =>
            table.toLowerCase().includes(sourceSearchTerm.toLowerCase())
        );

    const filteredTargetTables = !targetSearchTerm.trim()
        ? availableTargetTables
        : availableTargetTables.filter(table =>
            table.toLowerCase().includes(targetSearchTerm.toLowerCase())
        );

    const handleSourceTableSelect = (table) => {
        dispatch(setSelectedSourceTable(table));
    };

    const handleTargetTableSelect = (table) => {
        dispatch(setSelectedTargetTable(table));
    };

    return (
        <div className="p-4">
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Table Selection</h2>
                <p className="text-gray-600">Select one table from source and one from target for mapping</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Source Table Selection */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-4"
                >
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-gray-900">Source Tables ({selectedSource?.name})</h4>

                        {/* 3. Update Source Search Input */}
                        <div className="relative">
                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <Input
                                type="text"
                                placeholder="Search source tables..."
                                value={sourceSearchTerm}
                                onChange={(e) => setSourceSearchTerm(e.target.value)}
                                className="pl-10 h-9 text-sm"
                            />
                        </div>

                        <div className={cn(
                            "space-y-2 border rounded-lg p-3",
                            filteredSourceTables.length > 10 ? "max-h-80 overflow-y-auto" : "max-h-64"
                        )}>
                            {filteredSourceTables.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                    <FiTable className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                                    <p className="text-sm">
                                        {sourceSearchTerm ? 'No tables found matching your search' : 'No tables available'}
                                    </p>
                                </div>
                            ) : (
                                filteredSourceTables.map((table, index) => {
                                    const isSelected = selectedSourceTable === table;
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
                                            onClick={() => handleSourceTableSelect(table)}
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
                    </div>
                </motion.div>

                {/* Target Table Selection */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="space-y-4"
                >
                    <div className="space-y-3">
                        <h4 className="text-base font-semibold text-gray-900">Target Tables ({selectedTarget?.name})</h4>

                        {/* 4. Update Target Search Input */}
                        <div className="relative">
                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <Input
                                type="text"
                                placeholder="Search target tables..."
                                value={targetSearchTerm}
                                onChange={(e) => setTargetSearchTerm(e.target.value)}
                                className="pl-10 h-9 text-sm"
                            />
                        </div>

                        <div className={cn(
                            "space-y-2 border rounded-lg p-3",
                            filteredTargetTables.length > 10 ? "max-h-80 overflow-y-auto" : "max-h-64"
                        )}>
                            {filteredTargetTables.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                    <FiTable className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                                    <p className="text-sm">
                                        {targetSearchTerm ? 'No tables found matching your search' : 'No tables available'}
                                    </p>
                                </div>
                            ) : (
                                filteredTargetTables.map((table, index) => {
                                    const isSelected = selectedTargetTable === table;
                                    return (
                                        <motion.div
                                            key={table}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            className={cn(
                                                "flex items-center space-x-2 p-2 rounded border cursor-pointer transition-all duration-200",
                                                isSelected
                                                    ? "bg-green-50 border-green-200 shadow-sm"
                                                    : "bg-white border-gray-200 hover:bg-gray-50"
                                            )}
                                            onClick={() => handleTargetTableSelect(table)}
                                        >
                                            <Checkbox
                                                checked={isSelected}
                                                className="pointer-events-none scale-75"
                                            />
                                            <div className="flex-1 flex items-center space-x-2">
                                                <FiTable className={cn(
                                                    "w-3 h-3",
                                                    isSelected ? "text-green-600" : "text-gray-400"
                                                )} />
                                                <span className={cn(
                                                    "font-medium text-sm",
                                                    isSelected ? "text-green-900" : "text-gray-700"
                                                )}>
                                                    {table}
                                                </span>
                                            </div>
                                            {isSelected && (
                                                <motion.div
                                                    initial={{ scale: 0 }}
                                                    animate={{ scale: 1 }}
                                                    className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center"
                                                >
                                                    <FiCheck className="w-2 h-2 text-white" />
                                                </motion.div>
                                            )}
                                        </motion.div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Selection Summary */}
            {(selectedSourceTable || selectedTargetTable) && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4"
                >
                    <div className="flex items-center space-x-2 mb-2">
                        <FiCheck className="w-4 h-4 text-blue-900" />
                        <span className="text-sm font-medium text-blue-900">Selected Tables</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <span className="text-xs text-gray-600">Source:</span>
                            {selectedSourceTable && (
                                <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                                    {selectedSourceTable}
                                </span>
                            )}
                        </div>
                        <div>
                            <span className="text-xs text-gray-600">Target:</span>
                            {selectedTargetTable && (
                                <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                                    {selectedTargetTable}
                                </span>
                            )}
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default HistoryTableSelection;