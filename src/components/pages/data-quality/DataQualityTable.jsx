"use client";

import React from 'react';

const DataQualityTable = ({ 
  activeMetric, 
  dqReport, 
  setActiveMetric, 
  downloadCSV 
}) => {
  if (!activeMetric || !dqReport.details[activeMetric]) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-1">
              {activeMetric} Analysis
            </h3>
            <p className="text-sm text-gray-600">
              Detailed breakdown of data quality rules and their impact
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {dqReport.details[activeMetric]?.reduce((total, row) => 
                total + (row?.rules_summary?.length || 0), 0
              )} Rules
            </span>
            <button
              onClick={() => setActiveMetric(null)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close details"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Rule Name
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Affected Rows
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Quality Score
              </th>
              <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {dqReport.details[activeMetric]?.map((row, index) => (
              <React.Fragment key={`${row.ruleName}-${index}`}>
                {row?.rules_summary?.map((rule, idx) => {
                  const qualityPercentage = rule?.percentage === 0 
                    ? 100 
                    : parseFloat(100 - rule?.percentage).toFixed(2);
                  const errorPercentage = rule?.percentage || 0;
                  const hasIssues = rule?.summary_count > 0;

                  return (
                    <tr 
                      key={`${row.ruleName}-${idx}-${index}`}
                      className={`hover:bg-gray-50 transition-colors ${
                        hasIssues ? 'bg-red-50/30' : 'bg-green-50/30'
                      }`}
                    >
                      {/* Rule Name */}
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className={`flex-shrink-0 w-2 h-2 rounded-full mr-3 ${
                            hasIssues ? 'bg-red-400' : 'bg-green-400'
                          }`}></div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {rule?.rule_name || 'Unnamed Rule'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Affected Rows */}
                      <td className="px-6 py-4">
                        <span className={`text-sm font-semibold ${
                          hasIssues ? 'text-red-600' : 'text-green-600'
                        }`}>
                          {rule?.summary_count?.toLocaleString() || 0}
                        </span>
                      </td>

                      {/* Quality Score */}
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="flex items-center text-green-600">
                              Quality: {qualityPercentage}%
                            </span>
                            <span className="flex items-center text-red-600">
                              Issues: {errorPercentage}%
                            </span>
                          </div>
                          
                          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-green-400 to-green-500 rounded-full relative">
                              <div 
                                className="absolute top-0 right-0 h-full bg-gradient-to-r from-red-400 to-red-500 rounded-full transition-all duration-300"
                                style={{ width: `${errorPercentage}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => downloadCSV(rule?.rule_name , row?.dimension)}
                          disabled={rule?.summary_count === 0}
                          className={`inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md transition-all duration-200 ${
                            rule?.summary_count === 0
                              ? 'text-gray-400 bg-gray-100 cursor-not-allowed'
                              : 'text-white bg-blue-900 hover:bg-blue-950 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-900'
                          }`}
                          title={rule?.summary_count === 0 ? 'No data to download' : 'Download affected records'}
                        >
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Export
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer with Summary */}
      <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>
            Showing {dqReport.details[activeMetric]?.reduce((total, row) => 
              total + (row?.rules_summary?.length || 0), 0
            )} rules for {activeMetric}
          </span>
          <span>
            Total affected rows: {dqReport.details[activeMetric]?.reduce((total, row) => 
              total + (row?.rules_summary?.reduce((sum, rule) => sum + (rule?.summary_count || 0), 0) || 0), 0
            ).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default DataQualityTable;