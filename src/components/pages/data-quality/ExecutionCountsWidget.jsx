"use client";

import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  fetchRuleExecutionCounts,
  selectExecutionCounts,
  selectExecutionCountsLoading,
  selectExecutionCountsError,
} from "../../../store/slices/businessRulesSlice";
import {
  Activity,
  BarChart3,
  Calendar,
  Clock,
  Database,
  Loader2,
  RefreshCw,
  TrendingUp,
  Users,
  Zap,
  CheckCircle2,
  XCircle,
  PlayCircle,
  Target,
} from "lucide-react";

const ExecutionCountsWidget = ({ selectedDataset }) => {
  const dispatch = useDispatch();
  const executionCounts = useSelector(selectExecutionCounts);
  const loading = useSelector(selectExecutionCountsLoading);
  const error = useSelector(selectExecutionCountsError);

  const [selectedGroupBy, setSelectedGroupBy] = useState("rule");

  // Helper function to safely parse dataset information
  const getDatasetInfo = (dataset) => {
    if (!dataset || dataset === "all") {
      return null;
    }

    try {
      // If it's already an object, return it
      if (typeof dataset === 'object' && dataset !== null) {
        return dataset;
      }

      // If it's a JSON string, parse it
      if (typeof dataset === 'string' && (dataset.startsWith('{') || dataset.startsWith('['))) {
        return JSON.parse(dataset);
      }

      // If it's a simple string (like "BFSI|PostgreSQL"), parse it
      if (typeof dataset === 'string' && dataset.includes('|')) {
        const [dataset_name, connection_name] = dataset.split('|');
        return {
          dataset_name: dataset_name?.trim(),
          connection_name: connection_name?.trim()
        };
      }

      // If it's just a dataset name string
      if (typeof dataset === 'string') {
        return {
          dataset_name: dataset.trim(),
          connection_name: null
        };
      }

      return null;
    } catch (error) {
      console.error('Error parsing dataset:', error, 'Dataset value:', dataset);
      return null;
    }
  };

  useEffect(() => {
    const params = {
      group_by: selectedGroupBy,
    };

    const datasetInfo = getDatasetInfo(selectedDataset);
    if (datasetInfo?.dataset_name) {
      params.dataset_name = datasetInfo.dataset_name;
    }

    dispatch(fetchRuleExecutionCounts(params));
  }, [dispatch, selectedDataset, selectedGroupBy]);

  const handleRefresh = () => {
    const params = {
      group_by: selectedGroupBy,
    };

    const datasetInfo = getDatasetInfo(selectedDataset);
    if (datasetInfo?.dataset_name) {
      params.dataset_name = datasetInfo.dataset_name;
    }

    dispatch(fetchRuleExecutionCounts(params));
  };

// Replace the existing formatDateTimeIST function with this corrected version:
const formatDateTimeIST = (dateString) => {
  if (!dateString) return "Never";
  
  try {
    // The timestamps from database are in format "2025-09-18T07:10:17" which are UTC
    // We need to explicitly tell JavaScript this is UTC time
    let date;
    
    if (dateString.includes('T') && !dateString.includes('Z') && !dateString.includes('+')) {
      // If it's in format "2025-09-18T07:10:17", treat it as UTC by adding 'Z'
      date = new Date(dateString + 'Z');
    } else {
      // If it already has timezone info, use as is
      date = new Date(dateString);
    }
    
    if (isNaN(date.getTime())) {
      return "Invalid date";
    }
    
    // Convert UTC to IST and format
    return date.toLocaleString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata' // Convert to India timezone
    });
  } catch (error) {
    console.error('Error formatting date for IST:', error, 'Date string:', dateString);
    return "Invalid date";
  }
};

