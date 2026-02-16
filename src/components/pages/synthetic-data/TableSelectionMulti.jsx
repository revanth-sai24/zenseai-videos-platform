"use client";

import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { FiDatabase, FiTable, FiSearch, FiCheck } from 'react-icons/fi';
import { SiSnowflake, SiPostgresql, SiMysql, SiMongodb } from 'react-icons/si';
import { HiDatabase } from 'react-icons/hi';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    setAvailableTables,
    toggleTableSelection,
    setTableSearchTerm,
    setFetchingTables,
    setTableTargetMapping
} from '@/store/slices/syntheticDataStepperSlice';
import axios from 'axios';
import { API_URLs } from '@/lib/apis';
import protectedApiClient from '@/lib/protectedApiClient';

const getDBIcon = (type) => {
    const iconType = type?.toUpperCase();
    switch (iconType) {
        case 'SNOWFLAKE':
            return SiSnowflake;
        case 'POSTGRESQL':
        case 'POSTGRES':
            return SiPostgresql;
        case 'MYSQL':
            return SiMysql;
        case 'MONGODB':
        case 'MONGO':
            return SiMongodb;
        default:
            return HiDatabase;
    }
};

export function TableSelection() {
    const dispatch = useDispatch();
    const {
        selectedSourceConnections = [],
        selectedTargetConnections = [],
        availableTables = {},
        selectedTables = {},
        tableSearchTerms = {},
        fetchingTables = {},
        tableTargetMapping = {}
    } = useSelector((state) => state.syntheticDataStepper || {});

    const [openAccordions, setOpenAccordions] = useState([]);

    useEffect(() => {
        // Fetch tables for all selected source connections
        selectedSourceConnections.forEach((connection) => {
            if (!availableTables[connection.connection_id] && !fetchingTables[connection.connection_id]) {
                fetchTablesForConnection(connection);
            }
        });

        // Open first accordion by default
        if (selectedSourceConnections.length > 0 && openAccordions.length === 0) {
            setOpenAccordions([selectedSourceConnections[0].connection_id]);
        }
    }, [selectedSourceConnections]);

    const fetchTablesForConnection = async (connection) => {
        try {
            dispatch(setFetchingTables({ 
                connectionId: connection.connection_id, 
                fetching: true 
            }));
            
            // const response = await axios.get(
            //     API_URLs.dataforge_get_connection_tables(connection.connection_id)
            // );
            const response = await protectedApiClient.syntheticDataGenerator.getDataforgeConnectionTables(
                            API_URLs.dataforge_get_connection_tables(connection.connection_id)
                        );

            const tables = response.data.tables || [];
            dispatch(setAvailableTables({ 
                connectionId: connection.connection_id, 
                tables 
            }));
        } catch (error) {
            console.error(`Error fetching tables for ${connection.connection_name}:`, error);
        } finally {
            dispatch(setFetchingTables({ 
                connectionId: connection.connection_id, 
                fetching: false 
            }));
        }
    };

    const handleTableToggle = (connectionId, tableName) => {
        dispatch(toggleTableSelection({ connectionId, tableName }));
    };

    const handleSelectAll = (connectionId) => {
        const tables = availableTables[connectionId] || [];
        const currentlySelected = selectedTables[connectionId] || [];
        
        if (currentlySelected.length === tables.length) {
            // Deselect all
            tables.forEach(table => {
                if (currentlySelected.includes(table)) {
                    dispatch(toggleTableSelection({ connectionId, tableName: table }));
                }
            });
        } else {
            // Select all
            tables.forEach(table => {
                if (!currentlySelected.includes(table)) {
                    dispatch(toggleTableSelection({ connectionId, tableName: table }));
                }
            });
        }
    };

    const getFilteredTables = (connectionId) => {
        const tables = availableTables[connectionId] || [];
        const searchTerm = tableSearchTerms[connectionId] || '';
        
        if (!searchTerm.trim()) {
            return tables;
        }
        
        return tables.filter(table =>
            table.toLowerCase().includes(searchTerm.toLowerCase())
        );
    };

    const getTotalSelectedTables = () => {
        return Object.values(selectedTables).reduce((sum, tables) => sum + (Array.isArray(tables) ? tables.length : 0), 0);
    };

    if (selectedSourceConnections.length === 0) {
        return (
            <div className="p-6 flex items-center justify-center h-96">
                <div className="text-center text-gray-500">
                    <FiDatabase className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">No source databases selected</p>
                    <p className="text-sm mt-2">Please go back and select source databases first</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            <div className="mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-1 flex items-center">
                    <FiTable className="w-5 h-5 mr-2 text-blue-600" />
                    Select Tables from Source Databases
                    {getTotalSelectedTables() > 0 && (
                        <Badge variant="secondary" className="ml-2">
                            {getTotalSelectedTables()} tables selected
                        </Badge>
                    )}
                </h2>
                <p className="text-sm text-gray-600">Choose tables from each source database for synthetic data generation</p>
            </div>

            {selectedTargetConnections.length === 0 && (
                <Alert className="border-red-200 bg-red-50">
                    <AlertDescription className="text-red-800 text-sm font-medium">
                        ⚠️ Warning: No target databases selected! Please go back to Step 1 and select at least one target database to store your synthetic data.
                    </AlertDescription>
                </Alert>
            )}

            {selectedTargetConnections.length > 0 && (
                <Alert className="border-blue-200 bg-blue-50">
                    <AlertDescription className="text-blue-800 text-sm">
                        💡 Important: You must select a target database for each selected table below.
                    </AlertDescription>
                </Alert>
            )}

            <Accordion
                type="multiple"
                value={openAccordions}
                onValueChange={setOpenAccordions}
                className="space-y-4"
            >
                {selectedSourceConnections.map((connection, index) => {
                    const Icon = getDBIcon(connection.resource_type);
                    const tables = availableTables[connection.connection_id] || [];
                    const filteredTables = getFilteredTables(connection.connection_id);
                    const selectedCount = (selectedTables[connection.connection_id] || []).length;
                    const isFetching = fetchingTables[connection.connection_id];
                    const searchTerm = tableSearchTerms[connection.connection_id] || '';
                    const allSelected = selectedCount === tables.length && tables.length > 0;

                    return (
                        <AccordionItem
                            key={connection.connection_id}
                            value={connection.connection_id}
                            className="border rounded-lg bg-white shadow-sm"
                        >
                            <AccordionTrigger className="px-4 py-3 hover:no-underline">
                                <div className="flex items-center justify-between w-full pr-4">
                                    <div className="flex items-center space-x-3">
                                        <div className={cn(
                                            "w-10 h-10 rounded-lg flex items-center justify-center",
                                            selectedCount > 0 ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-600"
                                        )}>
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <div className="text-left">
                                            <h3 className="font-semibold text-sm text-gray-900">{connection.connection_name}</h3>
                                            <p className="text-xs text-gray-500">{connection.resource_type}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {selectedCount > 0 && (
                                            <Badge variant="default" className="bg-blue-100 text-blue-700">
                                                {selectedCount} / {tables.length}
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="px-4 pb-4">
                                {isFetching ? (
                                    <div className="flex items-center justify-center py-8">
                                        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                                        <span className="ml-2 text-sm text-gray-600">Loading tables...</span>
                                    </div>
                                ) : (
                                    <>
                                        {/* Search and Select All */}
                                        <div className="mb-4 space-y-3">
                                            <div className="relative">
                                                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                                <Input
                                                    placeholder={`Search tables in ${connection.connection_name}...`}
                                                    value={searchTerm}
                                                    onChange={(e) => dispatch(setTableSearchTerm({
                                                        connectionId: connection.connection_id,
                                                        searchTerm: e.target.value
                                                    }))}
                                                    className="pl-10"
                                                />
                                            </div>
                                            
                                            {tables.length > 0 && (
                                                <div className="flex items-center justify-between">
                                                    <label className="flex items-center space-x-2 cursor-pointer">
                                                        <Checkbox
                                                            checked={allSelected}
                                                            onCheckedChange={() => handleSelectAll(connection.connection_id)}
                                                        />
                                                        <span className="text-sm font-medium text-gray-700">
                                                            Select All Tables
                                                        </span>
                                                    </label>
                                                    <span className="text-xs text-gray-500">
                                                        {filteredTables.length} table{filteredTables.length !== 1 ? 's' : ''}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Table List */}
                                        {filteredTables.length === 0 ? (
                                            <div className="text-center py-6 text-gray-500">
                                                <FiTable className="w-10 h-10 mx-auto mb-2 opacity-50" />
                                                <p className="text-sm">
                                                    {tables.length === 0 ? 'No tables found' : 'No tables match your search'}
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="space-y-2 max-h-[500px] overflow-y-auto overflow-x-hidden pr-2">
                                                {filteredTables.map((table, tableIndex) => {
                                                    const isSelected = (selectedTables[connection.connection_id] || []).includes(table);
                                                    const mappingKey = `${connection.connection_id}_${table}`;
                                                    const targetMapping = tableTargetMapping[mappingKey];
                                                    
                                                    return (
                                                        <motion.div
                                                            key={table}
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            transition={{ delay: tableIndex * 0.02 }}
                                                        >
                                                            <div
                                                                className={cn(
                                                                    "p-3 rounded-md border transition-colors duration-200 overflow-hidden",
                                                                    isSelected
                                                                        ? "bg-blue-50 border-blue-200"
                                                                        : "bg-white border-gray-200 hover:border-gray-300"
                                                                )}
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    {/* Checkbox and Table Name */}
                                                                    <label className="flex items-center space-x-2 cursor-pointer flex-1 min-w-0">
                                                                        <Checkbox
                                                                            checked={isSelected}
                                                                            onCheckedChange={() => handleTableToggle(connection.connection_id, table)}
                                                                        />
                                                                        <span className={cn(
                                                                            "text-sm truncate",
                                                                            isSelected ? "text-blue-700 font-medium" : "text-gray-700"
                                                                        )}>
                                                                            {table}
                                                                        </span>
                                                                        {isSelected && (
                                                                            <FiCheck className="w-4 h-4 text-blue-600 flex-shrink-0" />
                                                                        )}
                                                                    </label>
                                                                    
                                                                    {/* Target Database Selection - Inline */}
                                                                    {isSelected && selectedTargetConnections.length > 0 && (
                                                                        <div className="flex items-center gap-2 flex-shrink-0">
                                                                            <span className="text-xs font-semibold text-red-600">Target DB *</span>
                                                                            <Select
                                                                                value={targetMapping?.targetConnectionId || ''}
                                                                                onValueChange={(targetId) => {
                                                                                    const targetConn = selectedTargetConnections.find(c => c.connection_id === targetId);
                                                                                    if (targetConn) {
                                                                                        dispatch(setTableTargetMapping({
                                                                                            sourceConnectionId: connection.connection_id,
                                                                                            tableName: table,
                                                                                            targetConnectionId: targetId,
                                                                                            targetDatabase: targetConn.resource_config?.config?.database,
                                                                                            targetSchema: targetConn.resource_config?.config?.schema
                                                                                        }));
                                                                                    }
                                                                                }}
                                                                            >
                                                                                <SelectTrigger className={cn(
                                                                                    "h-9 w-[240px] text-xs flex-shrink-0",
                                                                                    !targetMapping?.targetConnectionId 
                                                                                        ? "border-red-400 bg-red-50 ring-2 ring-red-200" 
                                                                                        : "border-green-400 bg-green-50"
                                                                                )}>
                                                                                    <SelectValue placeholder="⚠️ Select target DB (Required)" />
                                                                                </SelectTrigger>
                                                                                <SelectContent className="z-50">
                                                                                    {selectedTargetConnections.map(targetConn => (
                                                                                        <SelectItem key={targetConn.connection_id} value={targetConn.connection_id} className="text-xs">
                                                                                            {targetConn.connection_name}
                                                                                            {targetConn.resource_config?.config?.database && ` (${targetConn.resource_config.config.database})`}
                                                                                        </SelectItem>
                                                                                    ))}
                                                                                </SelectContent>
                                                                            </Select>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </motion.div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </>
                                )}
                            </AccordionContent>
                        </AccordionItem>
                    );
                })}
            </Accordion>

            {/* Summary */}
            {getTotalSelectedTables() > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                    <h3 className="font-semibold text-sm text-gray-700 mb-2">Selection Summary</h3>
                    <div className="text-sm text-gray-600 space-y-1">
                        {selectedSourceConnections.map(conn => {
                            const count = (selectedTables[conn.connection_id] || []).length;
                            if (count > 0) {
                                return (
                                    <p key={conn.connection_id}>• {conn.connection_name}: {count} table{count !== 1 ? 's' : ''} selected</p>
                                );
                            }
                            return null;
                        })}
                        <p className="font-medium pt-1 border-t border-gray-300 mt-2">
                            Total: {getTotalSelectedTables()} table{getTotalSelectedTables() !== 1 ? 's' : ''} selected
                        </p>
                    </div>
                </motion.div>
            )}
        </div>
    );
}

export default TableSelection;
