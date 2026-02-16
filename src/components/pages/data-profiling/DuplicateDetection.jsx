import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";
import React from "react";
import { HiOutlineDuplicate } from "react-icons/hi";
import AccordionSection from "./AccordionSection";
import MetricCard from "./MetricCard";

const DuplicateDetection = ({ duplicateDetection = {}, isOpen, onToggle }) => (
  <AccordionSection
    title="Duplicate Detection"
    icon={<HiOutlineDuplicate className="w-5 h-5" />}
    isOpen={isOpen}
    onToggle={onToggle}
  >
    {duplicateDetection && typeof duplicateDetection === 'object' && Object.keys(duplicateDetection).length > 0 ? (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MetricCard
            label="Total Records"
            value={duplicateDetection.totalRecords || 0}
          />
          <MetricCard
            label="Duplicate Records"
            value={duplicateDetection.duplicateRecords || 0}
            className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
          />
          <MetricCard
            label="Duplicate Percentage"
            value={`${duplicateDetection.duplicatePercentage || 0}%`}
            className="bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800"
          />
        </div>
        
        {duplicateDetection.duplicateGroups && Array.isArray(duplicateDetection.duplicateGroups) && duplicateDetection.duplicateGroups.length > 0 && (
          <div className="overflow-x-auto">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Duplicate Groups</h4>
            <table className="min-w-full divide-y divide-gray-200 rounded-lg overflow-hidden bg-white">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Group ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Record Count</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Match Fields</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Confidence</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {duplicateDetection.duplicateGroups.map((group, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{group.groupId}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{group.recordCount}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{group.matchFields}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{group.confidence}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        
        {/* Show raw data information if available */}
        {duplicateDetection.raw && (
          <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg">
            <h5 className="text-sm font-medium text-gray-900 mb-2">Detection Details</h5>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
              <div>
                <span className="text-gray-600">Exact Duplicates:</span>
                <span className="ml-1 font-medium text-gray-900">{Array.isArray(duplicateDetection.raw.exact_duplicates) ? duplicateDetection.raw.exact_duplicates.length : 0}</span>
              </div>
              <div>
                <span className="text-gray-600">Fuzzy Duplicates:</span>
                <span className="ml-1 font-medium text-gray-900">{Array.isArray(duplicateDetection.raw.fuzzy_duplicates) ? duplicateDetection.raw.fuzzy_duplicates.length : 0}</span>
              </div>
              <div>
                <span className="text-gray-600">Both Types:</span>
                <span className="ml-1 font-medium text-gray-900">{Array.isArray(duplicateDetection.raw.both) ? duplicateDetection.raw.both.length : 0}</span>
              </div>
              <div>
                <span className="text-gray-600">Total:</span>
                <span className="ml-1 font-medium text-gray-900">{Array.isArray(duplicateDetection.raw.total_duplicates) ? duplicateDetection.raw.total_duplicates.length : 0}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    ) : (duplicateDetection.duplicateRecords === 0 || duplicateDetection.totalRecords === 0) ? (
      <div className="text-center py-8">
        <div className="text-3xl font-bold text-green-600 mb-2">
          0
        </div>
        <div className="text-gray-600">
          No duplicate records found
        </div>
      </div>
    ) : (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        No duplicate detection data available
      </div>
    )}
  </AccordionSection>
);

export default DuplicateDetection;