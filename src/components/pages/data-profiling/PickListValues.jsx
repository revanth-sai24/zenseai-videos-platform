import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";
import React from "react";
import { HiOutlineClipboardList } from "react-icons/hi";
import AccordionSection from "./AccordionSection";

function transformPicklistValues(rawPicklist) {
  if (!rawPicklist || typeof rawPicklist !== "object" || Array.isArray(rawPicklist)) return {};
  const result = {};
  Object.entries(rawPicklist).forEach(([col, valuesObj]) => {
    const valuesArr = Object.entries(valuesObj).map(([value, count]) => ({
      value,
      count
    }));
    result[col] = {
      count: valuesArr.length,
      values: valuesArr
    };
  });
  return result;
}

const PicklistValues = ({ picklistValues = {}, isOpen, onToggle }) => {
  const transformed = transformPicklistValues(picklistValues);

  return (
    <AccordionSection
      title="Picklist Value Extraction (Categoricals)"
      icon={<HiOutlineClipboardList className="w-5 h-5" />}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {transformed && Object.keys(transformed).length > 0 ? (
          Object.entries(transformed).slice(0, 3).map(([col, data]) => {
            const { count = 0, values = [] } = data || {};
            return (
              <div key={col} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 shadow-sm">
                <div className="font-semibold text-gray-900 dark:text-white mb-3">
                  {col} (Picklist values: {count})
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr>
                      <th className="text-left text-gray-600 dark:text-gray-400 px-2 py-1">Value</th>
                      <th className="text-left text-gray-600 dark:text-gray-400 px-2 py-1">Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {values && Array.isArray(values) && values.length > 0 ? (
                      values.map((item, i) => (
                        <tr key={i}>
                          <td className="px-2 py-1 text-gray-900 dark:text-gray-100">{item.value}</td>
                          <td className="px-2 py-1 text-gray-900 dark:text-gray-100">{item.count}</td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan={2} className="px-2 py-2 text-gray-400 text-center">No data</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            );
          })
        ) : (
          <div className="col-span-full text-center py-8 text-gray-500 dark:text-gray-400">
            No picklist values data available
          </div>
        )}
      </div>
    </AccordionSection>
  );
};

export default PicklistValues;