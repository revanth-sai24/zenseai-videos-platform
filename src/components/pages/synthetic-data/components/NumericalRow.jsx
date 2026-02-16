"use client";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export function NumericalRow({ columnName, columnData, onTypeChange, onConfigChange }) {
    const handleMinChange = (value) => {
        onConfigChange(columnName, {
            ...columnData,
            config: {
                ...columnData.config,
                min_value: parseFloat(value) || 0
            }
        });
    };

    const handleMaxChange = (value) => {
        onConfigChange(columnName, {
            ...columnData,
            config: {
                ...columnData.config,
                max_value: parseFloat(value) || 100
            }
        });
    };

    return (
        <div className="space-y-3">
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
                        <SelectItem value="numerical">Numerical</SelectItem>
                        <SelectItem value="categorical">Categorical</SelectItem>
                        <SelectItem value="datetime">DateTime</SelectItem>
                        <SelectItem value="boolean">Boolean</SelectItem>
                        <SelectItem value="id">ID</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {columnData.type === 'numerical' && (
                <div className="grid grid-cols-2 gap-4 ml-4">
                    <div>
                        <Label className="text-sm text-gray-600">Min Value</Label>
                        <Input
                            type="number"
                            value={columnData.config?.min_value || 0}
                            onChange={(e) => handleMinChange(e.target.value)}
                            placeholder="0"
                        />
                    </div>
                    <div>
                        <Label className="text-sm text-gray-600">Max Value</Label>
                        <Input
                            type="number"
                            value={columnData.config?.max_value || 100}
                            onChange={(e) => handleMaxChange(e.target.value)}
                            placeholder="100"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}