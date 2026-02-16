"use client";

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiDownload, FiDatabase, FiTable, FiEye } from 'react-icons/fi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import axios from 'axios';
import { API_URLs } from '@/lib/apis';

const GenerationResults = () => {
    const {
        generationResults,
        numberOfRows,
        selectedTables,
        selectedSourceConnections,
        selectedTargetConnections,
        tableTargetMapping
    } = useSelector((state) => state.syntheticDataStepper);

    const { toast } = useToast();
    const [expandedTables, setExpandedTables] = useState([]);

    // Use sample data from generation results if available
    const sampleData = generationResults?.sampleSyntheticData || {};

    console.log('GenerationResults - sampleData:', sampleData);
    console.log('GenerationResults - generationResults:', generationResults);

    if (!generationResults) {
        return (
            <div className="p-6 flex items-center justify-center h-96">
                <div className="text-center text-gray-500">
                    <FiDatabase className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">No generation results yet</p>
                    <p className="text-sm mt-2">Generate synthetic data in the previous step</p>
                </div>
            </div>
        );
    }

    const getTotalTables = () => {
        if (generationResults.generatedTablesDetail) {
            return generationResults.generatedTablesDetail.length;
        }
        return Object.values(selectedTables).reduce((sum, tables) => sum + tables.length, 0);
    };

    const getTotalRowsGenerated = () => {
        if (generationResults.generatedTablesDetail) {
            return generationResults.generatedTablesDetail.reduce((sum, table) => sum + (table.row_count || 0), 0);
        }
        if (generationResults.tablesGenerated) {
            return Object.values(generationResults.tablesGenerated).reduce((sum, count) => sum + count, 0);
        }
        return getTotalTables() * numberOfRows;
    };

    const getTotalRowsStored = () => {
        if (generationResults.storedTablesDetail) {
            return generationResults.storedTablesDetail.reduce((sum, table) => sum + (table.row_count || 0), 0);
        }
        if (generationResults.tablesStored) {
            return Object.values(generationResults.tablesStored).reduce((sum, count) => sum + count, 0);
        }
        return 0;
    };

    const handleAccordionChange = (value) => {
        setExpandedTables(value);
    };

    return (
        <div className="p-6 space-y-6">
            {/* Success Header */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-6"
            >
                <div className="flex items-center">
                    <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mr-4">
                        <FiCheckCircle className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-green-900">Synthetic Data Generated Successfully!</h2>
                        <p className="text-green-700 mt-1">Your synthetic data has been generated and is ready for use</p>
                    </div>
                </div>
            </motion.div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-gray-600">Tables Processed</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between">
                                <span className="text-3xl font-bold text-gray-900">{getTotalTables()}</span>
                                <FiTable className="w-8 h-8 text-blue-500" />
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-gray-600">Total Rows Generated</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between">
                                <span className="text-3xl font-bold text-gray-900">{getTotalRowsGenerated().toLocaleString()}</span>
                                <FiDownload className="w-8 h-8 text-blue-500" />
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-gray-600">Rows Stored in DB</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between">
                                <span className="text-3xl font-bold text-gray-900">{getTotalRowsStored().toLocaleString()}</span>
                                <FiDatabase className="w-8 h-8 text-green-500" />
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            {/* Detailed Results Table */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Generation Details by Table</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="border rounded-lg overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Table Name</TableHead>
                                    <TableHead>Source Database</TableHead>
                                    <TableHead className="text-center">Input Rows</TableHead>
                                    <TableHead className="text-center">Rows Generated</TableHead>
                                    <TableHead>Target Database</TableHead>
                                    <TableHead className="text-center">Rows Stored</TableHead>
                                    <TableHead className="text-center">Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {generationResults.generatedTablesDetail && generationResults.generatedTablesDetail.length > 0 ? (
                                    // Use actual data from backend
                                    generationResults.generatedTablesDetail.map((tableDetail) => {
                                        const inputDetail = generationResults.inputTablesDetail?.find(t => t.table_name === tableDetail.table_name);
                                        const storedDetail = generationResults.storedTablesDetail?.find(t => t.table_name === tableDetail.table_name);
                                        
                                        // Find source connection from selectedTables
                                        let sourceConn = null;
                                        Object.entries(selectedTables).forEach(([connId, tables]) => {
                                            if (tables.includes(tableDetail.table_name)) {
                                                sourceConn = selectedSourceConnections.find(c => String(c.id) === String(connId));
                                            }
                                        });

                                        return (
                                            <TableRow key={tableDetail.table_name}>
                                                <TableCell className="font-medium">{tableDetail.table_name}</TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
                                                        {sourceConn?.name || 'Unknown'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-center font-semibold text-blue-600">
                                                    {inputDetail?.row_count?.toLocaleString() || '-'}
                                                </TableCell>
                                                <TableCell className="text-center font-semibold text-blue-600">
                                                    {tableDetail.row_count?.toLocaleString() || '-'}
                                                </TableCell>
                                                <TableCell>
                                                    {storedDetail?.target_database ? (
                                                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                                                            {storedDetail.target_database}
                                                        </Badge>
                                                    ) : tableDetail.target_database ? (
                                                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                                                            {tableDetail.target_database}
                                                        </Badge>
                                                    ) : (
                                                        <span className="text-sm text-gray-500">Not stored</span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-center font-semibold text-green-600">
                                                    {storedDetail?.row_count?.toLocaleString() || tableDetail.row_count?.toLocaleString() || '-'}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Badge variant="default" className="bg-green-100 text-green-700">
                                                        <FiCheckCircle className="w-3 h-3 mr-1" />
                                                        Success
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                ) : (
                                    // Fallback to old format
                                    Object.entries(selectedTables).map(([connId, tables]) => {
                                        const sourceConn = selectedSourceConnections.find(c => String(c.id) === String(connId));
                                        
                                        return tables.map((tableName) => {
                                            const mappingKey = `${connId}_${tableName}`;
                                            const targetMapping = tableTargetMapping[mappingKey];
                                            const targetConn = selectedTargetConnections.find(c => c.id === targetMapping?.targetConnectionId);
                                            const rowsGenerated = generationResults.tablesGenerated?.[tableName] || numberOfRows;
                                            const rowsStored = generationResults.tablesStored?.[tableName] || (targetConn ? numberOfRows : 0);

                                            return (
                                                <TableRow key={mappingKey}>
                                                    <TableCell className="font-medium">{tableName}</TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
                                                            {sourceConn?.name || 'Unknown'}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-center font-semibold text-blue-600">
                                                        -
                                                    </TableCell>
                                                    <TableCell className="text-center font-semibold text-blue-600">
                                                        {rowsGenerated.toLocaleString()}
                                                    </TableCell>
                                                    <TableCell>
                                                        {targetConn ? (
                                                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                                                                {targetConn.name}
                                                            </Badge>
                                                        ) : (
                                                            <span className="text-sm text-gray-500">Download only</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-center font-semibold text-green-600">
                                                        {rowsStored > 0 ? rowsStored.toLocaleString() : '-'}
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        <Badge variant="default" className="bg-green-100 text-green-700">
                                                            <FiCheckCircle className="w-3 h-3 mr-1" />
                                                            Success
                                                        </Badge>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        });
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* Sample Data Preview */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                        <FiEye className="w-5 h-5 mr-2" />
                        Sample Synthetic Data (5 rows per table)
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Accordion 
                        type="multiple" 
                        value={expandedTables}
                        onValueChange={handleAccordionChange}
                        className="space-y-2"
                    >
                        {Object.entries(selectedTables).map(([connId, tables]) => {
                            const sourceConn = selectedSourceConnections.find(c => String(c.id) === String(connId));
                            
                            return tables.map((tableName) => {
                                const mappingKey = `${connId}_${tableName}`;
                                const targetMapping = tableTargetMapping[mappingKey];
                                const targetConn = selectedTargetConnections.find(c => c.id === targetMapping?.targetConnectionId);
                                const tableKey = mappingKey;
                                const samples = sampleData[tableName];

                                if (!targetConn) return null; // Skip tables without target database

                                return (
                                    <AccordionItem key={tableKey} value={tableKey} className="border rounded-lg">
                                        <AccordionTrigger className="px-4 py-3 hover:no-underline">
                                            <div className="flex items-center justify-between w-full pr-4">
                                                <div className="flex items-center gap-3">
                                                    <FiTable className="w-5 h-5 text-blue-600" />
                                                    <span className="font-semibold text-gray-900">{tableName}</span>
                                                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300 text-xs">
                                                        {targetConn.name}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent className="px-4 pb-4">
                                            {samples && samples.length > 0 ? (
                                                <ScrollArea className="w-full">
                                                    <div className="border rounded-lg overflow-hidden">
                                                        <Table>
                                                            <TableHeader>
                                                                <TableRow className="bg-gray-50">
                                                                    {Object.keys(samples[0]).map((column) => (
                                                                        <TableHead key={column} className="font-semibold text-gray-700">
                                                                            {column}
                                                                        </TableHead>
                                                                    ))}
                                                                </TableRow>
                                                            </TableHeader>
                                                            <TableBody>
                                                                {samples.map((row, rowIndex) => (
                                                                    <TableRow key={rowIndex}>
                                                                        {Object.values(row).map((value, colIndex) => (
                                                                            <TableCell key={colIndex} className="text-sm">
                                                                                {value !== null && value !== undefined ? String(value) : '-'}
                                                                            </TableCell>
                                                                        ))}
                                                                    </TableRow>
                                                                ))}
                                                            </TableBody>
                                                        </Table>
                                                    </div>
                                                </ScrollArea>
                                            ) : (
                                                <div className="text-center py-6 text-gray-500">
                                                    <p className="text-sm">No sample data available</p>
                                                </div>
                                            )}
                                        </AccordionContent>
                                    </AccordionItem>
                                );
                            });
                        })}
                    </Accordion>
                </CardContent>
            </Card>
        </div>
    );
};

export default GenerationResults;
