
"use client";

import React, { useEffect } from 'react'; // <--- 1. Import useEffect
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    FiSave,
    FiPlay,
    FiDatabase,
    FiCloud,
    FiAlertTriangle,
    FiLoader
} from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { API_URLs } from "@/lib/apis";
import {
    setLoadingSave,
    markStepCompleted
} from '@/store/slices/historyFlowAgentSlice';

const HistorySaveToTarget = () => {
    const dispatch = useDispatch();
    const router = useRouter();
    
    const {
        selectedSource,
        selectedTarget,
        selectedTables,
        selectedSourceTable,
        selectedTargetTable,
        mappings,
        loadingSave 
    } = useSelector((state) => state.historyFlowAgent);

    const [errorMessage, setErrorMessage] = React.useState(null);

    // --- 2. ADD THIS USEEFFECT ---
    // This ensures that whenever this page loads, the button is enabled,
    // even if the previous run left 'loadingSave' as true.
    useEffect(() => {
        dispatch(setLoadingSave(false));
    }, [dispatch]);
    // -----------------------------

    const handleSaveToTarget = async () => {
        if (loadingSave) return;

        dispatch(setLoadingSave(true));
        setErrorMessage(null);

        try {
            // 1. Prepare Request Data
            const transformedMappings = {};
            Object.entries(mappings).forEach(([targetField, mappingData]) => {
                transformedMappings[targetField] = mappingData.expression;
            });

            const requestData = {
                source_connection_name: selectedSource.name,
                source_table_name: selectedSourceTable,
                target_connection_name: selectedTarget.name,
                target_table_name: selectedTargetTable,
                user_id: 1, 
                mappings: transformedMappings
            };

            console.log('🚀 Initiating job...', requestData);

            // 2. Call the API to start the background job
            const response = await fetch(API_URLs.hfa_transform_and_save, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestData)
            });

            const result = await response.json();

            if (response.ok && result.job_id) {
                console.log('✅ Job started successfully, ID:', result.job_id);
                
                // 3. Mark step as complete in Redux
                dispatch(markStepCompleted(4));

                // 4. IMMEDIATE REDIRECT to Dashboard
                router.push(`/modules/History-flow-agent/dashboard?jobId=${result.job_id}`);
            } else {
                throw new Error(result.message || 'Failed to start job');
            }

        } catch (error) {
            console.error('❌ Failed to start job:', error);
            setErrorMessage(error.message);
            dispatch(setLoadingSave(false));
        }
    };

    return (
        <div className="p-4">
            {/* Header */}
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Save to Target Storage</h2>
                <p className="text-gray-600">
                    Transform data using AI mappings and save to {selectedTarget?.name}
                </p>
            </div>

            {/* Migration Overview */}
            <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                        <FiDatabase className="w-4 h-4 text-blue-900" />
                        <span className="text-sm font-medium text-blue-900">Source</span>
                    </div>
                    <p className="text-blue-950 font-medium">{selectedSource?.name}</p>
                    <p className="text-xs text-blue-900 mt-1">{selectedTables.length} tables</p>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 flex items-center justify-center">
                    <div className="text-center">
                        <FiSave className="w-6 h-6 text-purple-600 mx-auto mb-1" />
                        <span className="text-sm font-medium text-purple-900">Migration</span>
                        <p className="text-xs text-purple-600 mt-1">{Object.keys(mappings).length} mappings</p>
                    </div>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                        <FiCloud className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-900">Target</span>
                    </div>
                    <p className="text-green-700 font-medium">{selectedTarget?.name}</p>
                    <p className="text-xs text-green-600 mt-1">Ready to save</p>
                </div>
            </div>

            {/* Error Message Display */}
            {errorMessage && (
                 <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center text-red-700"
                >
                    <FiAlertTriangle className="w-5 h-5 mr-2" />
                    {errorMessage}
                </motion.div>
            )}

            {/* Save Action */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-gray-200 rounded-lg p-6"
            >
                <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FiPlay className="w-8 h-8 text-blue-900" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to Migrate Data</h3>
                    <p className="text-gray-600 mb-6">
                        Clicking start will initiate the background process and redirect you to the dashboard to monitor progress.
                    </p>
                    <Button
                        onClick={handleSaveToTarget}
                        disabled={loadingSave}
                        className="bg-blue-900 hover:bg-blue-950 text-white px-8 py-3 text-lg min-w-[200px]"
                    >
                        {loadingSave ? (
                            <>
                                <FiLoader className="w-5 h-5 mr-2 animate-spin" />
                                Starting...
                            </>
                        ) : (
                            <>
                                <FiSave className="w-5 h-5 mr-2" />
                                Start Data Migration
                            </>
                        )}
                    </Button>
                </div>
            </motion.div>
        </div>
    );
};

export default HistorySaveToTarget;