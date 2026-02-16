import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";
import React from "react";
import { HiOutlineTable } from "react-icons/hi";
import AccordionSection from "./AccordionSection";
import MetricCard from "./MetricCard";

const TableSummary = ({ tableSummary, isOpen, onToggle }) => {
  // Map backend keys to UI keys and labels
  const summaryKeys = [
    { key: 'Completeness', label: 'Completeness' },
    { key: 'Validity', label: 'Validity' },
    { key: 'Uniqueness', label: 'Uniqueness' },
    { key: 'Consistency', label: 'Consistency' },
    { key: 'Overall Score', label: 'Overall Score' },
  ];
  return (
    <AccordionSection
      title="Table Summary"
      icon={<HiOutlineTable className="w-5 h-5" />}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {summaryKeys.map(({ key, label }) => (
          <MetricCard
            key={key}
            label={label}
            value={
              typeof tableSummary?.[key] === 'number' || typeof tableSummary?.[key] === 'string'
                ? `${Number(tableSummary[key]).toFixed(2)}%`
                : '--'
            }
          />
        ))}
      </div>
    </AccordionSection>
  );
};

export default TableSummary;