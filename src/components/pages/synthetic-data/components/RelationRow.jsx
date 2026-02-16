"use client";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export function RelationRow({
    relationship,
    index,
    tables,
    onUpdate,
    onDelete
}) {
    const updateRelationship = (field, value) => {
        onUpdate(index, {
            ...relationship,
            [field]: value
        });
    };

    const getTableColumns = (tableName) => {
        if (!tables[tableName]?.columns) return [];
        return Object.keys(tables[tableName].columns);
    };

    return (
        <div className="border rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
                <h4 className="font-medium">Relationship {index + 1}</h4>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(index)}
                    className="text-red-600 hover:text-red-800"
                >
                    <X className="w-4 h-4" />
                </Button>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {/* Parent Table */}
                <div className="space-y-2">
                    <Label>Parent Table</Label>
                    <Select
                        value={relationship.parent_table || undefined}
                        onValueChange={(value) => updateRelationship('parent_table', value)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select parent table" />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.keys(tables).map(tableName => (
                                <SelectItem key={tableName} value={tableName}>
                                    {tableName}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Child Table */}
                <div className="space-y-2">
                    <Label>Child Table</Label>
                    <Select
                        value={relationship.child_table || undefined}
                        onValueChange={(value) => updateRelationship('child_table', value)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select child table" />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.keys(tables).map(tableName => (
                                <SelectItem key={tableName} value={tableName}>
                                    {tableName}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Parent Column */}
                <div className="space-y-2">
                    <Label>Parent Column</Label>
                    <Select
                        value={relationship.parent_column || undefined}
                        onValueChange={(value) => updateRelationship('parent_column', value)}
                        disabled={!relationship.parent_table}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select parent column" />
                        </SelectTrigger>
                        <SelectContent>
                            {getTableColumns(relationship.parent_table).map(columnName => (
                                <SelectItem key={columnName} value={columnName}>
                                    {columnName}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Child Column */}
                <div className="space-y-2">
                    <Label>Child Column</Label>
                    <Select
                        value={relationship.child_column || undefined}
                        onValueChange={(value) => updateRelationship('child_column', value)}
                        disabled={!relationship.child_table}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select child column" />
                        </SelectTrigger>
                        <SelectContent>
                            {getTableColumns(relationship.child_table).map(columnName => (
                                <SelectItem key={columnName} value={columnName}>
                                    {columnName}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
        </div>
    );
}