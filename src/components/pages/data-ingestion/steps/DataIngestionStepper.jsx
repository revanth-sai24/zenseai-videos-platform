"use client";

import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { FiDatabase, FiCloud, FiSettings, FiCheck, FiChevronRight, FiArrowLeft } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
    setCurrentStep,
    nextStep,
    previousStep,
    markStepCompleted,
    clearAllSelections,
    setSourceConnections,
    setTargetConnections
} from '@/store/slices/data_ingestion/stepperSlice';

import SourceTargetSelection from './SourceTargetSelection';
import TableSelection from './TableSelection';
import MddDatabaseSelection from './MddDatabaseSelection';
import MddConfiguration from './MddConfiguration';
import ConnectionConfiguration from './ConnectionConfiguration';

const steps = [
    {
        id: 1,
        title: 'Source & Target',
        // description: 'Select source database and target storage',
        icon: FiDatabase,
    },
    {
        id: 2,
        title: 'Table Selection',
        // description: 'Choose tables for data ingestion',
        icon: FiCloud,
    },
    {
        id: 3,
        title: 'MDD Database',
        // description: 'Select database for MDD Framework',
        icon: FiDatabase,
    },
    {
        id: 4,
        title: 'MDD Configuration',
        // description: 'Configure Metadata Driven Development',
        icon: FiSettings,
    },
];

