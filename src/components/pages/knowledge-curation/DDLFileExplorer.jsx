"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { HiTableCells, HiCheckCircle, HiXCircle } from 'react-icons/hi2';

const DDLFileExplorer = ({
    ddlFiles = [],
    selectedFiles = [],
    onFileToggle,
    isLoading = false,
    error = null
}) => {
    if (isLoading) {
        return (
            <Card className="h-96">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <HiTableCells className="w-5 h-5" />
                        Available DDL Files
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-center h-64">
                    <div className="flex flex-col items-center gap-3">
                        <LoadingSpinner size="lg" />
                        <p className="text-sm text-muted-foreground">Loading DDL files...</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (error) {
        return (
            <Card className="h-96">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-red-600">
                        <HiXCircle className="w-5 h-5" />
                        Error Loading DDL Files
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-center h-64">
                    <div className="text-center">
                        <p className="text-sm text-red-600 mb-3">{error}</p>
                        <p className="text-xs text-muted-foreground">
                            Please generate DDL files first in the Procedures section.
                        </p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (!ddlFiles || ddlFiles.length === 0) {
        return (
            <Card className="h-96">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <HiTableCells className="w-5 h-5" />
                        Available DDL Files
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex items-center justify-center h-64">
                    <div className="text-center">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                            <HiTableCells className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">No DDL files available</p>
                        <p className="text-xs text-muted-foreground">
                            Generate DDL files first in the Procedures section to use them for document generation.
                        </p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="h-96">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <HiTableCells className="w-5 h-5" />
                    Available DDL Files
                    <Badge variant="outline" className="ml-auto">
                        {ddlFiles.length} files
                    </Badge>
                </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <ScrollArea className="h-80">
                    <div className="p-4 space-y-2">
                        {ddlFiles.map((ddlFile) => {
                            const isSelected = selectedFiles.includes(ddlFile.table_name);
                            
                            return (
                                <div
                                    key={ddlFile.table_name}
                                    className={`flex items-center p-3 rounded-lg border transition-all cursor-pointer hover:bg-accent ${
                                        isSelected 
                                            ? 'bg-primary/5 border-primary/20' 
                                            : 'bg-background border-border hover:border-primary/30'
                                    }`}
                                    onClick={() => onFileToggle(ddlFile.table_name)}
                                >
                                    <Checkbox
                                        checked={isSelected}
                                        onChange={() => onFileToggle(ddlFile.table_name)}
                                        className="mr-3"
                                    />
                                    
                                    <div className="flex items-center flex-1 min-w-0">
                                        <HiTableCells className="w-4 h-4 text-blue-900 mr-2 flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate">
                                                {ddlFile.table_name}
                                            </p>
                                            {ddlFile.file_path && (
                                                <p className="text-xs text-muted-foreground truncate">
                                                    {ddlFile.file_path}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {isSelected && (
                                        <HiCheckCircle className="w-4 h-4 text-green-600 ml-2 flex-shrink-0" />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </ScrollArea>
                
                {selectedFiles.length > 0 && (
                    <div className="border-t p-3 bg-muted/50">
                        <p className="text-xs text-muted-foreground">
                            {selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''} selected
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default DDLFileExplorer;
