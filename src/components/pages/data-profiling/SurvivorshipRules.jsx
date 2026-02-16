import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";
import React from "react";
import { HiOutlineUserGroup } from "react-icons/hi";
import AccordionSection from "./AccordionSection";

// Dynamically show survivorship rate (number) or rules (object)
const SurvivorshipRules = ({ survivorshipRate, survivorshipRules, statusCol, activeVal, isOpen, onToggle }) => (
  <AccordionSection
    title="Survivorship Rate"
    icon={<HiOutlineUserGroup className="w-5 h-5" />}
    isOpen={isOpen}
    onToggle={onToggle}
  >
    {typeof survivorshipRate === 'number' ? (
      <div className="flex flex-col items-center py-8">
        <div className="text-3xl font-bold text-blue-950 mb-2">
          {survivorshipRate.toFixed(2)}%
        </div>
        <div className="text-gray-600">
          {statusCol && activeVal
            ? <>Rate of <b>{activeVal}</b> in <b>{statusCol}</b> column</>
            : <>Survivorship rate for selected status</>
          }
        </div>
      </div>
    ) : survivorshipRules && typeof survivorshipRules === 'object' && Object.keys(survivorshipRules).length > 0 ? (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(survivorshipRules).map(([column, rule]) => (
          <div key={column} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="font-semibold text-gray-900 dark:text-white mb-3">
              {column}
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Strategy:</span>
                <span className="text-gray-900 dark:text-gray-100">{rule.strategy}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Priority:</span>
                <span className="text-gray-900 dark:text-gray-100">{rule.priority}</span>
              </div>
              {rule.condition && (
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Condition:</span>
                  <span className="text-gray-900 dark:text-gray-100">{rule.condition}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    ) : survivorshipRate === 0 ? (
      <div className="flex flex-col items-center py-8">
        <div className="text-3xl font-bold text-red-600 mb-2">
          0.00%
        </div>
        <div className="text-gray-600">
          {statusCol && activeVal
            ? <>No <b>{activeVal}</b> records found in <b>{statusCol}</b> column</>
            : <>No active records found for the selected status</>
          }
        </div>
      </div>
    ) : (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        No survivorship data available
      </div>
    )}
  </AccordionSection>
);

export default SurvivorshipRules;