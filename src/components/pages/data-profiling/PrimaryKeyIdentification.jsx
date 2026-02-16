import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";
import React from "react";
import { HiOutlineKey, HiOutlineExclamationCircle } from "react-icons/hi";
import AccordionSection from "./AccordionSection";

const getPrimaryKeyMessage = (primaryKeyIdentification) => {
  if (Array.isArray(primaryKeyIdentification)) {
    if (primaryKeyIdentification.length === 0) return "No primary key columns identified.";
    return `Identified primary key columns: ${primaryKeyIdentification.join(", ")}`;
  }
  if (primaryKeyIdentification && typeof primaryKeyIdentification === "object" && primaryKeyIdentification.message) {
    return primaryKeyIdentification.message;
  }
  return "No primary key information available.";
};

const PrimaryKeyIdentification = ({ primaryKeyIdentification, isOpen, onToggle }) => (
  <AccordionSection
    title="Primary Key Identification"
    icon={<HiOutlineKey className="w-5 h-5" />}
    isOpen={isOpen}
    onToggle={onToggle}
  >
    <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
      <div className="flex items-center">
        <HiOutlineExclamationCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mr-2" />
        <p className="text-black dark:text-black">{getPrimaryKeyMessage(primaryKeyIdentification)}</p>
      </div>
    </div>
  </AccordionSection>
);

export default PrimaryKeyIdentification;