"use client";

import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FiDatabase,
    FiTable,
    FiZap,
    FiSave,
    FiCheckCircle,
    FiChevronRight,
    FiChevronLeft,
    FiRotateCcw
} from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
    setCurrentStep,
    nextStep,
    previousStep,
    clearAllSelections
} from '@/store/slices/historyFlowAgentSlice';

// Import step components
import HistorySourceTargetSelection from './HistorySourceTargetSelection';
import HistoryTableSelection from './HistoryTableSelection';
import HistoryMappingSuggestion from './HistoryMappingSuggestion';
import HistorySaveToTarget from './HistorySaveToTarget';
import HistoryValidation from './HistoryValidation';

const steps = [
    {
        id: 1,
        title: 'Source & Target DB',
        description: 'Select source and target databases',
        icon: FiDatabase,
        component: HistorySourceTargetSelection
    },
    {
        id: 2,
        title: 'Table Selection',
        description: 'Choose tables to migrate',
        icon: FiTable,
        component: HistoryTableSelection
    },
    {
        id: 3,
        title: 'Suggest Mapping',
        description: 'AI-powered field mapping suggestions',
        icon: FiZap,
        component: HistoryMappingSuggestion
    },
    {
        id: 4,
        title: 'Move data to Target',
        description: 'Transform and save data',
        icon: FiSave,
        component: HistorySaveToTarget
    },
    // Validation moved to Dashboard view (Action -> View). Step removed.
];

const HistoryFlowAgentStepper = () => {
    const dispatch = useDispatch();
    const { currentStep, completedSteps, selectedSource, selectedTarget, selectedSourceTable, selectedTargetTable } = useSelector(
        (state) => state.historyFlowAgent
    );

    const currentStepData = steps.find(step => step.id === currentStep);
    const CurrentStepComponent = currentStepData?.component;

    // Determine if current step can proceed
    const canProceed = () => {
        switch (currentStep) {
            case 1:
                return selectedSource && selectedTarget;
            case 2:
                return selectedSourceTable && selectedTargetTable;
            case 3:
                return true; // Mapping suggestions are optional
            case 4:
                return true; // Save operation will be handled in component
            case 5:
                return true; // Validation is final step
            default:
                return false;
        }
    };

    const handleNext = () => {
        if (canProceed()) {
            dispatch(nextStep());
        }
    };

    const handlePrevious = () => {
        dispatch(previousStep());
    };

    const handleStepClick = (stepId) => {
        // Allow navigation to completed steps or current step
        if (stepId <= currentStep || completedSteps.includes(stepId)) {
            dispatch(setCurrentStep(stepId));
        }
    };

    const handleReset = () => {
        dispatch(clearAllSelections());
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">History Flow Agent</h1>
                        <p className="text-gray-600 mt-1">Automated data migration with AI-powered mapping</p>
                    </div>
                    <Button
                        onClick={handleReset}
                        variant="outline"
                        className="flex items-center gap-2"
                    >
                        <FiRotateCcw className="w-4 h-4" />
                        Reset
                    </Button>
                </div>
            </div>

            {/* Stepper Progress */}
            <div className="bg-white border-b border-gray-200 px-6 py-6">
                <div className="flex items-center justify-between max-w-4xl mx-auto">
                    {steps.map((step, index) => {
                        const Icon = step.icon;
                        const isCompleted = completedSteps.includes(step.id);
                        const isCurrent = currentStep === step.id;
                        const isClickable = step.id <= currentStep || completedSteps.includes(step.id);

                        return (
                            <React.Fragment key={step.id}>
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className={cn(
                                        "flex flex-col items-center cursor-pointer transition-all duration-200",
                                        isClickable ? "hover:scale-105" : "cursor-not-allowed opacity-60"
                                    )}
                                    onClick={() => isClickable && handleStepClick(step.id)}
                                >
                                    <div className={cn(
                                        "w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-200",
                                        isCompleted
                                            ? "bg-green-500 border-green-500 text-white"
                                            : isCurrent
                                                ? "bg-blue-900 border-blue-900 text-white"
                                                : "bg-gray-100 border-gray-300 text-gray-400"
                                    )}>
                                        {isCompleted ? (
                                            <FiCheckCircle className="w-5 h-5" />
                                        ) : (
                                            <Icon className="w-5 h-5" />
                                        )}
                                    </div>
                                    <div className="mt-3 text-center">
                                        <h3 className={cn(
                                            "text-sm font-medium transition-colors duration-200",
                                            isCurrent ? "text-blue-900" : "text-gray-900"
                                        )}>
                                            {step.title}
                                        </h3>
                                        <p className="text-xs text-gray-500 mt-1 max-w-24">
                                            {step.description}
                                        </p>
                                    </div>
                                </motion.div>

                                {index < steps.length - 1 && (
                                    <div className={cn(
                                        "flex-1 h-0.5 mx-4 mt-[-24px] transition-colors duration-200",
                                        completedSteps.includes(step.id + 1) || currentStep > step.id
                                            ? "bg-green-500"
                                            : "bg-gray-300"
                                    )} />
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>

            {/* Step Content */}
            <div className="flex-1 p-6">
                <div className="max-w-6xl mx-auto">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            {CurrentStepComponent && <CurrentStepComponent />}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>

            {/* Navigation Footer */}
            <div className="bg-white border-t border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between max-w-6xl mx-auto">
                    <Button
                        onClick={handlePrevious}
                        disabled={currentStep === 1}
                        variant="outline"
                        className="flex items-center gap-2"
                    >
                        <FiChevronLeft className="w-4 h-4" />
                        Previous
                    </Button>

                    <div className="text-sm text-gray-500">
                        Step {currentStep} of {steps.length}
                    </div>

                    {currentStep < steps.length ? (
                        <Button
                            onClick={handleNext}
                            disabled={!canProceed()}
                            className="flex items-center gap-2 bg-blue-900 hover:bg-blue-950"
                        >
                            Next
                            <FiChevronRight className="w-4 h-4" />
                        </Button>
                    ) : (
                        <div className="w-24" /> // Spacer for alignment
                    )}
                </div>
            </div>
        </div>
    );
};

export default HistoryFlowAgentStepper;
