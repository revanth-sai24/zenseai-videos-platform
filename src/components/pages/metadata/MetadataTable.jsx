import React, { useMemo, useRef, useEffect, useCallback } from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import '@/styles/styles.css';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
ModuleRegistry.registerModules([AllCommunityModule]);

export default function MetadataTable({ columns, data, loading, pagination, onCellValueChanged, onPaginationChanged }) {
    const gridRef = useRef();

    // Map columns to AG Grid columnDefs
    const columnDefs = useMemo(
        () =>
            columns.map((col, idx) => ({
                headerName: col.label,
                field: col.key,
                filter: false,
                editable: col.editable ?? true,
                resizable: true,
                sortable: true,
                cellStyle: {
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    fontSize: 15,
                    padding: '8px 4px',
                    transition: 'background 0.2s',
                },
                headerClass: 'ag-header-cell',
                // Remove inline headerStyle - let CSS handle all styling including borders
            })),
        [columns]
    );

    // Custom header and row styles (handled by kc.module.css)

    // Handle cell value change (inline editing)
    const handleCellValueChanged = useCallback((params) => {
        // Add a flash animation to the edited cell
        if (params && params.column && params.column.colId) {
            const cell = document.querySelector(
                `.ag-row[row-index="${params.rowIndex}"] .ag-cell[col-id="${params.column.colId}"]`
            );
            if (cell) {
                cell.classList.add('ag-cell-updated');
                setTimeout(() => cell.classList.remove('ag-cell-updated'), 700);
            }
        }
        if (onCellValueChanged) onCellValueChanged(params);
    }, [onCellValueChanged]);

    // Effect to handle data changes and refresh pagination
    useEffect(() => {
        if (gridRef.current && gridRef.current.api) {
            if (data && data.length > 0) {
                // Ensure pagination is updated when data changes
                setTimeout(() => {
                    if (gridRef.current && gridRef.current.api) {
                        gridRef.current.api.paginationGoToFirstPage();
                    }
                }, 50);
            }
        }
    }, [data]);

    // Grid options - following the same pattern as ProcessedFilesTables
    const gridOptions = useMemo(() => ({
        defaultColDef: {
            resizable: true,
            sortable: true,
            filter: false
        },
        pagination: data && data.length > 0, // Only show pagination when there's actual data
        suppressPaginationPanel: !data || data.length === 0, // Suppress pagination panel when no data
        paginationPageSize: pagination?.pageSize || 10,
        paginationPageSizeSelector: [10, 20, 50, 100],
        suppressRowClickSelection: true,
        rowHeight: 50,
        headerHeight: 45,
        animateRows: true,
        enableCellTextSelection: true,
        suppressCellFocus: false
    }), [pagination?.pageSize, data]);

    // Handle pagination changes - only when there's data
    const handlePaginationChanged = useCallback((event) => {
        if (event.api && onPaginationChanged && data && data.length > 0) {
            onPaginationChanged({
                page: event.api.paginationGetCurrentPage(),
                pageSize: event.api.paginationGetPageSize()
            });
        }
    }, [onPaginationChanged, data]);

    return (
        <div className="bg-white rounded shadow p-0">
            <div
                style={{
                    minHeight: 100,
                    height: 300,
                    width: '100%',
                    borderRadius: 10,
                    boxShadow: "0 2px 12px #0001"
                }}
                className="ag-theme-alpine"
            >
                {!data || data.length === 0 ? (
                    <div style={{
                        height: 240,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#888',
                        fontSize: '16px',
                        fontWeight: '500',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: '18px', marginBottom: '8px' }}>
                            No data to display
                        </div>
                        <div style={{ fontSize: '14px', color: '#aaa' }}>
                            Please select a domain and tables, then click "Get Metadata" to view data
                        </div>
                    </div>
                ) : (
                    <AgGridReact
                        ref={gridRef}
                        columnDefs={columnDefs}
                        rowData={data}
                        gridOptions={gridOptions}
                        onCellValueChanged={handleCellValueChanged}
                        onPaginationChanged={handlePaginationChanged}
                        overlayNoRowsTemplate={`<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;color:#888;font-size:16px;font-weight:500;text-align:center;padding:20px;"><div style="font-size:18px;margin-bottom:8px;">No data to display</div><div style="font-size:14px;color:#aaa;">Please select a domain and tables, then click "Get Metadata" to view data</div></div>`}
                        overlayLoadingTemplate={`<div style="display:flex;align-items:center;justify-content:center;color:#888;font-size:16px;font-weight:500;"><div>Loading...</div></div>`}
                    />
                )}
            </div>
        </div>
    );
}