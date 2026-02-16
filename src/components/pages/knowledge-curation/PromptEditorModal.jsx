"use client";

import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const PromptEditorModal = ({
    open,
    onOpenChange,
    docType,
    promptContent = '',
    isLoading = false,
    onSave,
    isSaving = false
}) => {
    const [isEditMode, setIsEditMode] = useState(false);
    const [editedContent, setEditedContent] = useState('');

    useEffect(() => {
        if (open) {
            setEditedContent(promptContent);
            setIsEditMode(false);
        }
    }, [open, promptContent]);

    const handleSave = () => {
        onSave(editedContent);
        setIsEditMode(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl h-[85vh] flex flex-col p-0">
                <DialogHeader className="px-6 pt-6 pb-4">
                    <DialogTitle>
                        {isEditMode ? 'Edit Prompt' : 'View Prompt'}
                    </DialogTitle>
                </DialogHeader>

                <div className="flex-1 px-6 overflow-hidden">
                    {isLoading ? (
                        <div className="h-full flex items-center justify-center">
                            <div className="flex flex-col items-center gap-3">
                                <LoadingSpinner size="lg" />
                                <span className="text-sm text-gray-500">Loading prompt...</span>
                            </div>
                        </div>
                    ) : isEditMode ? (
                        <Textarea
                            value={editedContent}
                            onChange={(e) => setEditedContent(e.target.value)}
                            className="h-full font-mono text-sm resize-none"
                            placeholder="Enter your prompt template here..."
                        />
                    ) : (
                        <div
                            className="h-full overflow-y-auto border rounded-md p-4 bg-gray-50"
                            style={{
                                scrollbarWidth: 'thin',
                                scrollbarColor: '#6b7280 #e5e7eb'
                            }}
                        >
                            <style dangerouslySetInnerHTML={{
                                __html: `
                                    .overflow-y-auto::-webkit-scrollbar {
                                        width: 16px;
                                    }
                                    .overflow-y-auto::-webkit-scrollbar-track {
                                        background: #e5e7eb;
                                        border-radius: 10px;
                                    }
                                    .overflow-y-auto::-webkit-scrollbar-thumb {
                                        background: #6b7280;
                                        border-radius: 10px;
                                        border: 3px solid #e5e7eb;
                                    }
                                    .overflow-y-auto::-webkit-scrollbar-thumb:hover {
                                        background: #4b5563;
                                    }
                                `
                            }} />
                            <pre className="whitespace-pre-wrap text-sm font-mono">
                                {promptContent || 'No prompt content available'}
                            </pre>
                        </div>
                    )}
                </div>

                <DialogFooter className="px-6 py-4 border-t">
                    {!isEditMode ? (
                        <>
                            <Button variant="outline" onClick={() => onOpenChange(false)}>
                                Close
                            </Button>
                            <Button onClick={() => setIsEditMode(true)} disabled={isLoading || !promptContent}>
                                Edit Prompt
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button variant="outline" onClick={() => setIsEditMode(false)}>
                                Cancel
                            </Button>
                            <Button onClick={handleSave} disabled={isSaving}>
                                {isSaving ? 'Saving...' : 'Save'}
                            </Button>
                        </>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default PromptEditorModal;
