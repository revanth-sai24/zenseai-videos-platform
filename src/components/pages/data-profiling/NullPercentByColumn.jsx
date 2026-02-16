import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";
import React from "react";
import { HiOutlineExclamationCircle } from "react-icons/hi";
import AccordionSection from "./AccordionSection";
import MetricCard from "./MetricCard";

const transformNullPercentByColumn = (nullPercentObj) => {
  if (!nullPercentObj || typeof nullPercentObj !== "object" || Array.isArray(nullPercentObj)) return [];
  return Object.entries(nullPercentObj).map(([column, nullPercent]) => ({
    column,
    nullPercent: Number(nullPercent) || 0
  }));
};

const NullPercentByColumn = ({ nullPercentByColumn = {}, isOpen, onToggle }) => {
  const transformed = transformNullPercentByColumn(nullPercentByColumn);

  return (
    <AccordionSection
      title="Null % by Column"
      icon={<HiOutlineExclamationCircle className="w-5 h-5" />}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {transformed.length > 0 ? (
          transformed.map((item) => (
            <MetricCard
              key={item.column}
              label={item.column}
              value={`${item.nullPercent.toFixed(2)}%`}
              className={
                item.nullPercent > 20 
                  ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800" 
                  : item.nullPercent > 10 
                    ? "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800"
                    : "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
              }
            />
          ))
        ) : (
          <div className="col-span-full text-center py-8 text-gray-500 dark:text-gray-400">
            No null percentage data available
          </div>
        )}
      </div>
    </AccordionSection>
  );
};

export default NullPercentByColumn;