const formatFullDateTimeIST = (dateString) => {
  if (!dateString) return "Never executed";
  
  try {
    // Handle UTC timestamps from database
    let date;
    
    if (dateString.includes('T') && !dateString.includes('Z') && !dateString.includes('+')) {
      // If it's in format "2025-09-18T07:10:17", treat it as UTC by adding 'Z'
      date = new Date(dateString + 'Z');
    } else {
      // If it already has timezone info, use as is
      date = new Date(dateString);
    }
    
    if (isNaN(date.getTime())) {
      return "Invalid date";
    }
    
    return date.toLocaleString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
      timeZoneName: 'short' // Will show "IST"
    });
  } catch (error) {
    console.error('Error formatting full date for IST:', error, 'Date string:', dateString);
    return "Invalid date";
  }
};

  const getSummaryCards = () => {
    if (!executionCounts?.execution_summary) return [];

    const summary = executionCounts.execution_summary;

    return [
      {
        title: "Total Executions",
        value: summary.total_executions?.toLocaleString() || "0",
        change: `${summary.unique_rules_executed || 0} rules`,
        icon: <Activity className="w-5 h-5" />,
        color: "bg-blue-900",
        bgColor: "bg-blue-50",
        textColor: "text-blue-950",
      },
      {
        title: "Success Rate",
        value: `${summary.success_rate || 0}%`,
        change: `${summary.successful_executions || 0} completed`,
        icon: <CheckCircle2 className="w-5 h-5" />,
        color: "bg-emerald-500",
        bgColor: "bg-emerald-50",
        textColor: "text-emerald-700",
      },
      {
        title: "Failed Executions",
        value: summary.failed_executions?.toLocaleString() || "0",
        change: `${(
          (summary.failed_executions / summary.total_executions) *
          100
        ).toFixed(1)}% failure rate`,
        icon: <XCircle className="w-5 h-5" />,
        color: "bg-red-500",
        bgColor: "bg-red-50",
        textColor: "text-red-700",
      },
      {
        title: "Last Execution",
        value: formatDateTimeIST(summary.last_execution_time),
        change: formatFullDateTimeIST(summary.last_execution_time),
        icon: <Clock className="w-5 h-5" />,
        color: "bg-purple-500",
        bgColor: "bg-purple-50",
        textColor: "text-purple-700",
      },
    ];
  };

  const renderExecutionCounts = () => {
    if (!executionCounts?.execution_counts) return null;

    const counts = executionCounts.execution_counts;

    if (selectedGroupBy === "rule") {
      return (
        <div className="space-y-3">
          {counts.slice(0, 10).map((rule, index) => (
            <div
              key={rule.rule_id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-900 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 truncate max-w-xs">
                      {rule.rule_name}
                    </h4>
                    <p className="text-sm text-gray-600">{rule.dataset_name}</p>
                    {/* NEW: Last execution info */}
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span 
                        className="text-xs text-gray-500"
                        title={formatFullDateTimeIST(rule.last_executed)}
                      >
                        Last: {formatDateTimeIST(rule.last_executed)}
                      </span>
                      {rule.last_successful_execution && (
                        <span 
                          className="text-xs text-emerald-600"
                          title={`Last successful: ${formatFullDateTimeIST(rule.last_successful_execution)}`}
                        >
                          ✓ {formatDateTimeIST(rule.last_successful_execution)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">
                    {rule.execution_count}
                  </div>
                  <div className="text-sm text-gray-500">executions</div>
                  {rule.execution_days && (
                    <div className="text-xs text-gray-400">
                      {rule.execution_days} days
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <div
                    className={`text-sm font-medium ${
                      rule.success_rate >= 90
                        ? "text-emerald-600"
                        : rule.success_rate >= 70
                        ? "text-amber-600"
                        : "text-red-600"
                    }`}
                  >
                    {rule.success_rate}%
                  </div>
                  <div className="text-xs text-gray-500">success</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">
                    {rule.total_affected_rows?.toLocaleString() || 0}
                  </div>
                  <div className="text-xs text-gray-500">rows</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (selectedGroupBy === "dataset") {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {counts.map((dataset) => (
            <div
              key={dataset.dataset_name}
              className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-gray-900 truncate">
                  {dataset.dataset_name}
                </h4>
                <div className="text-right">
                  <div className="text-lg font-bold text-blue-900">
                    {dataset.execution_count}
                  </div>
                  <div className="text-xs text-gray-500">executions</div>
                </div>
              </div>
              
              {/* NEW: Last execution info for dataset */}
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-3 h-3 text-gray-400" />
                <span 
                  className="text-xs text-gray-500"
                  title={formatFullDateTimeIST(dataset.last_executed)}
                >
                  Last: {formatDateTimeIST(dataset.last_executed)}
                </span>
                {dataset.last_successful_execution && (
                  <span 
                    className="text-xs text-emerald-600"
                    title={`Last successful: ${formatFullDateTimeIST(dataset.last_successful_execution)}`}
                  >
                    ✓ {formatDateTimeIST(dataset.last_successful_execution)}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-gray-500">Rules</div>
                  <div className="font-medium">{dataset.unique_rules}</div>
                </div>
                <div>
                  <div className="text-gray-500">Success</div>
                  <div
                    className={`font-medium ${
                      dataset.success_rate >= 90
                        ? "text-emerald-600"
                        : dataset.success_rate >= 70
                        ? "text-amber-600"
                        : "text-red-600"
                    }`}
                  >
                    {dataset.success_rate}%
                  </div>
                </div>
                <div>
                  <div className="text-gray-500">Rows</div>
                  <div className="font-medium">
                    {dataset.total_affected_rows?.toLocaleString() || 0}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (selectedGroupBy === "date") {
      return (
        <div className="space-y-2">
          {counts.slice(0, 15).map((day) => (
            <div
              key={day.date}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="font-medium text-gray-900">{day.date}</span>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <div className="text-sm font-bold text-blue-900">
                    {day.execution_count}
                  </div>
                  <div className="text-xs text-gray-500">executions</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">
                    {day.unique_rules}
                  </div>
                  <div className="text-xs text-gray-500">rules</div>
                </div>
                <div className="text-right">
                  <div
                    className={`text-sm font-medium ${
                      day.success_rate >= 90
                        ? "text-emerald-600"
                        : day.success_rate >= 70
                        ? "text-amber-600"
                        : "text-red-600"
                    }`}
                  >
                    {day.success_rate}%
                  </div>
                  <div className="text-xs text-gray-500">success</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (selectedGroupBy === "status") {
      const statusIcons = {
        completed: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
        failed: <XCircle className="w-5 h-5 text-red-500" />,
        started: <PlayCircle className="w-5 h-5 text-amber-500" />,
      };

      return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {counts.map((status) => (
            <div
              key={status.status}
              className="p-4 bg-gray-50 rounded-lg text-center"
            >
              <div className="flex justify-center mb-2">
                {statusIcons[status.status] || (
                  <Target className="w-5 h-5 text-gray-400" />
                )}
              </div>
              <h4 className="font-semibold text-gray-900 capitalize mb-1">
                {status.status}
              </h4>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {status.execution_count}
              </div>
              <div className="text-sm text-gray-600">
                {status.unique_rules} rules
              </div>
              <div className="text-sm text-gray-600">
                {status.unique_datasets} datasets
              </div>
              {/* NEW: Last execution info for status */}
              <div className="flex items-center justify-center gap-1 mt-2">
                <Clock className="w-3 h-3 text-gray-400" />
                <span 
                  className="text-xs text-gray-500"
                  title={formatFullDateTimeIST(status.last_execution)}
                >
                  {formatDateTimeIST(status.last_execution)}
                </span>
              </div>
            </div>
          ))}
        </div>
      );
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center gap-3">
            <Loader2 className="w-6 h-6 text-blue-900 animate-spin" />
            <span className="text-gray-600">Loading executions...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="text-center text-red-600">
          <XCircle className="w-8 h-8 mx-auto mb-2" />
          <p>Error loading execution counts: {error}</p>
          <button
            onClick={handleRefresh}
            className="mt-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const summaryCards = getSummaryCards();

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {summaryCards.map((card, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-lg border border-gray-100 p-4"
          >
            <div
              className={`inline-flex items-center justify-center w-10 h-10 ${card.bgColor} rounded-lg mb-3`}
            >
              <div className={card.color + " text-white"}>{card.icon}</div>
            </div>
            <h3 className="text-sm font-medium text-gray-600 mb-1">
              {card.title}
            </h3>
            <div className="flex items-baseline justify-between">
              <div className="text-2xl font-bold text-gray-900">
                {card.value}
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1" title={card.change}>
              {card.change.length > 25 ? `${card.change.substring(0, 25)}...` : card.change}
            </p>
          </div>
        ))}
      </div>

      {/* Main Execution Counts Widget */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-900 rounded-lg">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Rule Execution Counts
                </h3>
                <p className="text-sm text-gray-600">
                  {getDatasetInfo(selectedDataset)?.dataset_name 
                    ? `Dataset: ${getDatasetInfo(selectedDataset).dataset_name}` 
                    : "All datasets"} • Grouped by {selectedGroupBy}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Group By Selector */}
              <select
                value={selectedGroupBy}
                onChange={(e) => setSelectedGroupBy(e.target.value)}
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-blue-900 focus:border-transparent"
              >
                <option value="rule">By Rule</option>
                <option value="dataset">By Dataset</option>
                <option value="date">By Date</option>
                <option value="status">By Status</option>
              </select>

              {/* Refresh Button */}
              <button
                onClick={handleRefresh}
                className="flex items-center gap-2 px-3 py-2 bg-blue-900 text-white rounded-lg hover:bg-blue-950 transition-colors"
                disabled={loading}
              >
                <RefreshCw
                  className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                />
                <span className="text-sm">Refresh</span>
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          {executionCounts?.execution_counts?.length > 0 ? (
            renderExecutionCounts()
          ) : (
            <div className="text-center py-12">
              <Database className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">
                No Execution Data
              </h4>
              <p className="text-gray-600">
                No rule executions found for the selected filters.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExecutionCountsWidget;