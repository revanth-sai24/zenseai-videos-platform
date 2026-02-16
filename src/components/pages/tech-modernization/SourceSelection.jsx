"use client";

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useTMGetSourceDetails } from './tmQueries';
import {
    selectSelectedSource,
    selectSelectedModel,
    setSelectedSource,
    setSelectedModel,
    selectTMLoading
} from '@/store/slices/tmSlice';

const SourceSelection = () => {
    const dispatch = useDispatch();
    const selectedSource = useSelector(selectSelectedSource);
    const selectedModel = useSelector(selectSelectedModel);
    const loading = useSelector(selectTMLoading);

    // Fetch source details from API using TanStack Query
    const {
        data: sourceDetails,
        isLoading: isLoadingSources,
        error: sourceError
    } = useTMGetSourceDetails({
        staleTime: 5 * 60 * 1000, // 5 minutes
        cacheTime: 10 * 60 * 1000, // 10 minutes
    });

    // Debug logging
    React.useEffect(() => {
        console.log('TM SourceSelection Debug:', {
            sourceDetails,
            isLoadingSources,
            sourceError: sourceError?.message,
            selectedSource
        });
    }, [sourceDetails, isLoadingSources, sourceError, selectedSource]);

    const handleSourceChange = (value) => {
        console.log('TM Source selected:', value);
        dispatch(setSelectedSource(value));
        // Store in localStorage for persistence
        localStorage.setItem('selectedSource', value);
    };

    const handleModelChange = (value) => {
        dispatch(setSelectedModel(value));
        // Store in localStorage for persistence
        localStorage.setItem('selectedModel', value);
    };

    // Only display top-level keys from API response as dropdown options
    let sources = [];
    if (sourceDetails) {
        // Check if the response is an error object (has 'error' or 'message' keys)
        if (sourceDetails.error || sourceDetails.message) {
            console.error('API returned error:', sourceDetails);
            // Don't populate sources from error response
            sources = [];
        } else if (Array.isArray(sourceDetails) && sourceDetails.length > 0 && typeof sourceDetails[0] === 'object') {
            sources = Object.keys(sourceDetails[0]);
        } else if (typeof sourceDetails === 'object' && !Array.isArray(sourceDetails)) {
            sources = Object.keys(sourceDetails);
        }
    }

    const models = [
        { value: 'Azure', label: 'Azure OpenAI' },
        { value: 'Gemini', label: 'Google Gemini' }
    ];

    if (loading || isLoadingSources) {
        return (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white bg-opacity-80">
                <LoadingSpinner size="xl" className="mb-4" />
                <span className="text-lg font-semibold text-gray-700">Fetching sources...</span>
            </div>
        );
    }

    // Show error state if source loading fails OR if API returns error response
    if (sourceError || (sourceDetails && (sourceDetails.error || sourceDetails.message))) {
        const errorMessage = sourceDetails?.error || sourceDetails?.message || sourceError?.message || 'Failed to load sources';
        return (
            <Card>
                <CardContent className="p-6">
                    <div className="flex flex-col items-center justify-center text-red-600 space-y-2">
                        <span className="text-sm font-semibold">
                            Failed to load sources
                        </span>
                        <span className="text-xs text-gray-600">
                            {errorMessage}
                        </span>
                        <button
                            onClick={() => window.location.reload()}
                            className="mt-2 px-4 py-2 bg-blue-900 text-white text-sm rounded hover:bg-blue-900"
                        >
                            Retry
                        </button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6">
                    {/* Source Selection */}
                    <div className="flex-1 space-y-2">
                        <Label htmlFor="source-select" className="text-sm font-medium">
                            Select Source
                        </Label>
                        <Select
                            value={selectedSource}
                            onValueChange={handleSourceChange}
                        >
                            <SelectTrigger id="source-select" className="w-full">
                                <SelectValue placeholder="Select the source" />
                            </SelectTrigger>
                            <SelectContent>
                                {sources.map((source, index) => {
                                    // source is a string (the key)
                                    return (
                                        <SelectItem
                                            key={source}
                                            value={source}
                                            className="text-black"
                                        >
                                            {source}
                                        </SelectItem>
                                    );
                                })}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Model Selection */}
                    <div className="flex-1 space-y-2">
                        <Label htmlFor="model-select" className="text-sm font-medium">
                            Select AI Model
                        </Label>
                        <Select
                            value={selectedModel}
                            onValueChange={handleModelChange}
                        >
                            <SelectTrigger id="model-select" className="w-full">
                                <SelectValue placeholder="Choose AI model" />
                            </SelectTrigger>
                            <SelectContent>
                                {models.map((model) => (
                                    <SelectItem key={model.value} value={model.value} className="text-black">
                                        {model.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default SourceSelection;