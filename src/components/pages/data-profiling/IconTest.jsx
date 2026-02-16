import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";
import React from "react";
import { HiOutlineChartBar } from "react-icons/hi";

// Simple SVG Chart Icon Component
const ChartIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
    <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z"></path>
    <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z"></path>
  </svg>
);

const IconTest = () => {
  return (
    <div className="p-4 border border-gray-200 rounded-lg bg-white dark:bg-gray-800">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Icon Test</h3>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-900 text-white rounded-lg flex items-center justify-center">
            <HiOutlineChartBar className="w-6 h-6" />
          </div>
          <span className="text-gray-700 dark:text-gray-300">React Icons: HiOutlineChartBar</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-green-600 text-white rounded-lg flex items-center justify-center">
            <ChartIcon className="w-6 h-6" />
          </div>
          <span className="text-gray-700 dark:text-gray-300">Custom SVG: ChartIcon</span>
        </div>
      </div>
    </div>
  );
};

export default IconTest;