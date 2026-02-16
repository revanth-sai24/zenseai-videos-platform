"use client";

import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { HiOutlineX } from 'react-icons/hi2';

const FilePreviewDialog = ({
    children,
    fileName,
    fileContent,
    fileType = 'text',
    open,
    onOpenChange
}) => {
    const getLanguageFromFileName = (name) => {
        if (!name || typeof name !== 'string') {
            return 'text';
        }
        const extension = name.split('.').pop()?.toLowerCase();
        const languageMap = {
            'js': 'javascript',
            'jsx': 'javascript',
            'ts': 'typescript',
            'tsx': 'typescript',
            'py': 'python',
            'java': 'java',
            'cpp': 'cpp',
            'c': 'c',
            'cs': 'csharp',
            'php': 'php',
            'rb': 'ruby',
            'go': 'go',
            'rs': 'rust',
            'kt': 'kotlin',
            'swift': 'swift',
            'sh': 'bash',
            'sql': 'sql',
            'json': 'json',
            'xml': 'xml',
            'html': 'html',
            'css': 'css',
            'scss': 'scss',
            'yaml': 'yaml',
            'yml': 'yaml',
            'md': 'markdown'
        };
        return languageMap[extension] || 'text';
    };

    const formatFileContent = (content) => {
        if (!content) return 'File content could not be loaded.';

        // If content is too long, truncate it
        if (content.length > 10000) {
            return content.substring(0, 10000) + '\n\n... (content truncated)';
        }

        return content;
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="max-w-5xl max-h-[85vh] flex flex-col bg-white border border-gray-200 shadow-2xl">
                <DialogHeader className="flex-shrink-0 border-b border-gray-100 pb-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-blue-50 rounded-lg">
                                <svg className="w-5 h-5 text-blue-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <DialogTitle className="text-xl font-semibold text-gray-800">
                                    File Preview
                                </DialogTitle>
                                <DialogDescription className="text-sm text-gray-500 font-mono mt-1">
                                    {fileName}
                                </DialogDescription>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="px-3 py-1 text-xs font-medium border-blue-200 text-blue-950 bg-blue-50">
                                {getLanguageFromFileName(fileName)}
                            </Badge>
                            <div className="text-xs text-gray-400">
                                {fileContent ? `${fileContent.length} chars` : 'Loading...'}
                            </div>
                        </div>
                    </div>
                </DialogHeader>

                <div className="flex-1 min-h-0 py-4">
                    <div className="relative h-full">
                        <ScrollArea className="h-full border border-gray-200 rounded-lg bg-gray-50">
                            <div className="bg-white border-b border-gray-200 px-4 py-2 text-xs text-gray-500 font-medium">
                                <div className="flex items-center justify-between">
                                    <span>File Content</span>
                                    <span className="text-gray-400">
                                        Syntax highlighting for {getLanguageFromFileName(fileName)}
                                    </span>
                                </div>
                            </div>
                            <pre className="p-4 text-sm font-mono leading-relaxed whitespace-pre-wrap break-words bg-white">
                                <code className={`language-${getLanguageFromFileName(fileName)} text-gray-800`}>
                                    {formatFileContent(fileContent)}
                                </code>
                            </pre>
                        </ScrollArea>
                    </div>
                </div>

                <div className="flex-shrink-0 flex items-center justify-between text-xs text-gray-400 pt-3 border-t border-gray-100">
                    <div className="flex items-center space-x-4">
                        <span>Press ESC to close</span>
                        <span>•</span>
                        <span>Scroll to navigate content</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                        <span>Enhanced preview</span>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default FilePreviewDialog;