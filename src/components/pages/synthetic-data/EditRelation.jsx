"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RelationRow } from "./components/RelationRow";
import { Plus } from "lucide-react";

export function EditRelation({ multiTableData, setMultiTableData, onClose }) {
    const [localRelationships, setLocalRelationships] = useState(
        multiTableData.metadata.relationships || []
    );

    const addRelationship = () => {
        setLocalRelationships([
            ...localRelationships,
            {
                parent_table: "",
                child_table: "",
                parent_column: "",
                child_column: ""
            }
        ]);
    };

    const updateRelationship = (index, updatedRelationship) => {
        const newRelationships = [...localRelationships];
        newRelationships[index] = updatedRelationship;
        setLocalRelationships(newRelationships);
    };

    const deleteRelationship = (index) => {
        const newRelationships = localRelationships.filter((_, i) => i !== index);
        setLocalRelationships(newRelationships);
    };

    const handleSave = () => {
        // Filter out incomplete relationships
        const validRelationships = localRelationships.filter(rel =>
            rel.parent_table &&
            rel.child_table &&
            rel.parent_column &&
            rel.child_column
        );

        setMultiTableData((prev) => ({
            ...prev,
            metadata: {
                ...prev.metadata,
                relationships: validRelationships,
            },
        }));

        if (onClose) {
            onClose();
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-semibold">Table Relationships</h3>
                    <p className="text-sm text-gray-600">
                        Define how tables are related to each other for synthetic data generation.
                    </p>
                </div>
                <Button onClick={addRelationship} className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Add Relationship
                </Button>
            </div>

            {localRelationships.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                    <p>No relationships defined yet.</p>
                    <p className="text-sm">Click "Add Relationship" to create your first relationship.</p>
                </div>
            ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                    {localRelationships.map((relationship, index) => (
                        <RelationRow
                            key={index}
                            relationship={relationship}
                            index={index}
                            tables={multiTableData.metadata.tables || {}}
                            onUpdate={updateRelationship}
                            onDelete={deleteRelationship}
                        />
                    ))}
                </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button onClick={handleSave} className="bg-blue-900 hover:bg-blue-950">
                    Save Relationships
                </Button>
            </div>
        </div>
    );
}