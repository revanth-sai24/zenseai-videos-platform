import React from "react";
import { HiOutlineChartBar } from "react-icons/hi";
import AccordionSection from "./AccordionSection";
import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";

// Transform backend object to array format for rendering
function transformTopValues(topValuesPerColumn) {
  if (!topValuesPerColumn || typeof topValuesPerColumn !== "object" || Array.isArray(topValuesPerColumn)) return {};
  const result = {};
  Object.entries(topValuesPerColumn).forEach(([col, valuesObj]) => {
    result[col] = Object.entries(valuesObj).map(([value, count]) => ({
      value,
      count
    }));
  });
  return result;
}

const TopValuesPerColumn = ({ topValuesPerColumn, isOpen, onToggle }) => {
  // Transform the data for rendering
  const transformed = transformTopValues(topValuesPerColumn);

  return (
    <AccordionSection
      title="Top Values per Column"
      icon={<HiOutlineChartBar className="w-5 h-5" />}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {(() => {
          try {
            if (!transformed || typeof transformed !== 'object' || Array.isArray(transformed)) {
              return (
                <div className="col-span-full text-center py-8 text-gray-500 dark:text-gray-400">
                  No top values data available
                </div>
              );
            }

            const entries = Object.entries(transformed);
            if (!entries || entries.length === 0) {
              return (
                <div className="col-span-full text-center py-8 text-gray-500 dark:text-gray-400">
                  No top values data available
                </div>
              );
            }

            return entries.slice(0, 6).map(([col, values]) => (
              <div
                key={col}
                className={`${theme.cardBackground} rounded-xl p-6 border ${theme.cardBorder} ${theme.shadowSm} flex flex-col min-h-[320px] items-stretch`}
              >
                <div className={`font-semibold ${theme.textPrimary} mb-4 text-lg`}>{col}</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-separate border-spacing-0">
                    <thead>
                      <tr className="bg-blue-50">
                        <th className="text-left font-bold text-blue-950 px-3 py-2 rounded-tl">Value</th>
                        <th className="text-left font-bold text-blue-950 px-3 py-2 rounded-tr">Count</th>
                      </tr>
                    </thead>
                    <tbody>
                      {values && Array.isArray(values) && values.length > 0 ? (
                        values.map((item, i) => (
                          <tr key={i} className="border-b last:border-b-0">
                            <td className="px-3 py-2 align-top text-blue-900 bg-white">{item.value || 'N/A'}</td>
                            <td className="px-3 py-2 align-top text-gray-900 bg-white">{item.count || 0}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={2} className="px-3 py-4 text-gray-400 text-center">No data</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ));
          } catch (error) {
            console.error('Error rendering TopValuesPerColumn:', error);
            return (
              <div className="col-span-full text-center py-8 text-red-500 dark:text-red-400">
                Error loading top values data
              </div>
            );
          }
        })()}
      </div>
    </AccordionSection>
  );
};

export default TopValuesPerColumn;