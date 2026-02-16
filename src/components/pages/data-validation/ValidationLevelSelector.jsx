"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiSettings, FiZap, FiActivity, FiShield, FiInfo } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

const ValidationLevelSelector = ({ value, onChange, className }) => {
    const validationLevels = [
        {
            value: 'quick',
            label: 'Quick',
            icon: FiZap,
            color: 'blue',
            description: 'Fast metadata-only validation',
            details: [
                'Row count check',
                'Schema validation',
                'Column matching (3 samples)',
            ],
            duration: '< 1 minute',
            useCase: 'Development & quick checks'
        },
        {
            value: 'standard',
            label: 'Standard',
            icon: FiActivity,
            color: 'green',
            description: 'Balanced validation with sampling',
            details: [
                'All Quick checks',
                'Aggregate comparison (SUM, AVG, MIN, MAX)',
                'Statistical comparison (NULL, distinct counts)',
                'Sample 10K rows',
            ],
            duration: '2-5 minutes',
            useCase: 'CI/CD pipelines & regular checks'
        },
        {
            value: 'comprehensive',
            label: 'Comprehensive',
            icon: FiShield,
            color: 'purple',
            description: 'Full data integrity validation',
            details: [
                'All Standard checks',
                'Hash validation of ALL rows (batched)',
                'Sample 50K rows',
                '100% data integrity guarantee',
            ],
            duration: '10-30 minutes',
            useCase: 'Production deployments & critical data'
        }
    ];

    const selectedLevel = validationLevels.find(level => level.value === value) || validationLevels[1];
    const Icon = selectedLevel.icon;

    return (
        <div className={cn("space-y-4", className)}>
            <div className="flex items-center gap-2 mb-2">
                <FiSettings className="w-5 h-5 text-gray-600" />
                <h3 className="text-lg font-semibold text-gray-900">Validation Level</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {validationLevels.map((level) => {
                    const LevelIcon = level.icon;
                    const isSelected = value === level.value;
                    
                    return (
                        <motion.div
                            key={level.value}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onChange(level.value)}
                            className={cn(
                                "relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-200",
                                isSelected
                                    ? `border-${level.color}-500 bg-${level.color}-50 shadow-md`
                                    : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
                            )}
                        >
                            {isSelected && (
                                <div className={cn(
                                    "absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center",
                                    `bg-${level.color}-500 text-white`
                                )}>
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                </div>
                            )}
                            
                            <div className="flex items-start gap-3">
                                <div className={cn(
                                    "p-2 rounded-lg",
                                    isSelected ? `bg-${level.color}-100` : "bg-gray-100"
                                )}>
                                    <LevelIcon className={cn(
                                        "w-5 h-5",
                                        isSelected ? `text-${level.color}-600` : "text-gray-600"
                                    )} />
                                </div>
                                
                                <div className="flex-1">
                                    <h4 className="font-semibold text-gray-900 mb-1">{level.label}</h4>
                                    <p className="text-sm text-gray-600 mb-2">{level.description}</p>
                                    
                                    <div className="space-y-1 mb-3">
                                        {level.details.map((detail, idx) => (
                                            <div key={idx} className="flex items-start gap-2 text-xs text-gray-600">
                                                <span className="text-green-500 mt-0.5">✓</span>
                                                <span>{detail}</span>
                                            </div>
                                        ))}
                                    </div>
                                    
                                    <div className="flex flex-wrap gap-2">
                                        <Badge variant="outline" className="text-xs">
                                            ⏱️ {level.duration}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                            
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <button className="absolute bottom-2 right-2 p-1 text-gray-400 hover:text-gray-600">
                                            <FiInfo className="w-4 h-4" />
                                        </button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p className="text-sm font-medium mb-1">Best for:</p>
                                        <p className="text-sm">{level.useCase}</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </motion.div>
                    );
                })}
            </div>

            {/* Selected Level Summary */}
            <div className={cn(
                "p-4 rounded-lg border",
                `border-${selectedLevel.color}-200 bg-${selectedLevel.color}-50`
            )}>
                <div className="flex items-center gap-2 mb-2">
                    <Icon className={`w-5 h-5 text-${selectedLevel.color}-600`} />
                    <span className="font-semibold text-gray-900">
                        Selected: {selectedLevel.label} Validation
                    </span>
                </div>
                <p className="text-sm text-gray-700">
                    {selectedLevel.useCase}
                </p>
            </div>
        </div>
    );
};

export default ValidationLevelSelector;
