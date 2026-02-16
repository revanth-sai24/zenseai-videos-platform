"use client";
 
import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
    HiOutlineExclamationTriangle,
    HiOutlineCheckCircle
} from 'react-icons/hi2';
import { IoMdHourglass } from "react-icons/io";
import { LiaFileSolid } from "react-icons/lia";
 
import { useKCFileStatistics, useKCAllUploadedFiles } from './kcQueries';
import { selectPendingUploads } from '@/store/slices/kcSlice';
import useSharedFileData from '@/hooks/useSharedFileData';
 
 
const handleApiError = (error, message) => {
    // Simple error handler, can be replaced with toast/notification
    if (typeof window !== 'undefined') {
        // eslint-disable-next-line no-console
        console.error(message, error);
    }
};
 
const StatisticsDashboard = () => {
    const pendingUploads = useSelector(selectPendingUploads);
    const [lastPendingTime, setLastPendingTime] = useState(null);
    const [lastActivityTime, setLastActivityTime] = useState(Date.now());
   
    // Track when pending uploads change
    useEffect(() => {
        if (pendingUploads.length > 0) {
            setLastPendingTime(Date.now());
            setLastActivityTime(Date.now());
        }
    }, [pendingUploads.length]);
   
    // Check if there was recent activity (within last 2 minutes) - similar to RecentUploadsTable
    const hasRecentActivity = (Date.now() - lastActivityTime) < (2 * 60 * 1000);
   
    // Use shared data hook for better synchronization
    const { statistics, files: filesData } = useSharedFileData({
        useFileStatistics: useKCFileStatistics,
        useAllUploadedFiles: useKCAllUploadedFiles,
        pendingUploads,
        hasRecentActivity,
        lastPendingTime,
        onDataUpdate: (type, data) => {
            // Update activity time when data changes
            if (data && data.length !== undefined) {
                setLastActivityTime(Date.now());
            }
        }
    });

    const { data: stats, isLoading, error } = statistics;
    const { data: files = [] } = filesData;
   
    // Update last activity time when files data changes (indicating new uploads/processing)
    useEffect(() => {
        if (files && files.length > 0) {
            setLastActivityTime(Date.now());
        }
    }, [files?.length]);
 
    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
                        <div className="flex items-center justify-between mb-4">
                            <div className="h-4 bg-gray-200 rounded w-24"></div>
                            <div className="h-6 w-6 bg-gray-200 rounded"></div>
                        </div>
                        <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-20"></div>
                    </div>
                ))}
            </div>
        );
    }
 
    if (error) {
        handleApiError(error, 'Failed to load statistics');
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <div className="col-span-full bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-center h-32">
                        <div className="text-center">
                            <HiOutlineExclamationTriangle className="h-8 w-8 text-red-500 mx-auto mb-2" />
                            <p className="text-sm text-gray-600">Failed to load statistics</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
 
    const totalFiles = stats?.total_files || 0;
    const successfulFiles = stats?.successful_files || 0;
    const pendingFiles = stats?.pending_files || 0;
    const failedFiles = stats?.failed_files || 0;
 
    // Count pending files - prioritize pending uploads for real-time feedback
    const pendingUploadsCount = pendingUploads.filter(upload =>
        upload.status !== 'successful' && upload.status !== 'failed'
    ).length;
   
    // Count database pending files
    const dbPendingFiles = files?.filter(file =>
        file.status?.toLowerCase() === 'pending' ||
        file.status?.toLowerCase() === 'processing'
    ).length || 0;
   
    // Show the most accurate pending count
    const actualPendingFiles = Math.max(pendingUploadsCount, dbPendingFiles);
 
    // Use totalFiles from database as authoritative count - no double counting
    const actualTotalFiles = totalFiles;
 
    const statisticsCards = [
        {
            title: "Total Files",
            value: actualTotalFiles,
            description: `${successfulFiles} Success Rate`,
            icon: LiaFileSolid,
            color: "text-blue-900",
            iconBg: "bg-blue-100",
        },
        {
            title: "Pending Files",
            value: actualPendingFiles,
            description: pendingUploadsCount > 0 ? `${pendingUploadsCount} processing` : `${actualPendingFiles} pending`,
            icon: IoMdHourglass,
            color: "text-orange-500",
            iconBg: "bg-orange-100",
        },
        {
            title: "Failed Files",
            value: failedFiles,
            description: `${failedFiles} Failed`,
            icon: HiOutlineExclamationTriangle,
            color: "text-red-500",
            iconBg: "bg-red-100",
        },
        {
            title: "Successful Files",
            value: successfulFiles,
            description: `${successfulFiles} Successful`,
            icon: HiOutlineCheckCircle,
            color: "text-green-500",
            iconBg: "bg-green-100",
        }
    ];
 
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {statisticsCards.map((stat, index) => {
                const IconComponent = stat.icon;
                return (
                    <div
                        key={index}
                        className="rounded-2xl bg-white shadow-lg flex flex-col justify-between min-h-[150px]"
                    >
                        <div className="flex items-center px-6 pt-6 pb-2">
                            <div className={`flex items-center justify-center h-12 w-12 rounded-xl ${stat.iconBg} ${stat.color} shadow-lg`}>
                                <IconComponent className="h-7 w-7" />
                            </div>
                            <div className="ml-auto text-right pr-2 flex-1 flex flex-col items-end">
                                <h3 className="text-sm font-semibold text-gray-800 pr-2" style={{ minWidth: '7.5rem' }}>{stat.title}</h3>
                                <div className={`text-2xl font-bold mt-1 text-gray-900 `}>{stat.value}</div>
                            </div>
                        </div>
                        <div className="px-6 pb-4 pt-2 border-t border-gray-200">
                            <span className="text-sm font-medium text-gray-800">
                                {/* Split description into value and label for coloring */}
                                <span className={`${stat.color}`}>{stat.value}</span>
                                {` ${stat.description.replace(/^\d+\s?/, '')}`}
                            </span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
 
export default StatisticsDashboard;