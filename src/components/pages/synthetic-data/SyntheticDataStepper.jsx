"use client";

import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { FiDatabase, FiGrid, FiSettings, FiCheck, FiArrowLeft, FiChevronRight, FiCheckCircle } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
    setCurrentStep,
    nextStep,
    previousStep,
    markStepCompleted,
    clearAllSelections
} from '@/store/slices/syntheticDataStepperSlice';

import SourceTargetDBSelection from './SourceTargetDBSelection';
import MultiTableSelection from './MultiTableSelection';
import DataConfiguration from './DataConfiguration';
import GenerationResults from './GenerationResults';

const steps = [
    {
        id: 1,
        title: 'Source & Target DB',
        description: 'Select source databases and target database',
        icon: FiDatabase,
    },
    {
        id: 2,
        title: 'Table Selection',
        description: 'Choose tables from source databases',
        icon: FiGrid,
    },
    {
        id: 3,
        title: 'Configuration',
        description: 'Configure and generate synthetic data',
        icon: FiSettings,
    },
    {
        id: 4,
        title: 'Results',
        description: 'View generation results and download',
        icon: FiCheckCircle,
    },
];

const SyntheticDataStepper = () => {
    const dispatch = useDispatch();
    const {
        currentStep,
        completedSteps,
        selectedSourceConnections,
        selectedTargetConnection,
        selectedTargetConnections,
        selectedTables,
        tableTargetMapping,
    } = useSelector((state) => state.syntheticDataStepper);

    // Handle page refresh - clear selections
    useEffect(() => {
        const navigationEntries = performance.getEntriesByType('navigation');
        const navigationType = navigationEntries[0]?.type;

        if (navigationType === 'reload') {
            dispatch(clearAllSelections());
        }
    }, [dispatch]);

    const handleStepClick = (stepId) => {
        // Allow navigation to previous steps or next step if current is completed
        if (stepId <= currentStep || completedSteps.includes(stepId - 1)) {
            dispatch(setCurrentStep(stepId));
        }
    };

    // Calculate if can proceed to next step
    const canProceedToStep2 = selectedSourceConnections.length > 0 && selectedTargetConnections.length > 0;
    
    // Check if all selected tables have target databases assigned
    const allTablesHaveTargets = () => {
        if (selectedTargetConnections.length === 0) return false;
        
        let allAssigned = true;
        Object.entries(selectedTables).forEach(([connId, tables]) => {
            tables.forEach(tableName => {
                const mappingKey = `${connId}_${tableName}`;
                if (!tableTargetMapping[mappingKey]?.targetConnectionId) {
                    allAssigned = false;
                }
            });
        });
        return allAssigned;
    };
    
    const canProceedToStep3 = Object.values(selectedTables).some(tables => tables.length > 0) && allTablesHaveTargets();

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return <SourceTargetDBSelection />;
            case 2:
                return <MultiTableSelection />;
            case 3:
                return <DataConfiguration />;
            case 4:
                return <GenerationResults />;
            default:
                return <SourceTargetDBSelection />;
        }
    };

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto px-4 py-6">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900">Synthetic Data Generator</h1>
                    <p className="text-gray-600 mt-2">Generate synthetic data from multiple databases</p>
                </div>

                {/* Stepper Navigation */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        {steps.map((step, index) => {
                            const Icon = step.icon;
                            const isActive = currentStep === step.id;
                            const isCompleted = completedSteps.includes(step.id);
                            const isClickable = step.id <= currentStep || completedSteps.includes(step.id - 1);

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
                                                    "w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 shadow-md group-hover:shadow-lg",
                                                    showAsCompleted
                                                        ? "bg-green-600 border-green-600 text-white shadow-green-200"
                                                        : showAsActive
                                                            ? "bg-blue-900 border-blue-900 text-white shadow-blue-200"
                                                            : "bg-white border-gray-300 text-gray-400 shadow-gray-100"
                                                )}
                                            >
                                                {showAsCompleted ? (
                                                    <FiCheck className="w-5 h-5" />
                                                ) : (
                                                    <Icon className="w-5 h-5" />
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

                                        <div className="mt-3 text-center max-w-40">
                                            <p
                                                className={cn(
                                                    "font-semibold text-sm transition-colors duration-300",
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
                                            className="flex-1 mx-4 flex items-center"
                                        >
                                            <div
                                                className={cn(
                                                    "h-1 w-full transition-colors duration-300 rounded-full",
                                                    completedSteps.includes(step.id)
                                                        ? "bg-green-400"
                                                        : currentStep > step.id
                                                            ? "bg-blue-400"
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
                        className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden min-h-[500px]"
                    >
                        {renderStepContent()}
                    </motion.div>
                </AnimatePresence>

                {/* Navigation Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex justify-between items-center mt-6"
                >
                    <Button
                        variant="outline"
                        onClick={() => dispatch(previousStep())}
                        disabled={currentStep === 1}
                        className="flex items-center space-x-2 px-6 py-3"
                    >
                        <FiArrowLeft className="w-4 h-4" />
                        <span>Previous Step</span>
                    </Button>

                    <div className="flex flex-col items-center space-y-1">
                        <span className="text-sm text-gray-500">Step {currentStep} of {steps.length}</span>
                        {currentStep === 2 && !canProceedToStep3 && Object.values(selectedTables).some(tables => tables.length > 0) && (
                            <span className="text-xs text-red-600 font-medium">⚠️ Assign target databases to all selected tables</span>
                        )}
                    </div>

                    {currentStep < 4 && (
                        <div className="relative group">
                            <Button
                                onClick={() => {
                                    if (currentStep === 1 && canProceedToStep2) {
                                        dispatch(markStepCompleted(1));
                                        dispatch(nextStep());
                                    } else if (currentStep === 2 && canProceedToStep3) {
                                        dispatch(markStepCompleted(2));
                                        dispatch(nextStep());
                                    } else if (currentStep === 3) {
                                        dispatch(markStepCompleted(3));
                                        dispatch(nextStep());
                                    }
                                }}
                                disabled={
                                    (currentStep === 1 && !canProceedToStep2) ||
                                    (currentStep === 2 && !canProceedToStep3)
                                }
                                className="flex items-center space-x-2 px-6 py-3 bg-blue-900 hover:bg-blue-950 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span>Next Step</span>
                                <FiChevronRight className="w-4 h-4" />
                            </Button>
                            {currentStep === 2 && !canProceedToStep3 && Object.values(selectedTables).some(tables => tables.length > 0) && (
                                <div className="absolute bottom-full mb-2 right-0 hidden group-hover:block">
                                    <div className="bg-red-600 text-white text-xs rounded py-2 px-3 whitespace-nowrap shadow-lg">
                                        Please assign target databases to all selected tables
                                        <div className="absolute top-full right-4 -mt-1">
                                            <div className="border-4 border-transparent border-t-red-600"></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {currentStep === 4 && <div className="w-32"></div>}
                </motion.div>
            </div>
        </div>
    );
};

export default SyntheticDataStepper;
