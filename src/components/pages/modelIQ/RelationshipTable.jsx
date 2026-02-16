//relationshiptable

"use client";
import React, { useMemo, useRef, useEffect, useCallback } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
ModuleRegistry.registerModules([AllCommunityModule]);
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Download } from "lucide-react";

import { useSelector } from "react-redux";
import { selectSelectedDataset } from "@/store/slices/modelSlice";

// Import global AG Grid styles
import "@/styles/styles.css";

export default function RelationshipTable({
    onAddRelationship,
    onDeleteRelationship,
    onSaveRelationship,
    onVisualizeRelations,
    onRelationshipsUsingLLM,
    onDownloadRelationships,
    onDownloadModelDocumentation,
    onDownloadViewScript,
    llmLoading = false,
    downloadLoading = false,
    modelDocLoading = false,
    viewScriptLoading = false,
    onSelectRow,
    selectedRows,
    showCheckboxes,
    relationships,
    columnDefs: propColumnDefs,
    pagination,
    onPageChange,
    onPageSizeChange,
    addManualRelationship,
}) {
    const gridRef = useRef();

    // Use propColumnDefs if provided, otherwise fallback to default columns
    const columnDefs = useMemo(() => {
        if (propColumnDefs && Array.isArray(propColumnDefs) && propColumnDefs.length > 0) {
            // Inject checkboxSelection/headerCheckboxSelection for the first column if showCheckboxes is true
            // Show checkboxes for rows with relation_identifier = "user" or "llm" (not "schema")
            // Also apply consistent styling to all columns
            return propColumnDefs.map((col, idx) => {
                const baseCol = {
                    ...col,
                    filter: false,
                    sortable: true,
                    cellStyle: { fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }
                };

                if (idx === 0) {
                    return {
                        ...baseCol,
                        checkboxSelection: showCheckboxes ? (params) => {
                            return params.data && (params.data.relation_identifier === 'user' || params.data.relation_identifier === 'llm');
                        } : false,
                        headerCheckboxSelection: false, // Disable header checkbox since not all rows are selectable
                    };
                }
                return baseCol;
            });
        }
        // fallback default
        return [
            {
                headerName: "Source Table Name",
                field: "source_table_name",
                checkboxSelection: showCheckboxes ? (params) => {
                    return params.data && (params.data.relation_identifier === 'user' || params.data.relation_identifier === 'llm');
                } : false,
                headerCheckboxSelection: false, // Disable header checkbox since not all rows are selectable
                editable: false,
                flex: 1.2,
                minWidth: 180,
                filter: false,
                sortable: true,
                cellStyle: { fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }
            },
            {
                headerName: "Source Column Name",
                field: "source_column_name",
                editable: false,
                flex: 1,
                minWidth: 160,
                filter: false,
                sortable: true,
                cellStyle: { fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }
            },
            {
                headerName: "Source Column Type",
                field: "source_column_type",
                editable: false,
                flex: 0.8,
                minWidth: 140,
                filter: false,
                sortable: true,
                cellStyle: { fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }
            },
            {
                headerName: "Target Table Name",
                field: "target_table_name",
                editable: false,
                flex: 1.2,
                minWidth: 180,
                filter: false,
                sortable: true,
                cellStyle: { fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }
            },
            {
                headerName: "Target Column Name",
                field: "target_column_name",
                editable: false,
                flex: 1,
                minWidth: 160,
                filter: false,
                sortable: true,
                cellStyle: { fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }
            },
            {
                headerName: "Target Column Type",
                field: "target_column_type",
                editable: false,
                flex: 0.8,
                minWidth: 140,
                filter: false,
                sortable: true,
                cellStyle: { fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }
            },
            {
                headerName: "Relationship",
                field: "relationship_type",
                editable: false,
                flex: 0.8,
                minWidth: 120,
                filter: false,
                sortable: true,
                cellStyle: { fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }
            },
        ];
    }, [propColumnDefs, showCheckboxes]);

    // AG Grid row selection logic (fix: always define callback)
    const onSelectionChanged = useCallback(() => {
        if (!onSelectRow) return;
        const selectedNodes = gridRef.current?.api.getSelectedNodes() || [];
        const selectedData = selectedNodes.map((node) => node.data);
        onSelectRow(selectedData);
    }, [onSelectRow]);

    // Effect to sync AG Grid pagination with Redux state
    useEffect(() => {
        if (gridRef.current?.api) {
            const currentPage = gridRef.current.api.paginationGetCurrentPage() + 1;
            const currentPageSize = gridRef.current.api.paginationGetPageSize();

            // Sync page if different
            if (currentPage !== pagination.page) {
                gridRef.current.api.paginationGoToPage(pagination.page - 1);
            }

            // Sync page size if different
            if (currentPageSize !== pagination.pageSize) {
                gridRef.current.api.paginationSetPageSize(pagination.pageSize);
            }
        }
    }, [pagination.page, pagination.pageSize]);

    // Effect to clear grid selection when selectedRows changes to empty
    useEffect(() => {
        if (gridRef.current?.api && (!selectedRows || selectedRows.length === 0)) {
            gridRef.current.api.deselectAll();
        }
    }, [selectedRows]);

    // Map backend relationships to AG Grid row format: use backend keys, fill missing fields as empty
    const mappedRows = useMemo(() => {
        if (!relationships || !Array.isArray(relationships)) return [];

        return relationships.map((rel, index) => {
            const mappedRow = {
                source_table_name: rel.source_table_name || '',
                source_column_name: rel.source_column_name || '',
                source_column_type: rel.source_column_type || '',
                target_table_name: rel.target_table_name || '',
                target_column_name: rel.target_column_name || '',
                target_column_type: rel.target_column_type || '',
                relationship_type: rel.relationship_type || '',
                relation_identifier: rel.relation_identifier || 'user', // Default to 'user' for new relationships
                // Include relationship_id for precise deletion (most important field)
                relationship_id: rel.relationship_id,
                // Include other backend fields that might be useful
                connection_id: rel.connection_id,
                domain_name: rel.domain_name,
                user_id: rel.user_id,
                // Add a unique key for easier comparison - now using relationship_id when available
                key: rel.relationship_id || JSON.stringify({
                    source_table_name: rel.source_table_name,
                    source_column_name: rel.source_column_name,
                    target_table_name: rel.target_table_name,
                    target_column_name: rel.target_column_name,
                    relationship_type: rel.relationship_type,
                    index: index // Include index to ensure uniqueness
                }).toLowerCase(),
                // Add original index for precise identification - this is the index in the FULL array
                originalIndex: index,
                // Add a unique ID for debugging - prioritize relationship_id
                uniqueId: rel.relationship_id || `${rel.source_table_name}_${rel.source_column_name}_${rel.target_table_name}_${rel.target_column_name}_${index}`
            };
            return mappedRow;
        });
    }, [relationships]);

    // No need for pagination logic since AG Grid handles it internally
    const totalRows = mappedRows.length;

    // Get selectedDataset from Redux for correct domain_name (top-level, not inside function)
    const selectedDataset = useSelector(selectSelectedDataset);

    // Handler for delete button: call parent handler with local deletion logic
    const handleDelete = () => {
        if (onDeleteRelationship) onDeleteRelationship();
    };

    // Get selectedDataset from Redux for correct domain_name
    // const selectedDataset = useSelector(selectSelectedDataset);

    // Handler for save button: call parent handler
    const handleSave = () => {
        if (onSaveRelationship) onSaveRelationship();
    };

    return (
        <Card className="p-4 mt-6">
            <div className="flex flex-wrap gap-3 mb-4">
                <Button
                    variant="default"
                    className="bg-blue-900 hover:bg-blue-950 text-white"
                    onClick={onAddRelationship}
                >
                    Add Relationship
                </Button>
                <Button variant="destructive" onClick={handleDelete}>
                    Delete Relationships
                </Button>
                <Button
                    variant="default"
                    className="bg-green-700 hover:bg-green-800 text-white"
                    onClick={handleSave}
                >
                    Save Relationship
                </Button>
                <Button
                    variant="default"
                    className="bg-indigo-900 hover:bg-indigo-700 text-white font-medium"
                    onClick={onVisualizeRelations}
                >
                    Visualize Relations
                </Button>
                <Button
                    variant="default"
                    className="bg-purple-700 hover:bg-purple-800 text-white font-medium"
                    onClick={onRelationshipsUsingLLM}
                    disabled={llmLoading}
                >
                    Relationships using LLM
                </Button>
            </div>
            <div className="ag-theme-alpine" style={{ height: 400, width: "100%" }}>
                <AgGridReact
                    ref={gridRef}
                    columnDefs={columnDefs}
                    rowData={mappedRows}
                    rowSelection={showCheckboxes ? "multiple" : "none"}
                    onSelectionChanged={onSelectionChanged}
                    suppressRowClickSelection={false}
                    getRowId={(params) => {
                        // Use relationship_id if available, otherwise fall back to uniqueId
                        return params.data.relationship_id || params.data.uniqueId || `row-${params.data.originalIndex}`;
                    }}
                    defaultColDef={{
                        resizable: true,
                        sortable: true,
                        filter: false
                    }}
                    rowHeight={50}
                    headerHeight={45}
                    animateRows={true}
                    enableCellTextSelection={true}
                    suppressCellFocus={true}
                    overlayNoRowsTemplate={`<span style="color:#888;font-size:20px;">No Rows</span>`}
                    pagination={true}
                    paginationPageSize={pagination.pageSize}
                    paginationPageSizeSelector={[10, 20, 50]}
                    suppressPaginationPanel={false}
                    paginationAutoPageSize={false}
                    onPaginationChanged={(event) => {
                        const currentPage = event.api.paginationGetCurrentPage() + 1;
                        const pageSize = event.api.paginationGetPageSize();

                        // Only update Redux if values actually changed
                        if (currentPage !== pagination.page) {
                            onPageChange(currentPage);
                        }
                        if (pageSize !== pagination.pageSize) {
                            onPageSizeChange(pageSize);
                        }
                    }}
                />
            </div>
            <div className="flex justify-start gap-3 mt-4">
                <Button
                    variant="default"
                    className="bg-orange-600 hover:bg-orange-700 text-white font-medium flex items-center gap-2"
                    onClick={onDownloadRelationships}
                    disabled={downloadLoading}
                >
                    <Download size={16} />
                    {downloadLoading ? 'Downloading...' : 'Download'}
                </Button>
                <Button
                    variant="default"
                    className="bg-blue-900 hover:bg-blue-950 text-white font-medium flex items-center gap-2"
                    onClick={onDownloadModelDocumentation}
                    disabled={modelDocLoading}
                >
                    <Download size={16} />
                    {modelDocLoading ? 'Generating...' : 'Model Doc'}
                </Button>
                <Button
                    variant="default"
                    className="bg-blue-950 hover:bg-blue-800 text-white font-medium flex items-center gap-2"
                    onClick={onDownloadViewScript}
                    disabled={viewScriptLoading}
                >
                    <Download size={16} />
                    {viewScriptLoading ? 'Generating...' : 'View Script'}
                </Button>
            </div>
        </Card>
    );
}
