"use client";


import { HiOutlineChartPie } from 'react-icons/hi2';
import { MdUpdate } from 'react-icons/md';
import { useKCGraphData, useKCFileStatistics } from './kcQueries';
import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
    selectDistributionChartData,
    setDistributionChartData
} from '@/store/slices/kcSlice';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const handleApiError = (error, message) => {
    if (typeof window !== 'undefined') {
        // eslint-disable-next-line no-console
        console.error(message, error);
    }
};

const PIE_GREEN = 'rgb(34, 197, 94)';  // Brighter green
const PIE_BLUE = 'rgb(59, 130, 246)';   // Bright blue
const PIE_ORANGE = 'rgb(249, 115, 22)';
const PIE_PURPLE = '#8B5CF6';
const PIE_RED = 'rgb(239, 68, 68)';

// Color mapping for different sources
const getSourceColor = (sourceName, index) => {
    const colorMap = {
        'github': PIE_GREEN,
        'database': PIE_PURPLE,
        'Database': PIE_PURPLE,
        'file': PIE_ORANGE,
        'api': PIE_PURPLE,
        'default': PIE_RED
    };
    
    const normalizedSource = sourceName?.toLowerCase() || '';
    return colorMap[normalizedSource] || colorMap[sourceName] || [PIE_GREEN, PIE_BLUE, PIE_ORANGE, PIE_PURPLE, PIE_RED][index % 5];
};

