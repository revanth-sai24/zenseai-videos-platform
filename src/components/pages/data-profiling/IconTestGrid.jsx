import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";
import React from "react";
import { HiOutlineChartBar, HiOutlineTable, HiOutlineDatabase, HiOutlineDocumentText } from "react-icons/hi";

const IconTestGrid = () => {
  const icons = [
    { component: HiOutlineChartBar, name: "Chart Bar" },
    { component: HiOutlineTable, name: "Table" },
    { component: HiOutlineDatabase, name: "Database" },
    { component: HiOutlineDocumentText, name: "Document" }
  ];

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Icon Visibility Test</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {icons.map(({ component: IconComponent, name }, index) => (
          <div key={index} className="text-center">
            <div className="flex items-center justify-center w-16 h-16 rounded-lg bg-blue-900 text-white shadow-md mb-2 mx-auto">
              <IconComponent className="w-8 h-8" />
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">{name}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IconTestGrid;