"use client";

import React, { useEffect } from 'react';
import { HiOutlineChartBar } from 'react-icons/hi2';
import { MdUpdate } from 'react-icons/md';
import { useSelector, useDispatch } from 'react-redux';
import { selectWeeklyChartData, setWeeklyChartData, selectPendingUploads } from '@/store/slices/tmSlice';
import { useTMWeekData } from './tmQueries';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);


const handleApiError = (error, message) => {
    if (typeof window !== 'undefined') {
        // eslint-disable-next-line no-console
        console.error(message, error);
    }
};



const WeeklyChart = () => {
    const dispatch = useDispatch();
    const pendingUploads = useSelector(selectPendingUploads);
    const { mutate, data, isLoading: apiLoading, isError: apiIsError, error: apiError } = useTMWeekData();
    const weekData = useSelector(selectWeeklyChartData);
    // Use local loading/error state from TanStack Query
    const isLoading = apiLoading;
    const isError = apiIsError;
    const error = apiError;

    useEffect(() => {
        mutate();
    }, [mutate]);

    // Auto-refresh chart every 15 seconds when there are pending uploads
    useEffect(() => {
        if (pendingUploads.length > 0) {
            const interval = setInterval(() => {
                mutate();
            }, 15000); // 15 seconds

            return () => clearInterval(interval);
        }
    }, [pendingUploads.length, mutate]);

    useEffect(() => {
        if (data) {
            dispatch(setWeeklyChartData(data));
        }
    }, [data, dispatch]);

    // No need for error/loading Redux state, handled by TanStack Query

    if (isLoading) {
        return (
            <div className="bg-white rounded-lg shadow h-96 flex flex-col justify-between">
                <div className="p-6 flex-1 flex flex-col justify-between">
                    {/* Loading Bar Chart Placeholder */}
                    <div className="h-64 flex items-end justify-between gap-4 px-4 mb-6">
                        {[...Array(7)].map((_, idx) => (
                            <div key={idx} className="flex-1 flex flex-col items-center">
                                <div className="w-full flex justify-center mb-2">
                                    <span className="text-xs text-gray-300 font-medium">&nbsp;</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-t-lg animate-pulse" style={{ height: `${40 + idx * 10}px`, minHeight: '4px' }}></div>
                                <div className="mt-2 text-xs text-gray-300 text-center max-w-full">
                                    <div className="truncate">&nbsp;</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    {/* Headings */}
                    <div className="flex items-center gap-2 mb-2">
                        <HiOutlineChartBar className="h-5 w-5 text-blue-900" />
                        <h3 className="text-lg font-semibold">Total New Files Added</h3>
                    </div>
                    <p className="text-sm text-gray-600 mb-6">Recent files added.</p>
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
        handleApiError(error, 'Failed to load weekly data');
        return (
            <div className="bg-white rounded-lg shadow h-96 flex flex-col justify-between">
                <div className="p-6 flex-1 flex flex-col justify-between">
                    {/* Error Bar Chart Placeholder */}
                    <div className="h-64 flex items-end justify-between gap-4 px-4 mb-6">
                        {[...Array(7)].map((_, idx) => (
                            <div key={idx} className="flex-1 flex flex-col items-center">
                                <div className="w-full flex justify-center mb-2">
                                    <span className="text-xs text-gray-300 font-medium">&nbsp;</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-t-lg" style={{ height: `${40 + idx * 10}px`, minHeight: '4px' }}></div>
                                <div className="mt-2 text-xs text-gray-300 text-center max-w-full">
                                    <div className="truncate">&nbsp;</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    {/* Headings */}
                    <div className="flex items-center gap-2 mb-2">
                        <HiOutlineChartBar className="h-5 w-5 text-blue-900" />
                        <h3 className="text-lg font-semibold">Total New Files Added</h3>
                    </div>
                    <p className="text-sm text-gray-600 mb-6">Recent files added.</p>
                    <div className="flex items-center justify-center h-12">
                        <div className="text-center text-gray-600">Failed to load weekly data</div>
                    </div>
                    <hr className="my-2" />
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                        <MdUpdate className="h-4 w-4" />
                        just updated
                    </div>
                </div>
            </div>
        );
    }

    // Process the backend data: {"week_data": [{day, month, year, weekday, count}]}
    const chartData = weekData?.week_data && Array.isArray(weekData.week_data)
        ? weekData.week_data.map((item) => ({
            day: `${item.weekday} ${item.day}/${item.month}`,
            value: item.count || 0,
            weekday: item.weekday,
            date: `${item.day}/${item.month}`,
        }))
        : [];

    const maxValue = Math.max(...chartData.map(d => d.value), 1);

    // Chart.js configuration to match your exact styling
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
            padding: {
                left: 0,
                right: 0,
                top: 10,
                bottom: 0
            }
        },
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                backgroundColor: '#000000',
                titleColor: '#ffffff',
                bodyColor: '#ffffff',
                borderColor: '#000000',
                borderWidth: 1,
                cornerRadius: 8,
                displayColors: false,
                callbacks: {
                    title: function (context) {
                        const dataIndex = context[0].dataIndex;
                        return `${chartData[dataIndex].weekday} ${chartData[dataIndex].date}`;
                    },
                    label: function (context) {
                        return `Files: ${context.parsed.y}`;
                    }
                }
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                grace: '5%', // Add 5% padding above the highest value
                ticks: {
                    precision: 0, // Only show whole numbers
                    maxTicksLimit: 6, // Limit to maximum 6 ticks for clean appearance
                    color: '#ffffff',
                    font: {
                        size: 16,
                        weight: 'bold',
                    },
                },
                grid: {
                    color: 'rgba(147, 197, 253, 0.3)', // blue-300 with opacity
                    borderColor: 'transparent',
                },
                border: {
                    display: false,
                }
            },
            x: {
                ticks: {
                    color: '#ffffff',
                    font: {
                        size: 14,
                        weight: '500',
                    },
                    maxRotation: 45, // Allow 45 degree rotation when needed
                    minRotation: 0,  // Start with horizontal labels
                    callback: function (value, index, values) {
                        // Truncate long labels and add rotation when there are many items
                        const label = this.getLabelForValue(value);
                        if (values.length > 5 && label.length > 10) {
                            return label.substring(0, 10) + '...';
                        }
                        return label;
                    }
                },
                grid: {
                    color: 'rgba(147, 197, 253, 0.3)', // blue-300 with opacity
                    borderColor: 'transparent',
                },
                border: {
                    display: false,
                }
            },
        },
    };

    const chartJsData = {
        labels: chartData.map(item => `${item.weekday} ${item.date}`),
        datasets: [
            {
                data: chartData.map(item => item.value),
                backgroundColor: '#ffffff',
                borderRadius: 4,
                borderSkipped: false,
                barThickness: 8,
                maxBarThickness: 8,
            },
        ],
    };

    return (
        <div className="bg-white rounded-lg shadow h-96 flex flex-col">
            <div className="p-6 flex-1 flex flex-col">
                {/* Bar Chart with Chart.js - exactly like second image */}
                <div className="bg-gradient-to-br from-blue-800 via-blue-900 to-blue-900 rounded-xl p-4 mb-6 relative overflow-hidden h-48">
                    <Bar data={chartJsData} options={chartOptions} />
                </div>

                {/* Headings below chart - exactly like in image */}
                <div className="flex items-center gap-2 mb-2">
                    <HiOutlineChartBar className="h-5 w-5 text-blue-900" />
                    <h3 className="text-lg font-semibold text-gray-800">Total New Files Added</h3>
                </div>
                <p className="text-sm text-gray-500 mb-6">Recent files added.</p>
                <hr className="my-2 border-gray-300" />
                <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                    <MdUpdate className="h-4 w-4" />
                    just updated
                </div>
            </div>
        </div>
    );
};

export default WeeklyChart;