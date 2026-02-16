"use client";

import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import {
    HiOutlineDocument,
    HiOutlineLanguage,
    HiOutlineCog6Tooth,
    HiOutlineEye,
    HiArrowUpTray as HiOutlineUpload
} from 'react-icons/hi2';
import {
    selectSelectedFiles,
    selectSelectedRepo,
    selectSelectedOwner,
    selectSelectedSource,
    selectSelectedModel,
    selectSelectedDocType,
    selectTargetLanguage,
    selectModifiedPrompt,
    selectModifiedPromptContent,
    selectSavedPrompts,
    setSelectedDocType,
    setTargetLanguage,
    setModifiedPrompt,
    setModifiedPromptContent,
    setSavedPrompt
} from '@/store/slices/tmSlice';
import { useTMUploadFiles, useTMCodeMigrationStreamSets, useTMCodeMigrationDataStage } from './tmQueries';
import { API_URLs } from '@/lib/apis';
import PromptEditorModal from '@/components/pages/tech-modernization/PromptEditorModal';
import toast from 'react-hot-toast';

const DocumentGeneration = () => {
    const dispatch = useDispatch();
    const [promptModalOpen, setPromptModalOpen] = useState(false);

    const selectedFiles = useSelector(selectSelectedFiles);
    const savedPrompts = useSelector(selectSavedPrompts);
    const selectedRepo = useSelector(selectSelectedRepo);
    const selectedOwner = useSelector(selectSelectedOwner);
    const selectedSource = useSelector(selectSelectedSource);
    const selectedModel = useSelector(selectSelectedModel);
    const selectedDocType = useSelector(selectSelectedDocType);
    const targetLanguage = useSelector(selectTargetLanguage);
    const modifiedPrompt = useSelector(selectModifiedPrompt);
    const modifiedPromptContent = useSelector(selectModifiedPromptContent);

    const [customPrompt, setCustomPrompt] = useState(false);

    // Default prompts for each document type
    const defaultPrompts = {
        'brd_short': 'You are an experienced **Product Manager** responsible for drafting a clear, structured, and professional **Business Requirements Document (BRD)** for a new product or feature.\n\nUse the project description and the reference code provided to create a complete BRD that serves both business and technical stakeholders.\n\nFocus on clarity, relevance, and structure. Extract or infer relevant functionality from the code and integrate it where necessary, especially in the functional requirements.',
        'performance_test_case': 'You are a QA Engineer. Generate a comprehensive set of Performance Test Cases for the code below. Do not include any introductory or concluding text outside the test cases. Make sure the document heading is "# Performance Test Cases".',
        'convert': 'You are an expert code migration specialist. Convert the provided code to the target language while maintaining functionality, best practices, and code quality.',
        'migrate': 'You are an expert in technology modernization. Migrate the provided code to modern frameworks and best practices while ensuring backward compatibility where needed.'
    };

    // Get prompt content (saved > default > empty)
    const promptContent = savedPrompts[selectedDocType] || defaultPrompts[selectedDocType] || '';
    const promptLoading = false;

    // Upload files mutation
    const uploadFilesMutation = useTMUploadFiles({
        onSuccess: (data) => {
            console.log('Files uploaded successfully:', data);
            // You can add success handling here (e.g., show success toast, redirect, etc.)
        },
        onError: (error) => {
            console.error('Upload failed:', error);
            // The mutation will not retry automatically due to retry: 0 setting
            // You can add error handling here (e.g., show error toast)
        }
    });

    // Code migration mutations
    const streamSetsMutation = useTMCodeMigrationStreamSets({
        onSuccess: (data) => {
            console.log('StreamSets migration successful:', data);
        },
        onError: (error) => {
            console.error('StreamSets migration failed:', error);
        }
    });

    const dataStageMutation = useTMCodeMigrationDataStage({
        onSuccess: (data) => {
            console.log('DataStage migration successful:', data);
        },
        onError: (error) => {
            console.error('DataStage migration failed:', error);
        }
    });

    const documentTypes = [
        { value: 'brd_short', label: 'Business Requirement Document' },
        { value: 'performance_test_case', label: 'Performance Test Cases' }
        // Migration types (AbInitio to StreamSets, Informatica to DataStage) are auto-detected based on file path
    ];

    const languages = [
        { value: 'english', label: 'English' },
        { value: 'spanish', label: 'Spanish' },
        { value: 'french', label: 'French' },
        { value: 'german', label: 'German' },
        { value: 'japanese', label: 'Japanese' },
        { value: 'chinese', label: 'Chinese' }
    ];

    const handleDocTypeChange = (value) => {
        dispatch(setSelectedDocType(value));
        setCustomPrompt(false);
    };

    const handleLanguageChange = (value) => {
        dispatch(setTargetLanguage(value));
    };

    const handleCustomPromptToggle = () => {
        setCustomPrompt(!customPrompt);
        if (!customPrompt) {
            dispatch(setModifiedPrompt('custom'));
            dispatch(setModifiedPromptContent(''));
        } else {
            dispatch(setModifiedPrompt(''));
            dispatch(setModifiedPromptContent(''));
        }
    };

    const handlePromptContentChange = (value) => {
        dispatch(setModifiedPromptContent(value));
    };

    const handleGenerate = () => {
        // Check which mutation is pending
        const isAnyPending = uploadFilesMutation.isPending ||
            streamSetsMutation.isPending ||
            dataStageMutation.isPending;

        // Prevent multiple calls if already pending
        if (isAnyPending) {
            return;
        }

        if (!selectedFiles.length || !selectedDocType || !selectedRepo || !selectedOwner) {
            return;
        }

        // Get the first selected file path
        const filePath = selectedFiles.length > 0 ? selectedFiles[0] : '';

        // Auto-detect migration type based on file path
        const isAbInitioFile = filePath.toLowerCase().includes('abinitio') ||
            filePath.toLowerCase().includes('abinitio_to_streamsets') ||
            filePath.toLowerCase().includes('ab_initio');

        const isInformaticaFile = filePath.toLowerCase().includes('informatica');

        console.log('=== MIGRATION AUTO-DETECTION ===');
        console.log('File path:', filePath);
        console.log('Is AbInitio file:', isAbInitioFile);
        console.log('Is Informatica file:', isInformaticaFile);
        console.log('Selected doc_type:', selectedDocType);

        // Use migration-specific endpoints for AbInitio and Informatica files
        if (isAbInitioFile) {
            console.log('🚀 Using StreamSets migration endpoint');
            const formData = new FormData();
            formData.append('model_choice', selectedModel);
            formData.append('target_language', targetLanguage || 'python sdk');
            formData.append('repo', selectedRepo);
            formData.append('owner', selectedOwner);
            formData.append('source_name', selectedSource);
            formData.append('file_path', filePath);

            if (customPrompt && modifiedPromptContent) {
                formData.append('custom_prompt', modifiedPromptContent);
            }

            selectedFiles.forEach((file, index) => {
                formData.append('files', file);
            });

            streamSetsMutation.mutate(formData);
            return;
        }

        if (isInformaticaFile) {
            console.log('🚀 Using DataStage migration endpoint');
            const formData = new FormData();
            formData.append('model_choice', selectedModel);
            formData.append('target_language', targetLanguage || 'python sdk');
            formData.append('repo', selectedRepo);
            formData.append('owner', selectedOwner);
            formData.append('source_name', selectedSource);
            formData.append('file_path', filePath);

            if (customPrompt && modifiedPromptContent) {
                formData.append('custom_prompt', modifiedPromptContent);
            }

            selectedFiles.forEach((file, index) => {
                formData.append('files', file);
            });

            dataStageMutation.mutate(formData);
            return;
        }

        // For non-migration files, use the regular upload endpoint
        console.log('📄 Using regular document generation endpoint');
        const formData = new FormData();
        formData.append('model_choice', selectedModel);
        formData.append('doc_type', selectedDocType);
        formData.append('target_language', targetLanguage || 'english');
        formData.append('repo', selectedRepo);
        formData.append('owner', selectedOwner);
        formData.append('source_name', selectedSource);
        formData.append('file_path', filePath);

        if (customPrompt && modifiedPromptContent) {
            formData.append('modified_prompt', modifiedPrompt);
            formData.append('modified_prompt_content', modifiedPromptContent);
        }

        selectedFiles.forEach((file, index) => {
            formData.append('files', file);
        });

        uploadFilesMutation.mutate(formData);
    };

    const canGenerate = selectedFiles.length > 0 &&
        selectedDocType &&
        selectedRepo &&
        selectedOwner &&
        (!customPrompt || (customPrompt && modifiedPromptContent.trim()));

    const handleSavePrompt = (editedContent) => {
        // Save to Redux state
        dispatch(setSavedPrompt({
            docType: selectedDocType,
            content: editedContent
        }));
        toast.success('Prompt saved successfully!');
    };

    const handleShowPrompt = () => {
        if (!selectedDocType) {
            toast.error('Please select a document type first');
            return;
        }
        setPromptModalOpen(true);
    };

    return (
        <>
            <PromptEditorModal
                open={promptModalOpen}
                onOpenChange={setPromptModalOpen}
                docType={selectedDocType}
                promptContent={promptContent}
                isLoading={promptLoading}
                onSave={handleSavePrompt}
                isSaving={false}
            />
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                        <HiOutlineDocument className="h-5 w-5" />
                        <span>Document Generation</span>
                    </CardTitle>
                </CardHeader>

                <CardContent className="space-y-6">
                    {/* Selected Files Summary */}
                    <div>
                        <Label className="text-sm font-medium mb-2 block">Selected Files</Label>
                        <div className="flex flex-wrap gap-2">
                            {selectedFiles.map((file, index) => (
                                <Badge key={index} variant="secondary">
                                    {file}
                                </Badge>
                            ))}
                        </div>
                    </div>

                    <Separator />

                    {/* Document Type Selection */}
                    <div className="space-y-2">
                        <Label htmlFor="doc-type" className="text-sm font-medium">
                            Document Type
                        </Label>
                        <div className="flex gap-2">
                            <Select value={selectedDocType} onValueChange={handleDocTypeChange}>
                                <SelectTrigger id="doc-type" className="flex-1">
                                    <SelectValue placeholder="Select document type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {documentTypes.map((type) => (
                                        <SelectItem key={type.value} value={type.value}>
                                            {type.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button
                                variant="outline"
                                onClick={handleShowPrompt}
                                disabled={!selectedDocType}
                                className="min-w-32"
                            >
                                <HiOutlineEye className="h-4 w-4 mr-2" />
                                Show Prompt
                            </Button>
                        </div>
                    </div>

                    {/* Target Language */}
                    <div className="space-y-2">
                        <Label htmlFor="language" className="text-sm font-medium flex items-center space-x-1">
                            <HiOutlineLanguage className="h-4 w-4" />
                            <span>Target Language (Optional)</span>
                        </Label>
                        <Select value={targetLanguage} onValueChange={handleLanguageChange}>
                            <SelectTrigger id="language">
                                <SelectValue placeholder="Select target language" />
                            </SelectTrigger>
                            <SelectContent>
                                {languages.map((lang) => (
                                    <SelectItem key={lang.value} value={lang.value}>
                                        {lang.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Prompt Configuration with Accordion */}
                    <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="prompt-config">
                            <AccordionTrigger className="flex items-center space-x-2 hover:no-underline">
                                <div className="flex items-center space-x-2">
                                    <HiOutlineCog6Tooth className="h-4 w-4" />
                                    <span className="font-medium">Prompt Configuration</span>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="space-y-4 pt-4">
                                <div className="flex items-center justify-between">
                                    <Label className="text-sm font-medium">Prompt Type</Label>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleCustomPromptToggle}
                                    >
                                        {customPrompt ? 'Use Default' : 'Customize'}
                                    </Button>
                                </div>

                                {!customPrompt && selectedDocType && (
                                    <div className="space-y-2">
                                        <Label className="text-sm text-muted-foreground">Default Prompt Preview</Label>
                                        {promptLoading ? (
                                            <div className="flex items-center space-x-2">
                                                <LoadingSpinner size="sm" />
                                                <span className="text-sm">Loading prompt...</span>
                                            </div>
                                        ) : promptError ? (
                                            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
                                                Error loading prompt: {promptError.message || 'Failed to load prompt'}
                                            </div>
                                        ) : (
                                            <div className="p-3 bg-muted rounded-md text-sm max-h-40 overflow-y-auto">
                                                <pre className="whitespace-pre-wrap text-xs">
                                                    {promptData?.prompt || 'Default prompt will be used'}
                                                </pre>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {customPrompt && (
                                    <div className="space-y-2">
                                        <Label htmlFor="custom-prompt" className="text-sm text-muted-foreground">
                                            Custom Prompt Template
                                        </Label>
                                        <Textarea
                                            id="custom-prompt"
                                            placeholder="Enter your custom prompt template here. Use {input} and {code} as placeholders."
                                            value={modifiedPromptContent}
                                            onChange={(e) => handlePromptContentChange(e.target.value)}
                                            rows={6}
                                            className="font-mono text-sm"
                                        />
                                        <p className="text-xs text-muted-foreground">
                                            Use <code className="px-1 py-0.5 bg-muted rounded">{'{input}'}</code> for user input and{' '}
                                            <code className="px-1 py-0.5 bg-muted rounded">{'{code}'}</code> for file content.
                                        </p>
                                    </div>
                                )}
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>

                    <Separator />

                    {/* Generate Button */}
                    <div className="flex justify-end">
                        <Button
                            onClick={handleGenerate}
                            disabled={!canGenerate || uploadFilesMutation.isPending}
                            className="min-w-32"
                        >
                            {uploadFilesMutation.isPending ? (
                                <>
                                    <LoadingSpinner size="sm" className="mr-2" />
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    <HiOutlineUpload className="h-4 w-4 mr-2" />
                                    Submit
                                </>
                            )}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </>
    );
};

export default DocumentGeneration;