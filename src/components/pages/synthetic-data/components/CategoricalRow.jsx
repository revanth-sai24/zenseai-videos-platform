"use client";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export function CategoricalRow({ columnName, columnData, onTypeChange }) {
    return (
        <div className="grid grid-cols-2 gap-4 items-center">
            <Label>{columnName}</Label>
            <Select
                value={columnData.type}
                onValueChange={onTypeChange}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="categorical">Categorical</SelectItem>
                    <SelectItem value="datetime">DateTime</SelectItem>
                    <SelectItem value="boolean">Boolean</SelectItem>
                    <SelectItem value="id">ID</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
}