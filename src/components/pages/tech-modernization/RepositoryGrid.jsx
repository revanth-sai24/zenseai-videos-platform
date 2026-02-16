"use client";

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Badge } from '@/components/ui/badge';
import {
    HiOutlineFolder,
    HiOutlineGlobeAlt as GitHub,
    HiOutlineCloud as Cloud
} from 'react-icons/hi2';
import {
    selectSelectedSource,
    selectSelectedRepo,
    selectSelectedOwner,
    setSelectedRepo,
    selectTMLoading
} from '@/store/slices/tmSlice';
import { useTMGetSourceDetails } from './tmQueries';

const RepositoryGrid = () => {
    const dispatch = useDispatch();
    const selectedSource = useSelector(selectSelectedSource);
    const selectedRepo = useSelector(selectSelectedRepo);
    const selectedOwner = useSelector(selectSelectedOwner);
    const loading = useSelector(selectTMLoading);

    // Fetch source details using TanStack Query
    const {
        data: sourceDetails,
        isLoading: isLoadingRepos,
        error: repoError
    } = useTMGetSourceDetails({
        enabled: !!selectedSource,
        staleTime: 5 * 60 * 1000,
        cacheTime: 10 * 60 * 1000,
    });

    // Debug logging
    React.useEffect(() => {
        console.log('TM RepositoryGrid Debug:', {
            selectedSource,
            sourceDetails,
            isLoadingRepos,
            repoError: repoError?.message
        });
    }, [selectedSource, sourceDetails, isLoadingRepos, repoError]);

    const handleRepoClick = (owner, repo) => {
        dispatch(setSelectedRepo({ owner, repo }));
    };

    const getIconForSource = (source) => {
        switch (source) {
            case 'GitHub - Public':
            case 'GitHub - Private':
                return <GitHub className="h-12 w-12 text-muted-foreground" />;
            case 'S3':
                return <Cloud className="h-12 w-12 text-muted-foreground" />;
            default:
                return <HiOutlineFolder className="h-12 w-12 text-muted-foreground" />;
        }
    };

    if (!selectedSource) {
        return null;
    }

    if (loading || isLoadingRepos) {
        return (
            <Card>
                <CardContent className="p-6">
                    <div className="flex items-center justify-center">
                        <LoadingSpinner size="sm" />
                        <span className="ml-2 text-sm text-muted-foreground">Loading repositories...</span>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // Handle error state
    if (repoError) {
        return (
            <Card>
                <CardContent className="p-6">
                    <div className="text-center text-red-600">
                        <HiOutlineFolder className="h-12 w-12 mx-auto mb-4" />
                        <p>Failed to load repositories. Please try again.</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // Handle different possible API response structures
    let repositories = [];
    if (sourceDetails) {
        if (Array.isArray(sourceDetails)) {
            repositories = sourceDetails;
        } else if (sourceDetails[selectedSource] && Array.isArray(sourceDetails[selectedSource])) {
            repositories = sourceDetails[selectedSource];
        } else if (sourceDetails.repositories && Array.isArray(sourceDetails.repositories)) {
            repositories = sourceDetails.repositories;
        }
    }
    const uniqueRepos = new Set();

    if (!Array.isArray(repositories) || repositories.length === 0) {
        return (
            <Card>
                <CardContent className="p-6">
                    <div className="text-center text-muted-foreground">
                        <HiOutlineFolder className="h-12 w-12 mx-auto mb-4" />
                        <p>No repositories found for the selected source.</p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {repositories.map((repo, index) => {
                        const repoKey = `${repo.owner}/${repo.repo}`;
                        // Skip duplicates
                        if (uniqueRepos.has(repoKey)) {
                            return null;
                        }
                        uniqueRepos.add(repoKey);
                        const isSelected = selectedRepo === repo.repo && selectedOwner === repo.owner;
                        return (
                            <div key={index} className="space-y-2">
                                <Button
                                    variant={isSelected ? "default" : "outline"}
                                    className={`w-full h-32 flex flex-col items-center justify-center p-4 hover:scale-105 transition-transform ${isSelected ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                                    onClick={() => handleRepoClick(repo.owner, repo.repo)}
                                >
                                    {getIconForSource(selectedSource)}
                                    <span className="sr-only">Select {repo.repo}</span>
                                </Button>
                                <div className="text-center space-y-1">
                                    <h4 className="text-sm font-medium truncate" title={repo.repo}>
                                        {repo.repo}
                                    </h4>
                                    <Badge variant="secondary" className="text-xs">
                                        {repo.owner}
                                    </Badge>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
};

export default RepositoryGrid;