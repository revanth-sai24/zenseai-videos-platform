//Addrelationshipmodal

"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useSelector, useDispatch } from "react-redux";
import {
    selectAddRelationshipModal,
    setAddRelationshipModalField,
    resetAddRelationshipModal,
    selectModelLoading,
    setRelationshipsWithLocalChanges,
    selectSelectedTables,
    selectTables,
    selectRelationships,
    selectSelectedDataset
} from "@/store/slices/modelSlice";
import { useGetTableColumns } from "@/components/pages/modelIQ/ModelQueries";

export default function AddRelationshipModal({ open, onClose, tables, relationshipTypes, onSave }) {
    const dispatch = useDispatch();
    const loading = useSelector(selectModelLoading);
    const currentState = useSelector(selectRelationships) || { relationships: [], tables: {} };
    const selectedDataset = useSelector(selectSelectedDataset);
    // Only show selected tables in dropdowns
    const selectedTables = useSelector(selectSelectedTables);
    const allTables = useSelector(selectTables);
    // Map selected table values to label/value objects
    const selectedTableOptions = useMemo(() => {
        if (!selectedTables || !Array.isArray(selectedTables)) return [];
        return selectedTables
            .map(val => allTables.find(t => t.value === val))
            .filter(Boolean);
    }, [selectedTables, allTables]);
    const {
        sourceTable,
        targetTable,
        sourceColumn,
        targetColumn,
        sourceType,
        targetType,
        relationshipType,
    } = useSelector(selectAddRelationshipModal);

    // Debounced table selection for columns API
    const [debouncedSourceTable, setDebouncedSourceTable] = useState(sourceTable);
    const [debouncedTargetTable, setDebouncedTargetTable] = useState(targetTable);

    useEffect(() => {
        const handler = setTimeout(() => setDebouncedSourceTable(sourceTable), 200);
        return () => clearTimeout(handler);
    }, [sourceTable]);

    useEffect(() => {
        const handler = setTimeout(() => setDebouncedTargetTable(targetTable), 200);
        return () => clearTimeout(handler);
    }, [targetTable]);

    // Fetch columns for source/target tables (debounced)
    const userId = 1; // Or get from context/auth if dynamic
    // Use correct param names for backend: source_table_name and target_table_name
    // Always normalize columns to arrays for rendering
    const {
        data: sourceColumnsResp = {},
        isLoading: loadingSourceCols,
    } = useGetTableColumns(
        { source_table_name: debouncedSourceTable, user_id: userId },
        { enabled: !!debouncedSourceTable }
    );
    const {
        data: targetColumnsResp = {},
        isLoading: loadingTargetCols,
    } = useGetTableColumns(
        { target_table_name: debouncedTargetTable, user_id: userId },
        { enabled: !!debouncedTargetTable }
    );

    // Extract columns array from backend response shape
    const sourceColumns = Array.isArray(sourceColumnsResp)
        ? sourceColumnsResp
        : (sourceColumnsResp?.columns?.[debouncedSourceTable?.toLowerCase?.()] || []);
    const targetColumns = Array.isArray(targetColumnsResp)
        ? targetColumnsResp
        : (targetColumnsResp?.columns?.[debouncedTargetTable?.toLowerCase?.()] || []);

    // Reset fields when modal opens/closes
    useEffect(() => {
        if (open) {
            dispatch(resetAddRelationshipModal());
        }
    }, [open, dispatch]);

    // When a column is selected, set its data type in the corresponding input
    const handleFieldChange = (field) => (value) => {
        dispatch(setAddRelationshipModalField({ field, value }));
        if (field === "sourceColumn") {
            const col = sourceColumns.find((c) => c.column_name === value);
            dispatch(setAddRelationshipModalField({ field: "sourceType", value: col?.data_type || "" }));
        }
        if (field === "targetColumn") {
            const col = targetColumns.find((c) => c.column_name === value);
            dispatch(setAddRelationshipModalField({ field: "targetType", value: col?.data_type || "" }));
        }
    };

    const handleInputChange = (field) => (e) => {
        dispatch(setAddRelationshipModalField({ field, value: e.target.value }));
    };

    const handleSave = async () => {
        try {
            // Log source and target column information
            console.log('Source Column Details:', {
                column: sourceColumn,
                type: sourceType,
                fullColumn: sourceColumns.find(c => c.column_name === sourceColumn)
            });
            console.log('Target Column Details:', {
                column: targetColumn,
                type: targetType,
                fullColumn: targetColumns.find(c => c.column_name === targetColumn)
            });

            // Create new relationship object matching the existing structure
            const newRel = {
                connection_id: 2, // Using the same connection_id as existing relationships
                domain_name: selectedDataset || 'testmysql', // Use selected dataset or fallback
                relation_identifier: 'user', // User-created relationships have identifier 'user'
                relationship_type: relationshipType || 'FOREIGN KEY', // Use selected relationship type
                source_table_name: sourceTable || '',
                source_column_name: sourceColumn || '',
                source_column_type: sourceType || '',
                target_table_name: targetTable || '',
                target_column_name: targetColumn || '',
                target_column_type: targetType || '',
                relationship_id: Date.now(), // Generate a temporary ID
            };

            console.log('New Relationship Object:', newRel);

            // Get current relationships from Redux state
            const currentRelationships = currentState?.relationships || [];
            console.log('Current relationships before save:', currentRelationships);

            // Update relationships array
            const updatedRelationships = [...currentRelationships, newRel];
            console.log('Updated relationships array:', updatedRelationships);

            // Update Redux state immediately for optimistic UI update
            dispatch(setRelationshipsWithLocalChanges({
                relationships: updatedRelationships,
                success: true,
                tables: currentState?.tables || {}
            }));

            // If parent has provided an onSave callback, call it
            // This prevents the parent from refetching data which would overwrite our changes
            if (onSave && typeof onSave === 'function') {
                console.log('Calling parent onSave callback');
                onSave(newRel);
            }

            console.log('Added new relationship:', newRel);

            // Close modal
            onClose();
        } catch (error) {
            console.error('Error saving relationship:', error);
        }
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 top-0 left-0 right-0 bottom-0 z-50 flex items-center justify-center bg-black/30" style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh' }}>

            {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-50">
                    <LoadingSpinner />
                </div>
            )}



            <Card className="w-full max-w-4xl p-6 relative">
                <button className="absolute top-3 right-3 text-xl" onClick={onClose}>&times;</button>
                <div className="flex justify-center ">
                    <h2 className="text-lg font-bold mb-4 text-primary">ADD RELATION</h2>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <Label className="text-sm font-medium mb-2 block">Select Source Table</Label>
                        <Select value={sourceTable} onValueChange={handleFieldChange("sourceTable")}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select Source Table" />
                            </SelectTrigger>
                            <SelectContent position="popper" side="bottom" align="start" avoidCollisions={false} sticky="always">
                                {selectedTableOptions.map((t) => (
                                    <SelectItem
                                        key={t.value}
                                        value={t.value}
                                    >
                                        {t.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label className="text-sm font-medium mb-2 block">Select Target Table</Label>
                        <Select value={targetTable} onValueChange={handleFieldChange("targetTable")}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select Target Table" />
                            </SelectTrigger>
                            <SelectContent position="popper" side="bottom" align="start" avoidCollisions={false} sticky="always">
                                {selectedTableOptions.map((t) => (
                                    <SelectItem
                                        key={t.value}
                                        value={t.value}
                                    >
                                        {t.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label className="text-sm font-medium mb-2 block">Select Source Column</Label>
                        <Select value={sourceColumn} onValueChange={handleFieldChange("sourceColumn")} disabled={!sourceTable || loadingSourceCols}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Source Column" />
                            </SelectTrigger>
                            <SelectContent position="popper" side="bottom" align="start" avoidCollisions={false} sticky="always">
                                {loadingSourceCols ? (
                                    <div className="px-2 py-1 text-gray-500">Loading...</div>
                                ) : sourceColumns.length === 0 ? (
                                    <div className="px-2 py-1 text-gray-500">No columns</div>
                                ) : (
                                    sourceColumns.map((col) => (
                                        <SelectItem key={col.column_name} value={col.column_name}>
                                            {col.column_name}
                                        </SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label className="text-sm font-medium mb-2 block">Select Target Column</Label>
                        <Select value={targetColumn} onValueChange={handleFieldChange("targetColumn")} disabled={!targetTable || loadingTargetCols}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Target Column" />
                            </SelectTrigger>
                            <SelectContent position="popper" side="bottom" align="start" avoidCollisions={false} sticky="always">
                                {loadingTargetCols ? (
                                    <div className="px-2 py-1 text-gray-500">Loading...</div>
                                ) : targetColumns.length === 0 ? (
                                    <div className="px-2 py-1 text-gray-500">No columns</div>
                                ) : (
                                    targetColumns.map((col) => (
                                        <SelectItem key={col.column_name} value={col.column_name}>
                                            {col.column_name}
                                        </SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label className="text-sm font-medium mb-2 block">Source Column DataType</Label>
                        <input
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent"
                            value={sourceType}
                            onChange={handleInputChange("sourceType")}
                            placeholder="Source DataType"
                        />
                    </div>
                    <div>
                        <Label className="text-sm font-medium mb-2 block">Target Column DataType</Label>
                        <input
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent"
                            value={targetType}
                            onChange={handleInputChange("targetType")}
                            placeholder="Target DataType"
                        />
                    </div>
                    <div>
                        <Label className="text-sm font-medium mb-2 block">Select Relationship</Label>
                        <Select value={relationshipType} onValueChange={handleFieldChange("relationshipType")}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select Relationship" />
                            </SelectTrigger>
                            <SelectContent position="popper" side="bottom" align="start" avoidCollisions={false} sticky="always">
                                {relationshipTypes.map((r) => (
                                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="flex justify-center mt-4">
                    <Button
                        className="bg-blue-900 hover:bg-blue-950 text-white px-8 py-2"
                        data-testid="add-relation-save-btn"
                        variant="default"
                        disabled={loading}
                        onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            if (!loading) {
                                console.log('Save button clicked - event:', e);
                                handleSave();
                            }
                        }}
                    >
                        Save
                    </Button>
                </div>
            </Card>
        </div>
    );
}