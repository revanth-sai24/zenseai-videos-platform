"use client";

import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import {
    FiCheckCircle,
    FiAlertTriangle,
    FiTrendingUp,
    FiDatabase,
    FiTarget,
    FiPlay,
    // FiBarChart3,
    FiBarChart2 
} from 'react-icons/fi';
import { cn } from '@/lib/utils';
import {
    markStepCompleted
} from '@/store/slices/historyFlowAgentSlice';

import { API_URLs } from "@/lib/apis";


const HistoryValidation = () => {
    const dispatch = useDispatch();
    const {
        selectedSource,
        selectedTarget,
        selectedTables,
        selectedSourceTable,
        selectedTargetTable,
        saveResults,
        sourceData,
        targetData
    } = useSelector((state) => state.historyFlowAgent);

    const [validationStatus, setValidationStatus] = useState('idle'); // idle, validating, success
    const [validationResults, setValidationResults] = useState(null);

    useEffect(() => {
        if (saveResults && validationStatus === 'idle') {
            // Auto-start validation when component mounts with save results
            performValidation();
        }
    }, [saveResults, validationStatus]);

    const performValidation = async () => {
        setValidationStatus('validating');

        try {
            // Simulate validation process
            await new Promise(resolve => setTimeout(resolve, 5000));

            // Fetch row counts for selected tables from the backend API
            const response = await fetch(`${API_URLs.getRowCounts}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    source_table: selectedSourceTable,
                    target_table: selectedTargetTable,
                    source: selectedSource,
                    target: selectedTarget,
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to fetch row counts');
            }

            const data = await response.json();

            // Update validation results with fetched data
            const validationData = {
                sourceRowCounts: data.sourceRowCounts,
                targetRowCounts: data.targetRowCounts,
                totalSourceRows: data.totalSourceRows,
                totalTargetRows: data.totalTargetRows,
                matchPercentage: data.matchPercentage,
                tablesValidated: 1,
                validationTimestamp: new Date().toISOString(),
            };

            setValidationResults(validationData);
            setValidationStatus('success');
            dispatch(markStepCompleted(5));

            console.log('✅ Validation completed:', validationData);
        } catch (error) {
            console.error('❌ Validation failed:', error);
            setValidationStatus('idle');
        }
    };

    const renderValidationProgress = () => (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-500"></div>
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">Validating Migration</h3>
                    <p className="text-gray-600">Comparing row counts between source and target...</p>
                </div>
            </div>

            <div className="text-sm text-gray-600">
                Checking data integrity and row count consistency...
            </div>
        </div>
    );

    const renderValidationResults = () => {
        const isPerfectMatch = validationResults.matchPercentage === 100.0;

        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
            >
                {/* Success Header */}
                <div className={cn(
                    "border rounded-lg p-6",
                    isPerfectMatch
                        ? "bg-green-50 border-green-200"
                        : "bg-yellow-50 border-yellow-200"
                )}>
                    <div className="flex items-center space-x-3 mb-4">
                        <div className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center",
                            isPerfectMatch ? "bg-green-100" : "bg-yellow-100"
                        )}>
                            {isPerfectMatch ? (
                                <FiCheckCircle className="w-6 h-6 text-green-600" />
                            ) : (
                                <FiAlertTriangle className="w-6 h-6 text-yellow-600" />
                            )}
                        </div>
                        <div>
                            <h3 className={cn(
                                "text-xl font-semibold",
                                isPerfectMatch ? "text-green-900" : "text-yellow-900"
                            )}>
                                {isPerfectMatch ? 'Migration Validation Successful!' : 'Migration Validation Complete'}
                            </h3>
                            <p className={cn(
                                isPerfectMatch ? "text-green-700" : "text-yellow-700"
                            )}>
                                {isPerfectMatch
                                    ? 'All data has been successfully migrated with 100% accuracy.'
                                    : 'Migration completed but some discrepancies were found.'
                                }
                            </p>
                        </div>
                    </div>

                    {/* Key Metrics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                            <div className={cn(
                                "text-2xl font-bold",
                                isPerfectMatch ? "text-green-600" : "text-yellow-600"
                            )}>
                                {validationResults.totalSourceRows.toLocaleString()}
                            </div>
                            <div className="text-sm text-gray-600">Source Rows</div>
                        </div>
                        <div className="text-center">
                            <div className={cn(
                                "text-2xl font-bold",
                                isPerfectMatch ? "text-green-600" : "text-yellow-600"
                            )}>
                                {validationResults.totalTargetRows.toLocaleString()}
                            </div>
                            <div className="text-sm text-gray-600">Target Rows</div>
                        </div>
                        <div className="text-center">
                            <div className={cn(
                                "text-2xl font-bold",
                                isPerfectMatch ? "text-green-600" : "text-yellow-600"
                            )}>
                                {validationResults.matchPercentage}%
                            </div>
                            <div className="text-sm text-gray-600">Match Rate</div>
                        </div>
                        <div className="text-center">
                            <div className={cn(
                                "text-2xl font-bold",
                                isPerfectMatch ? "text-green-600" : "text-yellow-600"
                            )}>
                                {validationResults.tablesValidated}
                            </div>
                            <div className="text-sm text-gray-600">Tables Validated</div>
                        </div>
                    </div>
                </div>

            
            </motion.div>
        );
    };

    return (
        <div className="p-4">
            {/* Header */}
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Migration Validation</h2>
                <p className="text-gray-600">
                    Verifying data integrity and comparing row counts between source and target
                </p>
            </div>

            {/* Validation Overview */}
            <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                        <FiDatabase className="w-4 h-4 text-blue-900" />
                        <span className="text-sm font-medium text-blue-900">Source Validation</span>
                    </div>
                    <p className="text-blue-950 font-medium">{selectedSource?.name}</p>
                    <p className="text-xs text-blue-900 mt-1">Row count verification</p>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center justify-center">
                    <div className="text-center">
                        <FiCheckCircle className="w-6 h-6 text-green-600 mx-auto mb-1" />
                        <span className="text-sm font-medium text-green-900">Data Integrity</span>
                        <p className="text-xs text-green-600 mt-1">100% accuracy check</p>
                    </div>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                        <FiTarget className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-900">Target Verification</span>
                    </div>
                    <p className="text-purple-700 font-medium">{selectedTarget?.name}</p>
                    <p className="text-xs text-purple-600 mt-1">Migration confirmation</p>
                </div>
            </div>

            {/* Validation Content */}
            {validationStatus === 'validating' && renderValidationProgress()}
            {validationStatus === 'success' && renderValidationResults()}

            {/* Manual Validation Trigger (if needed) */}
            {validationStatus === 'idle' && !saveResults && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-gray-200 rounded-lg p-6"
                >
                    <div className="text-center">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FiCheckCircle className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready for Validation</h3>
                        <p className="text-gray-600 mb-6">
                            Click the button below to validate the data migration results.
                        </p>
                        <button
                            onClick={performValidation}
                            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg rounded-md flex items-center justify-center gap-2"
                        >
                            <FiPlay className="w-5 h-5" />
                            Start Validation
                        </button>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default HistoryValidation;
