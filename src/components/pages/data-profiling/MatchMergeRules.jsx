import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";
import React from "react";
import { HiOutlineLink } from "react-icons/hi";
import AccordionSection from "./AccordionSection";

const MatchMergeRules = ({ matchMergeRules = [], isOpen, onToggle }) => (
  <AccordionSection
    title="Match & Merge Rules"
    icon={<HiOutlineLink className="w-5 h-5" />}
    isOpen={isOpen}
    onToggle={onToggle}
  >
    {matchMergeRules && Array.isArray(matchMergeRules) && matchMergeRules.length > 0 ? (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg bg-white">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Rule ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Column</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Match Type</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Threshold</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {matchMergeRules.map((rule, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-200">{rule.ruleId}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200">{rule.column}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200">{rule.matchType}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200">{rule.threshold}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{rule.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <div className="text-center py-8 text-gray-500">
        No match & merge rules data available
      </div>
    )}
  </AccordionSection>
);

export default MatchMergeRules;