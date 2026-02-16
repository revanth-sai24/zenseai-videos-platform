



"use client";

import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import {
    FiZap,
    FiArrowRight,
    FiCheck,
    FiRefreshCw,
    FiEdit3,
    FiCode
} from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { API_URLs } from "@/lib/apis";
import {
    setMappings,
    updateMapping,
    setLoadingMapping,
} from '@/store/slices/historyFlowAgentSlice';

const HistoryMappingSuggestion = () => {
    const dispatch = useDispatch();
    const {
        selectedSource,
        selectedTarget,
        selectedSourceTable,
        selectedTargetTable,
        mappings,
        loadingMapping,
        sourceSchema,
        targetSchema
    } = useSelector((state) => state.historyFlowAgent);

    const [editingField, setEditingField] = useState(null);
    const [editValue, setEditValue] = useState('');
    const [selectedRowField, setSelectedRowField] = useState(null);
    const [isCheckingNewRows, setIsCheckingNewRows] = useState(false);
    
    // State to track if we have already loaded data for the current selection
    // This prevents infinite loops of fetching
    const [hasFetchedForSelection, setHasFetchedForSelection] = useState(false);

    // Reset the fetch tracker when the table selection changes
    useEffect(() => {
        setHasFetchedForSelection(false);
    }, [selectedSourceTable, selectedTargetTable, selectedSource?.name, selectedTarget?.name]);

    // --- HELPER: Save mappings to Database ---
    const saveMappingsToDB = async (mappingsToSave) => {
        if (!selectedSource || !selectedTarget) return;

        try {
            await fetch(API_URLs.hfa_save_mapping_config, { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: 1, // Replace with actual user ID if available in context
                    source_connection_name: selectedSource.name,
                    source_table_name: selectedSourceTable,
                    target_connection_name: selectedTarget.name,
                    target_table_name: selectedTargetTable,
                    mappings: mappingsToSave
                })
            });
            console.log("✅ Mappings saved to DB");
        } catch (err) {
            console.error("Failed to save mappings to DB", err);
        }
    };

    // --- MAIN LOGIC: Load Data (DB -> AI -> DB) ---
    useEffect(() => {
        // 1. Validate Inputs
        if (
            !selectedSource || 
            !selectedTarget || 
            !selectedSourceTable || 
            !selectedTargetTable ||
            hasFetchedForSelection // Don't fetch if we already did for this pair
        ) {
            return;
        }

        const loadData = async () => {
            setHasFetchedForSelection(true); // Mark as in-progress/done
            dispatch(setLoadingMapping(true));

            try {
                // STEP A: Check Database for existing mappings
                console.log("🔍 Checking Database for existing mappings...");
                const checkResponse = await fetch(API_URLs.hfa_saved_mapping, {
                     method: 'POST',
                     headers: { 'Content-Type': 'application/json' },
                     body: JSON.stringify({
                         user_id: 1,
                         source_connection_name: selectedSource.name,
                         source_table_name: selectedSourceTable,
                         target_connection_name: selectedTarget.name,
                         target_table_name: selectedTargetTable,
                     })
                });
                
                const checkData = await checkResponse.json();

                if (checkData.success && checkData.found && checkData.mappings) {
                    // HIT: Found in DB
                    console.log("📂 Loaded mappings from Database");
                    dispatch(setMappings(checkData.mappings));
                    dispatch(setLoadingMapping(false));
                    return; // Stop here, we are done
                }

                // STEP B: Not in DB, Generate via AI
                console.log("🤖 No DB record found, calling AI...");
                
                const requestData = {
                    source_connection_name: selectedSource.name,
                    source_table_name: selectedSourceTable,
                    target_connection_name: selectedTarget.name,
                    target_table_name: selectedTargetTable,
                    user_id: 1
                };

                const aiResponse = await fetch(API_URLs.hfa_suggest_mapping, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(requestData)
                });
                const aiData = await aiResponse.json();

                if (aiData.success) {
                    let parsedMappings = {};
                    try {
                        // Parse AI output which might be a JSON string or stringified JSON
                        if (typeof aiData.output === 'string') {
                            const jsonMatch = aiData.output.match(/\{[\s\S]*\}/);
                            parsedMappings = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
                        } else {
                            parsedMappings = aiData.output;
                        }

                        // Update Redux
                        dispatch(setMappings(parsedMappings));
                        
                        // STEP C: Auto-save the AI result to DB for next time
                        await saveMappingsToDB(parsedMappings);

                    } catch (e) {
                        console.error("Parsing error", e);
                        dispatch(setMappings({}));
                    }
                } else {
                    console.error("AI Generation failed");
                    dispatch(setMappings({}));
                }
            } catch (err) {
                console.error("API Error during loadData", err);
                dispatch(setMappings({}));
            } finally {
                dispatch(setLoadingMapping(false));
            }
        };

        loadData();

    }, [
        selectedSourceTable, 
        selectedTargetTable, 
        selectedSource?.name, 
        selectedTarget?.name, 
        hasFetchedForSelection,
        dispatch
    ]);

    // --- Handlers ---

    const handleEditMapping = (targetField, currentExpression) => {
        setEditingField(targetField);
        setEditValue(currentExpression);
    };

    const handleSaveMapping = async (targetField) => {
        // 1. Update Redux State (UI updates immediately)
        dispatch(updateMapping({
            targetField,
            expression: editValue
        }));

        setEditingField(null);
        setEditValue('');

        // 2. Prepare the full updated object to save to DB
        // We clone 'mappings' and update the specific field because Redux update is async
        const updatedMappings = {
            ...mappings,
            [targetField]: {
                ...mappings[targetField],
                expression: editValue
            }
        };

        // 3. Sync to DB
        await saveMappingsToDB(updatedMappings);
    };

    const handleCancelEdit = () => {
        setEditingField(null);
        setEditValue('');
    };

    const regenerateMappings = async () => {
        if (!selectedSource || !selectedTarget) return;
        
        dispatch(setLoadingMapping(true));
        try {
            const requestData = {
                source_connection_name: selectedSource.name,
                source_table_name: selectedSourceTable,
                target_connection_name: selectedTarget.name,
                target_table_name: selectedTargetTable,
                user_id: 1
            };

            const response = await fetch(API_URLs.hfa_suggest_mapping, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestData)
            });

            const data = await response.json();

            if (data.success) {
                let parsedMappings;
                if (typeof data.output === 'string') {
                    const jsonMatch = data.output.match(/\{[\s\S]*\}/);
                    parsedMappings = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
                } else {
                    parsedMappings = data.output;
                }
                
                dispatch(setMappings(parsedMappings));
                // Overwrite DB with new AI suggestion
                await saveMappingsToDB(parsedMappings);
            } 
        } catch (error) {
            console.error('Error regenerating mappings:', error);
        } finally {
            dispatch(setLoadingMapping(false));
        }
    };

    // --- Render Logic ---

    const renderMappingCard = (tableName, tableMappings) => {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-gray-200 rounded-lg p-4"
            >
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">{tableName}</h3>
                    <div className="flex items-center space-x-2">
                        <FiZap className="w-4 h-4 text-purple-600" />
                        <span className="text-sm text-purple-600 font-medium">AI Suggested</span>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" style={{ minWidth: '150px' }}>Target Field</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" style={{ minWidth: '150px' }}>Source Field</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" style={{ minWidth: '200px' }}>Mapping Expression</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" style={{ minWidth: '350px' }}>Explanation</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {Object.entries(tableMappings).map(([targetField, mappingData]) => {
                                const expression = mappingData?.expression || '';
                                const sourceField = mappingData?.source_field || '';
                                const explanation = mappingData?.explanation || 'AI generated mapping';
                                return (
                                    <tr
                                        key={targetField}
                                        onClick={() => setSelectedRowField(targetField)}
                                        className={cn(
                                            selectedRowField === targetField ? 'bg-blue-100' : 'hover:bg-blue-50',
                                            'cursor-pointer'
                                        )}
                                    >
                                        <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {targetField}
                                        </td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                            {sourceField}
                                        </td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm">
                                            {editingField === targetField ? (
                                                <div className="flex items-center space-x-2">
                                                    <Input
                                                        value={editValue}
                                                        onChange={(e) => setEditValue(e.target.value)}
                                                        className="flex-1 text-sm font-mono"
                                                        placeholder="Enter transformation expression"
                                                    />
                                                    <Button
                                                        size="sm"
                                                        onClick={() => handleSaveMapping(targetField)}
                                                        className="px-2 py-1"
                                                    >
                                                        <FiCheck className="w-3 h-3" />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={handleCancelEdit}
                                                        className="px-2 py-1"
                                                    >
                                                        ✕
                                                    </Button>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between">
                                                    <code className="text-sm bg-white px-2 py-1 rounded border font-mono text-blue-900">
                                                        {expression}
                                                    </code>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => handleEditMapping(targetField, expression)}
                                                        className="ml-2 p-1"
                                                    >
                                                        <FiEdit3 className="w-3 h-3" />
                                                    </Button>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-2 text-sm text-gray-500">
                                            {explanation}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        );
    };

    if (loadingMapping) {
        return (
            <div className="min-h-[500px] flex items-center justify-center">
                <div className="flex flex-col items-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
                    <span className="text-gray-600 text-lg">
                        Processing... Checking saved configurations or calling AI...
                    </span>
                </div>
            </div>
        );
    }

    // Group mappings by table (using target table name)
    const groupedMappings = {};
    if (selectedTargetTable && Object.keys(mappings).length > 0) {
        groupedMappings[selectedTargetTable] = mappings;
    }

    return (
        <div className="p-4">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">AI-Powered Mapping Suggestions</h2>
                        <p className="text-gray-600">
                            Intelligent field mapping between {selectedSource?.name} and {selectedTarget?.name}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            onClick={regenerateMappings}
                            variant="outline"
                            className="flex items-center gap-2"
                            disabled={loadingMapping}
                        >
                            <FiRefreshCw className="w-4 h-4" />
                            Regenerate
                        </Button>
                    </div>
                </div>
            </div>

            {/* Mapping Overview */}
            <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                        <FiCode className="w-4 h-4 text-blue-900" />
                        <span className="text-sm font-medium text-blue-900">Source</span>
                    </div>
                    <p className="text-blue-950 font-medium">{selectedSource?.name}</p>
                    <p className="text-xs text-blue-900 mt-1">1 table selected</p>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 flex items-center justify-center">
                    <div className="text-center">
                        <FiZap className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                        <span className="text-sm font-medium text-purple-900">AI Mapping</span>
                    </div>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                        <FiCheck className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-900">Target</span>
                    </div>
                    <p className="text-green-700 font-medium">{selectedTarget?.name}</p>
                    <p className="text-xs text-green-600 mt-1">{Object.keys(mappings).length} mappings generated</p>
                </div>
            </div>

            {/* Mappings by Table */}
            <div className="space-y-6">
                {Object.keys(groupedMappings).length > 0 ? (
                    Object.entries(groupedMappings).map(([tableName, tableMappings]) => (
                        <div key={tableName}>
                            {renderMappingCard(tableName, tableMappings)}
                        </div>
                    ))
                ) : (
                    <div className="text-center py-12">
                        <FiZap className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No Mappings Available</h3>
                        <p className="text-gray-500">Try clicking "Regenerate" or check your connection.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HistoryMappingSuggestion;