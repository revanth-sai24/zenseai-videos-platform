import React from "react";
import { HiChevronDown, HiChevronRight } from "react-icons/hi";
import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";

const AccordionSection = ({ title, icon, children, isOpen, onToggle }) => (
  <div className={`${theme.accordionBackground} rounded-lg ${theme.shadowLg} border ${theme.accordionBorder} mb-6`}>
    <button
      onClick={onToggle}
      className={`w-full flex items-center justify-between p-6 text-left ${theme.accordionHover} transition-colors rounded-t-lg`}
    >
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-900 text-white">
          {icon}
        </div>
        <h3 className={`text-lg font-semibold ${theme.headerText}`}>{title}</h3>
      </div>
      {isOpen ? (
        <HiChevronDown className={`w-5 h-5 ${theme.textMuted}`} />
      ) : (
        <HiChevronRight className={`w-5 h-5 ${theme.textMuted}`} />
      )}
    </button>
    {isOpen && (
      <div className={`px-6 pb-6 border-t ${theme.accordionBorder}`}>
        <div className="pt-6">
          {children}
        </div>
      </div>
    )}
  </div>
);

export default AccordionSection;