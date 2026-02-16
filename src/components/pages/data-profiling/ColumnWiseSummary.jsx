import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";
import React from "react";
import { HiOutlineClipboardList } from "react-icons/hi";
import AccordionSection from "./AccordionSection";

const ColumnWiseSummary = ({ columnWiseSummary = [], isOpen, onToggle }) => {
  // Calculate overall score for each row
  const calculateOverallScore = (row) => {
    const completeness = parseFloat(row.completeness?.replace('%', '') || '0');
    const validity = parseFloat(row.validity?.replace('%', '') || '0');
    const uniqueness = parseFloat(row.uniqueness?.replace('%', '') || '0');
    const consistency = parseFloat(row.consistency?.replace('%', '') || '0');
    
    // Weight the scores: completeness and validity are more important
    const weightedScore = (completeness * 0.3) + (validity * 0.3) + (uniqueness * 0.2) + (consistency * 0.2);
    return weightedScore.toFixed(1);
  };

  const getScoreColor = (score) => {
    const numScore = parseFloat(score);
    if (numScore >= 80) return 'text-green-600 bg-green-50';
    if (numScore >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <AccordionSection
      title="Column-wise Summary"
      icon={<HiOutlineClipboardList className="w-5 h-5" />}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      {columnWiseSummary && Array.isArray(columnWiseSummary) && columnWiseSummary.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg bg-white">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Column</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Completeness %</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Validity %</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Uniqueness %</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Consistency %</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Overall Score</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {columnWiseSummary.map((row, i) => {
                const overallScore = calculateOverallScore(row);
                const scoreColorClass = getScoreColor(overallScore);
                
                return (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-200">{row.column}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200">{row.completeness}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200">{row.validity}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200">{row.uniqueness}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200">{row.consistency}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold">
                      <span className={`px-2 py-1 rounded-full text-xs ${scoreColorClass}`}>
                        {overallScore}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          No column-wise summary data available
        </div>
      )}
    </AccordionSection>
  );
};

export default ColumnWiseSummary;