const DataIngestionStepper = () => {
    const dispatch = useDispatch();
    const {
        currentStep,
        completedSteps,
        selectedSource,
        selectedTarget,
        selectedTables,
        mddConfiguration,
        sourceConnections,
        targetConnections
    } = useSelector((state) => state.stepper);

    // Fallback: Load from localStorage if navigating directly to stepper and store is empty
    useEffect(() => {
        // Only load if Redux store is completely empty and we have cached data
        if (sourceConnections.length === 0 && targetConnections.length === 0) {
            try {
                const storedData = localStorage.getItem('stepper_resources_api_response');
                if (storedData) {
                    const data = JSON.parse(storedData);
                    console.log('📦 DataIngestionStepper: Fallback loading from localStorage (direct navigation)');

                    // Process and dispatch the stored data
                    const allResources = data.resources || [];
                    const allConnections = allResources.map((resource, index) => ({
                        id: `${resource.resource_type}_${resource.user_id}_${index}`,
                        name: resource.connection_name,
                        type: resource.resource_type?.toUpperCase(),
                        status: resource.connection_status,
                        config: resource.config_json,
                        _apiData: {
                            user_id: resource.user_id,
                            resource_type: resource.resource_type,
                            connection_name: resource.connection_name,
                            connection_status: resource.connection_status,
                            config_json: resource.config_json,
                            required_fields: resource.required_fields || []
                        }
                    }));

                    dispatch(setSourceConnections(allConnections));
                    dispatch(setTargetConnections(allConnections));
                }
            } catch (error) {
                console.warn('DataIngestionStepper: Failed to load from localStorage:', error);
            }
        }
    }, []); // Run once on mount

    // Handle hard refresh - clear all selections only on actual page reload
    useEffect(() => {
        // Only clear selections if this is an actual browser refresh (F5 or Ctrl+R)
        // Check for both reload type and if the page was loaded from cache or server
        const navigationEntries = performance.getEntriesByType('navigation');
        const navigationType = navigationEntries[0]?.type;

        // Only clear on actual refresh, not on normal navigation or back/forward
        if (navigationType === 'reload') {
            dispatch(clearAllSelections());
        }
    }, [dispatch]); // Only run once on mount

    const handleStepClick = (stepId) => {
        // Allow navigation to previous steps or next step if current is completed
        if (stepId <= currentStep || completedSteps.includes(stepId - 1)) {
            dispatch(setCurrentStep(stepId));
        }
    };

    const canProceedToStep2 = selectedSource && selectedTarget;
    const canProceedToStep3 = selectedTables.length > 0;
    const canProceedToStep4 = mddConfiguration.selectedDatabase;

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return <SourceTargetSelection />;
            case 2:
                return <TableSelection />;
            case 3:
                return <MddDatabaseSelection />;
            case 4:
                return <MddConfiguration />;
            default:
                return <SourceTargetSelection />;
        }
    };

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mt-1 mb-4 flex items-start justify-between">
                    <h1 className="text-3xl font-bold text-gray-900 mb-1">Pipeline Configuration</h1>
                </div>

                {/* Content Area - Step Content and Connection Configuration */}
                <div className="grid lg:grid-cols-10 gap-8">
                    {/* Left Side - Stepper Navigation + Step Content (70%) */}
                    <div className="lg:col-span-7 flex flex-col min-h-[600px]">
                        {/* Stepper Navigation - Left Aligned */}
                        <div className="mb-8">
                            <div className="flex flex-col lg:flex-row items-start lg:items-center space-y-6 lg:space-y-0 lg:space-x-6">
                                {steps.map((step, index) => {
                                    const Icon = step.icon;
                                    const isActive = currentStep === step.id;
                                    const isCompleted = completedSteps.includes(step.id);
                                    const isClickable = step.id <= currentStep || completedSteps.includes(step.id - 1);

                                    // Special handling for step 4 - if completed, always show as completed (green) even if active
                                    const showAsCompleted = isCompleted;
                                    const showAsActive = isActive && !showAsCompleted;

                                    return (
                                        <React.Fragment key={step.id}>
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.8 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: index * 0.1 }}
                                                className={cn(
                                                    "flex flex-col items-center cursor-pointer transition-all duration-300 group",
                                                    isClickable ? "hover:scale-105" : "cursor-not-allowed opacity-50"
                                                )}
                                                onClick={() => isClickable && handleStepClick(step.id)}
                                            >
                                                <div className="relative">
                                                    <div
                                                        className={cn(
                                                            "w-10 h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 shadow-md group-hover:shadow-lg",
                                                            showAsCompleted
                                                                ? "bg-green-600 border-green-600 text-white shadow-green-200"
                                                                : showAsActive
                                                                    ? "bg-blue-900 border-blue-900 text-white shadow-blue-200"
                                                                    : "bg-white border-gray-300 text-gray-400 shadow-gray-100"
                                                        )}
                                                    >
                                                        {showAsCompleted ? (
                                                            <FiCheck className="w-3 h-3 lg:w-4 lg:h-4" />
                                                        ) : (
                                                            <Icon className="w-3 h-3 lg:w-4 lg:h-4" />
                                                        )}
                                                    </div>

                                                    {/* Step number indicator */}
                                                    <div
                                                        className={cn(
                                                            "absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold border-2 border-white",
                                                            showAsCompleted
                                                                ? "bg-green-700 text-white"
                                                                : showAsActive
                                                                    ? "bg-blue-950 text-white"
                                                                    : "bg-gray-400 text-white"
                                                        )}
                                                    >
                                                        {step.id}
                                                    </div>
                                                </div>

                                                <div className="mt-3 text-center max-w-32">
                                                    <p
                                                        className={cn(
                                                            "font-semibold text-base transition-colors duration-300",
                                                            showAsCompleted
                                                                ? "text-green-600"
                                                                : showAsActive
                                                                    ? "text-blue-900"
                                                                    : "text-gray-500"
                                                        )}
                                                    >
                                                        {step.title}
                                                    </p>
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        {step.description}
                                                    </p>
                                                </div>
                                            </motion.div>

                                            {index < steps.length - 1 && (
                                                <motion.div
                                                    initial={{ opacity: 0, scaleX: 0 }}
                                                    animate={{ opacity: 1, scaleX: 1 }}
                                                    transition={{ delay: index * 0.1 + 0.2 }}
                                                    className="hidden lg:flex flex-1 max-w-32 items-center"
                                                >
                                                    <div
                                                        className={cn(
                                                            "h-1 w-full transition-colors duration-300 rounded-full",
                                                            completedSteps.includes(step.id)
                                                                ? "bg-green-400"
                                                                : currentStep > step.id
                                                                    ? "bg-blue-800"
                                                                    : "bg-gray-300"
                                                        )}
                                                    />
                                                </motion.div>
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Step Content */}
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentStep}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                                className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden flex-1"
                            >
                                {renderStepContent()}
                            </motion.div>
                        </AnimatePresence>

                        {/* Navigation Buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="flex flex-col sm:flex-row justify-between items-center mt-6 space-y-4 sm:space-y-0"
                        >
                            <Button
                                variant="default"
                                onClick={() => dispatch(previousStep())}
                                disabled={currentStep === 1}
                                className="flex items-center space-x-2 px-6 py-3 w-full sm:w-auto bg-blue-900 hover:bg-blue-950 text-white"
                            >
                                <FiArrowLeft className="w-4 h-4" />
                                <span>Previous Step</span>
                            </Button>

                            <div className="flex items-center space-x-2 text-sm text-gray-500">
                                <span>Step {currentStep} of {steps.length}</span>
                            </div>

                            {/* Only show Next Step button for steps 1-3, not for step 4 */}
                            {currentStep < 4 && (
                                <Button
                                    onClick={() => {
                                        if (currentStep === 1 && canProceedToStep2) {
                                            dispatch(markStepCompleted(1));
                                            dispatch(nextStep());
                                        } else if (currentStep === 2 && canProceedToStep3) {
                                            dispatch(markStepCompleted(2));
                                            dispatch(nextStep());
                                        } else if (currentStep === 3 && canProceedToStep4) {
                                            dispatch(markStepCompleted(3));
                                            dispatch(nextStep());
                                        }
                                    }}
                                    disabled={
                                        (currentStep === 1 && !canProceedToStep2) ||
                                        (currentStep === 2 && !canProceedToStep3) ||
                                        (currentStep === 3 && !canProceedToStep4)
                                    }
                                    className={cn(
                                        "flex items-center space-x-2 px-6 py-3 w-full sm:w-auto",
                                        currentStep === 1 ? "bg-green-600 hover:bg-green-700 text-white" :
                                            currentStep === 2 ? "bg-green-600 hover:bg-green-700 text-white" :
                                                currentStep === 3 ? "bg-purple-600 hover:bg-purple-700 text-white" : ""
                                    )}
                                >
                                    {currentStep === 1 && <span>Next Step</span>}
                                    {currentStep === 2 && <span>Next Step</span>}
                                    {currentStep === 3 && <span>Connect</span>}
                                    <FiChevronRight className="w-4 h-4" />
                                </Button>
                            )}

                            {/* For step 4, show empty div to maintain spacing */}
                            {currentStep === 4 && <div className="w-full sm:w-auto"></div>}
                        </motion.div>

                        {/* Progress indicator for mobile */}
                        <div className="lg:hidden mt-4">
                            <div className="flex justify-center space-x-2">
                                {steps.map((step) => (
                                    <div
                                        key={step.id}
                                        className={cn(
                                            "w-3 h-3 rounded-full transition-colors duration-300",
                                            currentStep === step.id
                                                ? "bg-blue-900"
                                                : completedSteps.includes(step.id)
                                                    ? "bg-green-600"
                                                    : "bg-gray-300"
                                        )}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Connection Configuration (30%) - Aligned with stepper navigation */}
                    <div className="lg:col-span-3">
                        {/* Add top spacing to align with stepper navigation */}
                        <div className="lg:mt-0">
                            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden min-h-[600px] flex flex-col">
                                <ConnectionConfiguration />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DataIngestionStepper;