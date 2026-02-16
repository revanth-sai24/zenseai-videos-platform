import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";
import React from "react";
import dynamic from "next/dynamic";
import AccordionSection from "./AccordionSection";
import MetricCard from "./MetricCard";
import { HiOutlineTable } from "react-icons/hi";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

const RecordColumnCounts = ({ recordCount, columnCount, isOpen, onToggle }) => (
  <AccordionSection
    title="Record & Column Counts"
    icon={<HiOutlineTable className="w-5 h-5" />}
    isOpen={isOpen}
    onToggle={onToggle}
  >
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <MetricCard label="Record Count" value={recordCount || 75502} />
      <MetricCard label="Column Count" value={columnCount || 12} />
    </div>
  </AccordionSection>
);

export default RecordColumnCounts;