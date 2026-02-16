import React from "react";
import { HiOutlineLink } from "react-icons/hi";
import AccordionSection from "./AccordionSection";
import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";

const CrossSourceMatching = ({ crossSourceMatching = {}, isOpen, onToggle }) => (
  <AccordionSection
    title="Cross-Source Matching"
    icon={<HiOutlineLink className="w-5 h-5" />}
    isOpen={isOpen}
    onToggle={onToggle}
  >
    {crossSourceMatching && typeof crossSourceMatching === 'object' && Object.keys(crossSourceMatching).length > 0 ? (
      <div className="space-y-6">
        {crossSourceMatching.matches && Array.isArray(crossSourceMatching.matches) && (
          <div className="overflow-x-auto">
            <table className={`min-w-full divide-y ${theme.tableDivider} rounded-lg overflow-hidden`}>
              <thead className={theme.tableHeader}>
                <tr>
                  <th className={`px-6 py-3 text-left text-xs font-medium ${theme.tableHeaderText} uppercase tracking-wider`}>Source 1</th>
                  <th className={`px-6 py-3 text-left text-xs font-medium ${theme.tableHeaderText} uppercase tracking-wider`}>Source 2</th>
                  <th className={`px-6 py-3 text-left text-xs font-medium ${theme.tableHeaderText} uppercase tracking-wider`}>Match Score</th>
                  <th className={`px-6 py-3 text-left text-xs font-medium ${theme.tableHeaderText} uppercase tracking-wider`}>Matching Fields</th>
                  <th className={`px-6 py-3 text-left text-xs font-medium ${theme.tableHeaderText} uppercase tracking-wider`}>Status</th>
                </tr>
              </thead>
              <tbody className={`${theme.tableBody} divide-y ${theme.tableDivider}`}>
                {crossSourceMatching.matches.map((match, i) => (
                  <tr key={i} className={theme.tableRowHover}>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${theme.tableBodyText}`}>{match.source1}</td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${theme.tableBodyText}`}>{match.source2}</td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${theme.tableBodyText}`}>{match.matchScore}</td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${theme.tableBodyText}`}>{match.matchingFields}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        match.status === 'Confirmed' 
                          ? theme.statusSuccess
                          : match.status === 'Pending'
                            ? theme.statusWarning
                            : theme.statusError
                      }`}>
                        {match.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        
        {crossSourceMatching.summary && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className={`${theme.cardBackground} rounded-lg p-4 border ${theme.cardBorder} ${theme.shadowSm}`}>
              <div className={`text-sm font-medium ${theme.textSecondary} mb-2`}>Total Matches</div>
              <div className={`text-2xl font-bold ${theme.textPrimary}`}>{crossSourceMatching.summary.totalMatches}</div>
            </div>
            <div className={`${theme.cardBackground} rounded-lg p-4 border ${theme.cardBorder} ${theme.shadowSm}`}>
              <div className={`text-sm font-medium ${theme.textSecondary} mb-2`}>Confirmed</div>
              <div className="text-2xl font-bold text-green-600">{crossSourceMatching.summary.confirmed}</div>
            </div>
            <div className={`${theme.cardBackground} rounded-lg p-4 border ${theme.cardBorder} ${theme.shadowSm}`}>
              <div className={`text-sm font-medium ${theme.textSecondary} mb-2`}>Pending</div>
              <div className="text-2xl font-bold text-yellow-600">{crossSourceMatching.summary.pending}</div>
            </div>
            <div className={`${theme.cardBackground} rounded-lg p-4 border ${theme.cardBorder} ${theme.shadowSm}`}>
              <div className={`text-sm font-medium ${theme.textSecondary} mb-2`}>Rejected</div>
              <div className="text-2xl font-bold text-red-600">{crossSourceMatching.summary.rejected}</div>
            </div>
          </div>
        )}
      </div>
    ) : (
      <div className={`text-center py-8 ${theme.textMuted}`}>
        No cross-source matching data available
      </div>
    )}
  </AccordionSection>
);

export default CrossSourceMatching;