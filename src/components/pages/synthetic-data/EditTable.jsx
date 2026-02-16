"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { CategoricalRow } from "./components/CategoricalRow";
import { NumericalRow } from "./components/NumericalRow";
import { Alert } from "@/components/ui/alert";

export function EditTable({ tableName, multiTableData, setMultiTableData, onClose }) {
    const [localData, setLocalData] = useState(
        multiTableData.metadata.tables[tableName]
    );
    const [pkRequired, setPkRequired] = useState(false);

    useEffect(() => {
        // Check if this table is involved in any relationships
        const isInvolved = multiTableData.metadata.relationships?.some(
            rel => rel.parent_table === tableName || rel.child_table === tableName
        );
        setPkRequired(isInvolved);
    }, [tableName, multiTableData.metadata.relationships]);

    const handlePrimaryKeyChange = (value) => {
        setLocalData(prev => ({
            ...prev,
            primary_key: value
        }));
    };

    const handleTypeChange = (columnName, type) => {
        setLocalData(prev => ({
            ...prev,
            columns: {
                ...prev.columns,
                [columnName]: {
                    ...prev.columns[columnName],
                    sdtype: type
                }
            }
        }));
    };

    const validateBeforeSave = () => {
        if (pkRequired && !localData.primary_key) {
            return "Primary key is required for tables involved in relationships";
        }
        return null;
    };

    const handleSave = () => {
        const error = validateBeforeSave();
        if (error) {
            alert(error);
            return;
        }

        setMultiTableData(prev => ({
            ...prev,
            metadata: {
                ...prev.metadata,
                tables: {
                    ...prev.metadata.tables,
                    [tableName]: localData
                }
            }
        }));
        onClose();
    };

    return (
        <div className="space-y-6">
            <div>
                <Label className="flex items-center gap-2">
                    Primary Key
                    {pkRequired && <span className="text-red-500">*</span>}
                </Label>
                <Select
                    value={localData.primary_key}
                    onValueChange={handlePrimaryKeyChange}
                >
                    <SelectTrigger className={pkRequired && !localData.primary_key ? "border-red-500" : ""}>
                        <SelectValue placeholder="Select primary key" />
                    </SelectTrigger>
                    <SelectContent>
                        {Object.keys(localData.columns).map(columnName => (
                            <SelectItem key={columnName} value={columnName}>
                                {columnName}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {pkRequired && !localData.primary_key && (
                    <Alert variant="destructive" className="mt-2">
                        This table is involved in relationships and requires a primary key
                    </Alert>
                )}
            </div>

            <div className="space-y-4">
                <Label className="text-base font-semibold">Column Configuration</Label>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                    {Object.entries(localData.columns).map(([columnName, columnInfo]) => (
                        <div key={columnName} className="grid grid-cols-2 gap-4 items-center p-3 border rounded-lg">
                            <Label className="font-medium">{columnName}</Label>
                            <Select
                                value={columnInfo.sdtype || undefined}
                                onValueChange={(type) => handleTypeChange(columnName, type)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select column type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="categorical">Categorical</SelectItem>
                                    <SelectItem value="numerical">Numerical</SelectItem>
                                    <SelectItem value="datetime">DateTime</SelectItem>
                                    <SelectItem value="boolean">Boolean</SelectItem>
                                    <SelectItem value="id">ID</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex justify-end gap-4">
                <Button variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button onClick={handleSave}>
                    Save Changes
                </Button>
            </div>
        </div>
    );
}