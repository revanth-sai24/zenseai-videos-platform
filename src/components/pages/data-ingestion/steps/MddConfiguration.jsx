"use client";

import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import {
    FiSettings,
    FiDownload,
    FiCheck,
    FiCalendar,
    FiFolder,
    FiCode,
    FiCheckCircle,
    FiInfo
} from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    setMddConfiguration,
    setMddConfigForm,
    setMddShowConfigForm,
    clearAllSelections,
    markStepCompleted,
    setCurrentStep
} from '@/store/slices/data_ingestion/stepperSlice';
import { useConfigureMdd } from './StepperQueries';

const MddConfiguration = () => {
    const dispatch = useDispatch();
    const {
        selectedSource,
        selectedTarget,
        selectedTables,
        mddConfiguration,
        pipeline
    } = useSelector((state) => state.stepper);

    // Get the selected database directly to ensure it's always available
    const selectedMddDatabase = useSelector((state) => state.stepper.mddConfiguration.selectedDatabase);

    const {
        isConfigured,
        showConfigForm,
        downloadStarted,
        isFormValid,
        configForm
    } = mddConfiguration;

    // Configure MDD mutation
    const userId = 1; // TODO: Get from auth context
    const configureMddMutation = useConfigureMdd();

    // Handle mutation success/error with useEffect to prevent multiple calls
    useEffect(() => {
        if (configureMddMutation.isSuccess && configureMddMutation.data) {
            const data = configureMddMutation.data;
            if (data.success) {
                dispatch(setMddConfiguration({
                    isConfigured: true,
                    showConfigForm: false,
                    downloadStarted: false,
                    configureMddClicked: true
                }));
                // Don't show success dialog - show inline success response instead
                dispatch(markStepCompleted(4));
                console.log('🎉 MDD Framework configured successfully');
            }
        }

        if (configureMddMutation.isError) {
            dispatch(setMddConfiguration({
                isConfigured: false,
                showConfigForm: true,
                downloadStarted: false,
                configureMddClicked: false
            }));
            console.error('❌ MDD configuration failed:', configureMddMutation.error);
        }
    }, [configureMddMutation.isSuccess, configureMddMutation.isError, configureMddMutation.data, dispatch]);

    // Initialize form when component mounts and ensure form is shown
    useEffect(() => {
        if (selectedSource?.name && !configForm.selectedDatabase) {
            dispatch(setMddConfigForm({
                selectedDatabase: selectedSource.name
            }));
        }

        // Always show the form when this step is accessed
        if (!showConfigForm) {
            dispatch(setMddShowConfigForm(true));
        }
    }, [selectedSource?.name, showConfigForm, dispatch]);

    const handleFormSubmit = async (e) => {
        e.preventDefault();

        if (!isFormValid) return;

        try {
            // Build MDD configuration payload
            const mddDatabase = selectedMddDatabase?._apiData || {
                user_id: userId,
                resource_type: selectedMddDatabase?.type?.toLowerCase(),
                connection_name: selectedMddDatabase?.name,
                connection_status: 'ACTIVE',
                config_json: selectedMddDatabase?.config || {},
                required_fields: []
            };

            const payload = {
                user_id: userId,
                mdd_connection_params: mddDatabase,
                project_name: configForm.projectName,
                solution_name: configForm.solutionName,
                watermark: configForm.watermarkDate,
                source_conn_params: {
                    ...selectedSource._apiData,
                    db_id: selectedSource.db_id
                },
                target_conn_params: {
                    ...selectedTarget._apiData,
                    db_id: selectedTarget.db_id
                },
                tables: selectedTables,
                schema: pipeline?.schema || selectedSource?.schema || 'public'
            };

            await configureMddMutation.mutateAsync(payload);
        } catch (error) {
            console.error('Form submission error:', error);
        }
    };

    // Show loading state while configuring MDD
    if (configureMddMutation.isPending) {
        return (
            <div className="min-h-[500px] flex items-center justify-center">
                <div className="flex flex-col items-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
                    <span className="text-gray-600 text-lg">Configuring MDD Framework...</span>
                </div>
            </div>
        );
    }

    const handleFormChange = (field, value) => {
        dispatch(setMddConfigForm({
            [field]: value
        }));
    };

    return (
        <div className="p-4">
            {/* Header removed */}

            {/* Configuration Form - Always show by default, or show success response */}
            {isConfigured && configureMddMutation.data ? (
                // Show success response instead of modal
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-2xl mx-auto text-center"
                >
                    <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
                        <FiCheckCircle className="w-8 h-8 text-green-600" />
                    </div>

                    <h2 className="text-2xl font-bold text-green-900 mb-4">
                        MDD Configuration Successful!
                    </h2>

                    <div className="space-y-4 text-sm text-gray-600">
                        <div className="p-6 bg-green-50 rounded-lg border border-green-200">
                            <h4 className="font-medium text-green-900 mb-4 text-lg">Configuration Details:</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                                <div>
                                    <span className="font-medium text-gray-700">Project:</span>
                                    <p className="text-gray-900">{configForm.projectName}</p>
                                </div>
                                <div>
                                    <span className="font-medium text-gray-700">Solution:</span>
                                    <p className="text-gray-900">{configForm.solutionName}</p>
                                </div>
                                <div>
                                    <span className="font-medium text-gray-700">Watermark Date:</span>
                                    <p className="text-gray-900">{configForm.watermarkDate}</p>
                                </div>
                                <div>
                                    <span className="font-medium text-gray-700">Database:</span>
                                    <p className="text-gray-900">
                                        {selectedMddDatabase ?
                                            (typeof selectedMddDatabase === 'object' ? selectedMddDatabase.name : selectedMddDatabase) :
                                            configForm.selectedDatabase
                                        }
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <FiInfo className="w-5 h-5 text-blue-900 mt-0.5 flex-shrink-0" />
                            <p className="text-blue-800 text-sm text-left">
                                Your MDD framework has been successfully configured. If you want to create a new pipeline, click the exit button below to start over.
                            </p>
                        </div>
                    </div>

                    <Button
                        onClick={() => {
                            // Clear all selections including connection configuration on right sidebar
                            dispatch(clearAllSelections());
                            // Reset to step 1
                            dispatch(setCurrentStep(1));
                        }}
                        className="w-full mt-6 bg-green-600 hover:bg-green-700 py-3 text-base"
                    >
                        Exit
                    </Button>
                </motion.div>
            ) : (
                // Show configuration form
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-2xl mx-auto"
                >
                    <div className="bg-gradient-to-r from-purple-600 to-blue-900 text-white p-4 rounded-t-lg">
                        <div className="flex items-center space-x-2">
                            <div className="w-6 h-6 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                                <FiSettings className="w-3 h-3" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold">MDD Framework Configuration</h3>
                                <p className="text-purple-100 text-sm">Configure Metadata Driven Development for automated pipeline governance</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-b-lg p-4">
                        {/* Selected MDD Database */}
                        <div className="mb-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                            <div className="flex items-center space-x-2 mb-1">
                                <div className="w-5 h-5 bg-purple-500 rounded flex items-center justify-center">
                                    <FiCheck className="w-2.5 h-2.5 text-white" />
                                </div>
                                <span className="font-medium text-purple-800 text-sm">Selected MDD Database</span>
                            </div>
                            <p className="text-gray-700 ml-7 text-sm">
                                {selectedMddDatabase ?
                                    (typeof selectedMddDatabase === 'object' ? selectedMddDatabase.name : selectedMddDatabase) :
                                    (configForm.selectedDatabase || 'No database selected')
                                }
                            </p>
                        </div>

                        <form onSubmit={handleFormSubmit} className="space-y-4">
                            <div className="space-y-1">
                                <Label htmlFor="projectName" className="flex items-center space-x-2 text-sm">
                                    <FiFolder className="w-3 h-3 text-purple-600" />
                                    <span>Project Name *</span>
                                </Label>
                                <Input
                                    id="projectName"
                                    value={configForm.projectName}
                                    onChange={(e) => handleFormChange('projectName', e.target.value)}
                                    placeholder="e.g., DataPipeline_2024"
                                    className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 text-sm h-8"
                                    required
                                />
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="solutionName" className="flex items-center space-x-2 text-sm">
                                    <FiCode className="w-3 h-3 text-purple-600" />
                                    <span>Solution Name *</span>
                                </Label>
                                <Input
                                    id="solutionName"
                                    value={configForm.solutionName}
                                    onChange={(e) => handleFormChange('solutionName', e.target.value)}
                                    placeholder="e.g., ETL_Solution_2024"
                                    className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 text-sm h-8"
                                    required
                                />
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="watermarkDate" className="flex items-center space-x-2 text-sm">
                                    <FiCalendar className="w-3 h-3 text-purple-600" />
                                    <span>Watermark Date *</span>
                                </Label>
                                <Input
                                    id="watermarkDate"
                                    type="date"
                                    value={configForm.watermarkDate}
                                    onChange={(e) => handleFormChange('watermarkDate', e.target.value)}
                                    className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 text-sm h-8"
                                    required
                                />
                                <p className="text-xs text-gray-500">Date used for incremental data processing</p>
                            </div>

                            <div className="flex justify-end space-x-4 pt-3 border-t border-gray-200">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => dispatch(setMddShowConfigForm(false))}
                                    className="px-4 py-1 text-sm border-gray-300 text-gray-700 hover:bg-gray-50 rounded-md transition-colors duration-200"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={!isFormValid}
                                    className="flex items-center gap-2 px-4 py-1 bg-purple-500 hover:bg-purple-600 text-white font-medium rounded-md shadow-sm transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                                >
                                    <FiCheck className="w-3 h-3" />
                                    Configure MDD Framework
                                </Button>
                            </div>
                        </form>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default MddConfiguration;
