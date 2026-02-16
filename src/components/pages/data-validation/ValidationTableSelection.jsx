"use client";

import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { FiDatabase, FiCheck, FiSearch } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    setMatchedTables,
    setSourceTables,
    setTargetTables,
    setUnmatchedSource,
    setUnmatchedTarget,
    setSelectedTablePairs,
    toggleTablePairSelection,
    setSourceTableSearch,
    setTargetTableSearch,
    setShowMatchedOnly,
    setIsLoading,
    setError,
    setValidationLevel
} from '@/store/slices/pipeline_validation/validationStepperSlice';
import axios from 'axios';
import { API_URLs } from '@/lib/apis';
import protectedApiClient from '@/lib/protectedApiClient';

const ValidationTableSelection = () => {
    const dispatch = useDispatch();
    const {
        selectedSource,
        selectedTarget,
        sourceTables,
        targetTables,
        matchedTables,
        unmatchedSource,
        unmatchedTarget,
        selectedTablePairs,
        sourceTableSearch,
        showMatchedOnly,
        isLoading
    } = useSelector((state) => state.validationStepper);

    // Set COMPREHENSIVE validation level as default (hidden from UI)
    useEffect(() => {
        dispatch(setValidationLevel('comprehensive'));
    }, [dispatch]);

    useEffect(() => {
        if (selectedSource && selectedTarget) {
            loadMatchedTables();
        }
    }, [selectedSource, selectedTarget]);

    const loadMatchedTables = async () => {
        dispatch(setIsLoading(true));
        try {
            // const response = await axios.post(API_URLs.validation_get_matched_tables, {
            //     source_connection: selectedSource.name,
            //     target_connection: selectedTarget.name,
            // });

            // 
            const response = await protectedApiClient.pipelineValidation.getMatchedTables(
                API_URLs.validation_get_matched_tables,
                {
                    source_connection: selectedSource.name,
                    target_connection: selectedTarget.name,
                }
            );
             console.log('Matched Tables Response:', response);       
            if (response.data.success) {
                dispatch(setMatchedTables(response.data.matched_tables || []));
                dispatch(setSourceTables(response.data.source_tables || []));
                dispatch(setTargetTables(response.data.target_tables || []));
                dispatch(setUnmatchedSource(response.data.unmatched_source || []));
                dispatch(setUnmatchedTarget(response.data.unmatched_target || []));
            } else {
                dispatch(setError('Failed to load tables'));
            }
        } catch (err) {
            console.error('Error loading tables:', err);
            dispatch(setError(err.message));
        } finally {
            dispatch(setIsLoading(false));
        }
    };

    // Filter all source and target tables for manual selection
    const filteredSourceTables = sourceTables.filter(table =>
        table.toLowerCase().includes(sourceTableSearch.toLowerCase())
    );

    const filteredTargetTables = targetTables.filter(table =>
        table.toLowerCase().includes(sourceTableSearch.toLowerCase())
    );

    // Manual table pair selection state
    const [selectedSourceForManual, setSelectedSourceForManual] = React.useState(null);
    const [selectedTargetForManual, setSelectedTargetForManual] = React.useState(null);

    const handleAddManualPair = () => {
        if (selectedSourceForManual && selectedTargetForManual) {
            const newPair = {
                source: selectedSourceForManual,
                target: selectedTargetForManual,
                match_type: 'manual',
                confidence: 1.0
            };
            
            // Check if pair already exists
            const pairExists = selectedTablePairs.some(
                p => p.source === newPair.source && p.target === newPair.target
            );
            
            if (!pairExists) {
                dispatch(setSelectedTablePairs([...selectedTablePairs, newPair]));
            }
            
            setSelectedSourceForManual(null);
            setSelectedTargetForManual(null);
        }
    };

    const handleRemoveManualPair = (pair) => {
        const updatedPairs = selectedTablePairs.filter(
            p => !(p.source === pair.source && p.target === pair.target)
        );
        dispatch(setSelectedTablePairs(updatedPairs));
    };

    return (
        <div className="p-4">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <h2 className="text-xl font-bold text-gray-900 mb-1">
                    Select Tables to Validate
                </h2>
                <p className="text-sm text-gray-600">
                    Manually select table pairs for comprehensive data integrity validation
                </p>
            </motion.div>

            {/* Search and Controls */}
            <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex-1 relative max-w-md">
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                        placeholder="Search tables..."
                        value={sourceTableSearch}
                        onChange={(e) => dispatch(setSourceTableSearch(e.target.value))}
                        className="pl-10 h-9"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg">
                        <span className="text-xs text-gray-600">Show:</span>
                        <button
                            onClick={() => dispatch(setShowMatchedOnly(false))}
                            className={cn(
                                "px-2 py-1 text-xs rounded transition-colors",
                                !showMatchedOnly ? "bg-white text-blue-900 font-medium shadow-sm" : "text-gray-600 hover:text-gray-900"
                            )}
                        >
                            All ({sourceTables.length})
                        </button>
                        <button
                            onClick={() => dispatch(setShowMatchedOnly(true))}
                            className={cn(
                                "px-2 py-1 text-xs rounded transition-colors",
                                showMatchedOnly ? "bg-white text-blue-900 font-medium shadow-sm" : "text-gray-600 hover:text-gray-900"
                            )}
                        >
                            Selected ({selectedTablePairs.length})
                        </button>
                    </div>
                    <Badge variant="outline" className="text-xs">
                        {showMatchedOnly ? selectedTablePairs.length : filteredSourceTables.length} found
                    </Badge>
                </div>
            </div>

            {/* Conditional Views - All Tables (default) or Selected Pairs */}
            {!showMatchedOnly ? (
                /* Manual Selection View - Show All Tables */
                <div className="space-y-4">
                    {/* Manual Pair Creation Section */}
                    <div className="grid lg:grid-cols-2 gap-4">
                        {/* Source Tables */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="border rounded-lg bg-white p-4"
                        >
                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                <FiDatabase className="w-4 h-4 text-blue-900" />
                                Source Tables ({filteredSourceTables.length})
                            </h4>
                            <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                                {isLoading ? (
                                    <div className="text-center py-8">
                                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-900 mx-auto"></div>
                                    </div>
                                ) : filteredSourceTables.length === 0 ? (
                                    <div className="text-center py-8 text-gray-500 text-sm">
                                        No source tables available
                                    </div>
                                ) : (
                                    filteredSourceTables.map((table, index) => (
                                        <div
                                            key={`source-${index}`}
                                            className={cn(
                                                "p-2 rounded border cursor-pointer transition-all text-sm",
                                                selectedSourceForManual === table
                                                    ? "border-blue-900 bg-blue-50 text-blue-950 font-medium"
                                                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                                            )}
                                            onClick={() => setSelectedSourceForManual(table)}
                                        >
                                            {table}
                                        </div>
                                    ))
                                )}
                            </div>
                        </motion.div>

                        {/* Target Tables */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="border rounded-lg bg-white p-4"
                        >
                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                <FiDatabase className="w-4 h-4 text-green-600" />
                                Target Tables ({filteredTargetTables.length})
                            </h4>
                            <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                                {isLoading ? (
                                    <div className="text-center py-8">
                                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
                                    </div>
                                ) : filteredTargetTables.length === 0 ? (
                                    <div className="text-center py-8 text-gray-500 text-sm">
                                        No target tables available
                                    </div>
                                ) : (
                                    filteredTargetTables.map((table, index) => (
                                        <div
                                            key={`target-${index}`}
                                            className={cn(
                                                "p-2 rounded border cursor-pointer transition-all text-sm",
                                                selectedTargetForManual === table
                                                    ? "border-green-500 bg-green-50 text-green-700 font-medium"
                                                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                                            )}
                                            onClick={() => setSelectedTargetForManual(table)}
                                        >
                                            {table}
                                        </div>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    </div>

                    {/* Add Pair Button */}
                    <div className="flex justify-center">
                        <Button
                            onClick={handleAddManualPair}
                            disabled={!selectedSourceForManual || !selectedTargetForManual}
                            size="sm"
                            className="flex items-center gap-2"
                        >
                            <FiCheck className="w-4 h-4" />
                            Add Table Pair
                            {selectedSourceForManual && selectedTargetForManual && (
                                <span className="text-xs opacity-75">
                                    ({selectedSourceForManual} → {selectedTargetForManual})
                                </span>
                            )}
                        </Button>
                    </div>

                    {/* Selected Pairs List */}
                    {selectedTablePairs.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="border rounded-lg bg-white p-4"
                        >
                            <h4 className="text-sm font-semibold text-gray-900 mb-3">
                                Selected Table Pairs ({selectedTablePairs.length})
                            </h4>
                            <div className="space-y-2 max-h-48 overflow-y-auto">
                                {selectedTablePairs.map((pair, index) => (
                                    <div
                                        key={`pair-${index}`}
                                        className="flex items-center justify-between p-2 bg-gray-50 rounded border border-gray-200"
                                    >
                                        <div className="flex items-center gap-2 text-sm flex-1">
                                            <span className="font-medium text-blue-900">{pair.source}</span>
                                            <span className="text-gray-400">→</span>
                                            <span className="font-medium text-green-600">{pair.target}</span>
                                            {pair.match_type && (
                                                <Badge variant="outline" className="text-xs ml-2">
                                                    {pair.match_type}
                                                </Badge>
                                            )}
                                        </div>
                                        <button
                                            onClick={() => handleRemoveManualPair(pair)}
                                            className="text-red-500 hover:text-red-700 p-1"
                                        >
                                            <span className="text-sm">×</span>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </div>
            ) : (
                /* Selected Pairs View */
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border rounded-lg overflow-hidden bg-white"
                >
                    <div className="max-h-96 overflow-y-auto">
                        <Table>
                            <TableHeader className="sticky top-0 bg-gray-50 z-10">
                                <TableRow className="border-b">
                                    <TableHead className="w-12 h-10">
                                        <Checkbox
                                            checked={selectedTablePairs.length > 0}
                                            onCheckedChange={(checked) => {
                                                if (!checked) {
                                                    dispatch(setSelectedTablePairs([]));
                                                }
                                            }}
                                        />
                                    </TableHead>
                                    <TableHead className="h-10 text-xs font-semibold">Source Table</TableHead>
                                    <TableHead className="h-10 text-xs font-semibold">Target Table</TableHead>
                                    <TableHead className="h-10 text-xs font-semibold text-center">Type</TableHead>
                                    <TableHead className="h-10 text-xs font-semibold text-center">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-12">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-900 mx-auto"></div>
                                        </TableCell>
                                    </TableRow>
                                ) : selectedTablePairs.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-12 text-gray-500">
                                            <FiDatabase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                            <p className="text-sm">No table pairs selected</p>
                                            <p className="text-xs mt-1">Switch to "All" view to manually select table pairs</p>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    selectedTablePairs.map((pair, index) => {
                                        return (
                                            <TableRow
                                                key={`${pair.source}-${pair.target}-${index}`}
                                                className="hover:bg-gray-50 transition-colors h-12"
                                            >
                                                <TableCell className="py-2">
                                                    <FiCheck className="w-4 h-4 text-green-600" />
                                                </TableCell>
                                                <TableCell className="font-medium text-sm py-2">{pair.source}</TableCell>
                                                <TableCell className="font-medium text-sm py-2">{pair.target}</TableCell>
                                                <TableCell className="text-center py-2">
                                                    <Badge
                                                        variant="default"
                                                        className="text-xs bg-blue-900"
                                                    >
                                                        Manual
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-center py-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleRemoveManualPair(pair)}
                                                        className="h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                                                    >
                                                        Remove
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default ValidationTableSelection;
