"use client";

import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { FiDatabase, FiTable, FiCheckCircle, FiCheck, FiArrowLeft, FiChevronRight } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { 
    setCurrentStep,
    markStepCompleted,
    nextStep,
    previousStep,
    clearAllSelections
} from '@/store/slices/pipeline_validation/validationStepperSlice';

import ValidationConnectionSelection from './ValidationConnectionSelection';
import ValidationTableSelection from './ValidationTableSelection';
import BasicValidationResults from './BasicValidationResults';
import AdvancedValidationResults from './AdvancedValidationResults';
import ValidationConnectionConfiguration from './ValidationConnectionConfiguration';

const steps = [
    {
        id: 1,
        title: 'Source & Target',
        description: 'Select connections',
        icon: FiDatabase,
    },
    {
        id: 2,
        title: 'Table Selection',
        description: 'Choose tables',
        icon: FiTable,
    },
    {
        id: 3,
        title: 'Row & Data Type Validation',
        description: 'Row count & data types',
        icon: FiCheckCircle,
    },
    {
        id: 4,
        title: 'Advanced Validation',
        description: 'Agentic AI based analysis',
        icon: FiCheckCircle,
    },
];

const PipelineValidationStepper = () => {
    const dispatch = useDispatch();
    const { 
        currentStep, 
        completedSteps,
        selectedSource,
        selectedTarget,
        selectedTablePairs,
        validationLoading
    } = useSelector((state) => state.validationStepper);

    // Debug: Log validation loading state
    useEffect(() => {
        console.log('🔍 [PipelineValidationStepper] validationLoading:', validationLoading);
        console.log('🔍 [PipelineValidationStepper] currentStep:', currentStep);
    }, [validationLoading, currentStep]);

    const handleStepClick = (stepId) => {
        if (stepId <= currentStep || completedSteps.includes(stepId - 1)) {
            dispatch(setCurrentStep(stepId));
        }
    };

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return <ValidationConnectionSelection />;
            case 2:
                return <ValidationTableSelection />;
            case 3:
                return <BasicValidationResults />;
            case 4:
                return <AdvancedValidationResults />;
            default:
                return <ValidationConnectionSelection />;
        }
    };

    const canProceedToStep2 = selectedSource && selectedTarget;
    const canProceedToStep3 = selectedTablePairs.length > 0;

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mt-1 mb-4 flex items-start justify-between">
                    <h1 className="text-3xl font-bold text-gray-900 mb-1">Pipeline Validator Agent</h1>
                </div>

                {/* Content Area */}
                <div className="grid grid-cols-1 gap-8">
                    {/* Full Width - Stepper + Content */}
                    <div className="flex flex-col min-h-[600px]">
                        {/* Stepper Navigation */}
                        <div className="mb-8">
                            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between space-y-6 lg:space-y-0 lg:space-x-6">
                                {/* Stepper Steps */}
                                <div className="flex flex-col lg:flex-row items-start lg:items-center space-y-6 lg:space-y-0 lg:space-x-6 flex-1">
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

                                {/* Selection Summary Panel */}
                                {(selectedSource || selectedTarget || selectedTablePairs.length > 0) && (
                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.3 }}
                                        className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-3 border border-blue-200 shadow-sm w-full lg:w-auto lg:min-w-[500px] lg:max-w-[600px] lg:ml-6"
                                    >
                                        <div className="space-y-2">
                                            {/* Title */}
                                            <div className="flex items-center space-x-2 pb-2 border-b border-blue-200">
                                                <FiDatabase className="w-4 h-4 text-blue-900" />
                                                <h3 className="text-sm font-semibold text-gray-800">Current Selection</h3>
                                            </div>

                                            {/* Source and Target in a grid */}
                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                                                {/* Source Connection */}
                                                {selectedSource && (
                                                    <div className="space-y-1">
                                                        <p className="text-xs font-medium text-gray-600">Source</p>
                                                        <div className="bg-white rounded px-3 py-2 border border-blue-100">
                                                            <p className="text-sm font-medium text-gray-800 truncate" title={selectedSource.name}>
                                                                {selectedSource.name}
                                                            </p>
                                                            <p className="text-xs text-gray-500 truncate" title={selectedSource.type}>
                                                                {selectedSource.type}
                                                            </p>
                                                            
                                                            {/* Source Tables */}
                                                            {selectedTablePairs.length > 0 && (
                                                                <div className="mt-2 pt-2 border-t border-gray-100">
                                                                    <p className="text-xs font-medium text-gray-500 mb-1.5">Tables ({selectedTablePairs.length})</p>
                                                                    <div className="space-y-1 max-h-32 overflow-y-auto">
                                                                        {selectedTablePairs.map((pair, idx) => (
                                                                            <div key={idx} className="text-xs text-gray-700 bg-gray-50 px-2 py-1.5 rounded border border-gray-200" title={pair.source}>
                                                                                <div className="truncate">{pair.source}</div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Target Connection */}
                                                {selectedTarget && (
                                                    <div className="space-y-1">
                                                        <p className="text-xs font-medium text-gray-600">Target</p>
                                                        <div className="bg-white rounded px-3 py-2 border border-blue-100">
                                                            <p className="text-sm font-medium text-gray-800 truncate" title={selectedTarget.name}>
                                                                {selectedTarget.name}
                                                            </p>
                                                            <p className="text-xs text-gray-500 truncate" title={selectedTarget.type}>
                                                                {selectedTarget.type}
                                                            </p>
                                                            
                                                            {/* Target Tables */}
                                                            {selectedTablePairs.length > 0 && (
                                                                <div className="mt-2 pt-2 border-t border-gray-100">
                                                                    <p className="text-xs font-medium text-gray-500 mb-1.5">Tables ({selectedTablePairs.length})</p>
                                                                    <div className="space-y-1 max-h-32 overflow-y-auto">
                                                                        {selectedTablePairs.map((pair, idx) => (
                                                                            <div key={idx} className="text-xs text-gray-700 bg-gray-50 px-2 py-1.5 rounded border border-gray-200" title={pair.target}>
                                                                                <div className="truncate">{pair.target}</div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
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

                            {currentStep < 3 && (
                                <Button
                                    onClick={() => {
                                        if (currentStep === 1 && canProceedToStep2) {
                                            dispatch(markStepCompleted(1));
                                            dispatch(nextStep());
                                        } else if (currentStep === 2 && canProceedToStep3) {
                                            dispatch(markStepCompleted(2));
                                            dispatch(nextStep());
                                        }
                                    }}
                                    disabled={
                                        (currentStep === 1 && !canProceedToStep2) ||
                                        (currentStep === 2 && !canProceedToStep3)
                                    }
                                    className="flex items-center space-x-2 px-6 py-3 w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white"
                                >
                                    <span>Next Step</span>
                                    <FiChevronRight className="w-4 h-4" />
                                </Button>
                            )}

                            {currentStep === 3 && (
                                <Button
                                    onClick={() => {
                                        if (!validationLoading) {
                                            dispatch(clearAllSelections());
                                            dispatch(setCurrentStep(1));
                                        }
                                    }}
                                    disabled={validationLoading}
                                    className={cn(
                                        "flex items-center space-x-2 px-6 py-3 w-full sm:w-auto",
                                        validationLoading 
                                            ? "bg-gray-400 cursor-not-allowed opacity-60" 
                                            : "bg-blue-900 hover:bg-blue-950 cursor-pointer",
                                        "text-white transition-all duration-200"
                                    )}
                                >
                                    {validationLoading ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                            <span>Validation in Progress...</span>
                                        </>
                                    ) : (
                                        <span>Start New Validation</span>
                                    )}
                                </Button>
                            )}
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

                    {/* Right Side - Connection Configuration (30%) - COMMENTED OUT */}
                    {/* <div className="lg:col-span-3">
                        <div className="lg:mt-0">
                            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden min-h-[600px] flex flex-col">
                                <ValidationConnectionConfiguration />
                            </div>
                        </div>
                    </div> */}
                </div>
            </div>
        </div>
    );
};

export default PipelineValidationStepper;
