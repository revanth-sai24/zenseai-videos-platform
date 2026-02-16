import React from "react";
import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";

const SectionHeader = ({ icon, title, subtitle }) => {
  return (
    <div className="flex items-center gap-4 mb-6">
      <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-blue-900 text-white shadow-md">
        <div className="text-white">
          {icon}
        </div>
      </div>
      <div>
        <h2 className={`text-2xl font-bold ${theme.headerText}`}>{title}</h2>
        {subtitle && <p className={`text-sm ${theme.subtitleText} mt-1`}>{subtitle}</p>}
      </div>
    </div>
  );
};

export default SectionHeader;