const DistributionChart = () => {
    const dispatch = useDispatch();
    // Enable polling for real-time updates (every 3 seconds)
    const { mutate, data, isLoading: apiLoading, isError: apiIsError, error: apiError } = useKCGraphData();
    // Get statistics data for accurate total count
    const { data: stats, refetch: refetchStats } = useKCFileStatistics({
        staleTime: 2000,
        refetchInterval: 3000 // Poll every 3 seconds for real-time updates
    });
    const graphData = useSelector(selectDistributionChartData);
    // Use TanStack Query's loading/error state
    const isLoading = apiLoading;
    const isError = apiIsError;
    const error = apiError;

    // Poll for graph data every 3 seconds for real-time chart updates
    useEffect(() => {
        const interval = setInterval(() => {
            mutate();
        }, 3000);
        mutate(); // Always fetch on mount
        return () => clearInterval(interval);
    }, []);

    // Add polling for real-time statistics updates
    useEffect(() => {
        const interval = setInterval(() => {
            if (refetchStats) {
                refetchStats();
            }
        }, 3000); // Poll every 3 seconds for real-time updates
        return () => clearInterval(interval);
    }, [refetchStats]);

    useEffect(() => {
        if (data) {
            dispatch(setDistributionChartData(data));
        }
    }, [data, dispatch]);

    // No need for error/loading Redux state, handled by TanStack Query

    if (isLoading) {
        return (
            <div className="bg-white rounded-lg shadow h-96 flex flex-col">
                <div className="p-6 flex-1 flex flex-col">
                    {/* Pie Chart Placeholder at Top */}
                    <div className="flex items-center justify-start mb-6">
                        <div className="w-48 h-48 bg-gray-200 rounded-full animate-pulse mr-8"></div>
                        <div className="space-y-3 flex-1">
                            <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
                            <div className="h-4 bg-gray-200 rounded animate-pulse w-32"></div>
                        </div>
                    </div>
                    {/* Headings below chart */}
                    <div className="flex items-center gap-2 mb-2">
                        <HiOutlineChartPie className="h-5 w-5 text-green-600" />
                        <h3 className="text-lg font-semibold">Success Rate</h3>
                    </div>
                    <p className="text-sm text-gray-600 mb-6">Distribution of data types</p>
                    <hr className="my-2" />
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                        <MdUpdate className="h-4 w-4" />
                        just updated
                    </div>
                </div>
            </div>
        );
    }

    if (isError) {
        handleApiError(error, 'Failed to load distribution data');
        return (
            <div className="bg-white rounded-lg shadow h-96 flex flex-col">
                <div className="p-6 flex-1 flex flex-col">
                    {/* Pie Chart Placeholder at Top */}
                    <div className="flex items-center justify-start mb-6">
                        <div className="w-48 h-48 bg-gray-200 rounded-full mr-8"></div>
                        <div className="flex-1">
                            <div className="text-center text-gray-600">Failed to load distribution data</div>
                        </div>
                    </div>
                    {/* Headings below chart */}
                    <div className="flex items-center gap-2 mb-2">
                        <HiOutlineChartPie className="h-5 w-5 text-green-600" />
                        <h3 className="text-lg font-semibold">Success Rate</h3>
                    </div>
                    <p className="text-sm text-gray-600 mb-6">Distribution of data types</p>
                    <hr className="my-2" />
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                        <MdUpdate className="h-4 w-4" />
                        just updated
                    </div>
                </div>
            </div>
        );
    }

    // Process the backend data: {"success_rate": [{source_name, count}]}
    const pieData = graphData?.success_rate && Array.isArray(graphData.success_rate)
        ? graphData.success_rate.map((item, index) => ({
            name: item.source_name || 'Others',
            value: item.count || 0,
            color: getSourceColor(item.source_name, index)
        }))
        : [];

    // Use statistics data for accurate total count, fallback to pie data sum
    const total = stats?.total_files || pieData.reduce((sum, item) => sum + item.value, 0);

    // Calculate percentages for each source
    const pieDataWithPercentages = pieData.map(item => ({
        ...item,
        percentage: total > 0 ? ((item.value / total) * 100).toFixed(1) : 0
    }));

    // Chart.js Pie data
    const chartJsData = {
        labels: pieDataWithPercentages.map(item => item.name),
        datasets: [
            {
                data: pieDataWithPercentages.map(item => item.value),
                backgroundColor: pieDataWithPercentages.map(item => item.color),
                borderWidth: 0,
                borderColor: 'transparent',
            },
        ],
    };

    const chartOptions = {
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                enabled: false, // Completely disable tooltips
            },
        },
        cutout: '0%',
        maintainAspectRatio: false,
        responsive: true,
        interaction: {
            intersect: false,
            mode: 'none' // Disable all interactions
        },
        animation: {
            animateRotate: true,
            animateScale: true,
            duration: 1000,
            easing: 'easeOutCubic'
        },
        elements: {
            arc: {
                borderWidth: 0,
                borderColor: 'transparent',
            }
        },
        events: [], // Disable all events including hover
    };

    return (
        <div className="bg-white rounded-lg shadow h-96 flex flex-col">
            <div className="p-6 flex-1 flex flex-col">
                {/* Pie Chart at Top */}
                <div className="flex items-center justify-start mb-6 relative">
                    <div className="relative w-48 h-48 mr-8 z-0">
                        <Pie data={chartJsData} options={chartOptions} />
                        {/* Show total success rate */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                            <div className="text-center bg-white bg-opacity-95 rounded-full px-4 py-3 shadow-xl border border-gray-200 backdrop-blur-sm">
                                <span className="text-gray-800 font-bold text-2xl">
                                    {total > 0 ? total : '0'}
                                </span>
                                <div className="text-gray-600 text-sm mt-1 font-medium">
                                    Total Files
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Legend moved outside the relative container */}
                    {pieDataWithPercentages.length > 0 && (
                        <div className="space-y-3 flex-1">
                            {pieDataWithPercentages.map((item, index) => (
                                <div 
                                    key={index} 
                                    className="flex items-center gap-3 text-base"
                                >
                                    <div
                                        className="w-5 h-5 rounded-full flex-shrink-0 shadow-sm"
                                        style={{ backgroundColor: item.color }}
                                    ></div>
                                    <span className="text-gray-700 font-medium">
                                        {item.name}
                                    </span>
                                    <span className="text-gray-500 text-sm ml-auto font-medium">
                                        {item.value} ({item.percentage}%)
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                {/* Headings below chart */}
                <div className="flex items-center gap-2 mb-2">
                    <HiOutlineChartPie className="h-5 w-5 text-green-600" />
                    <h3 className="text-lg font-semibold">Success Rate</h3>
                </div>
                <p className="text-sm text-gray-600 mb-6">Distribution of data types</p>
                <hr className="my-2 border-gray-300" />
                <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                    <MdUpdate className="h-4 w-4" />
                    just updated
                </div>
            </div>
        </div>
    );
};

export default DistributionChart;