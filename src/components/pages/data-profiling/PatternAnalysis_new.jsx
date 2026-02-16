// import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";
// import React from "react";
// import dynamic from "next/dynamic";
// import AccordionSection from "./AccordionSection";
// import { HiOutlineCheckCircle } from "react-icons/hi";

// const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

// const PatternAnalysis = ({ patternData = [], isOpen, onToggle }) => {
//   // Transform pattern data for display
//   const transformedPatterns = patternData.map(pattern => {
//     const patternTypes = [];
//     if (pattern['Numeric %'] > 80) patternTypes.push(`Numeric: ${pattern['Numeric %']}%`);
//     if (pattern['Email %'] > 80) patternTypes.push(`Email: ${pattern['Email %']}%`);
//     if (pattern['Phone %'] > 80) patternTypes.push(`Phone: ${pattern['Phone %']}%`);
//     if (pattern['Alphanumeric %'] > 80) patternTypes.push(`Alphanumeric: ${pattern['Alphanumeric %']}%`);
//     if (pattern['Date %'] > 80) patternTypes.push(`Date: ${pattern['Date %']}%`);
    
//     return {
//       label: pattern.Column,
//       value: patternTypes.length > 0 ? patternTypes[0] : 'No significant percentage in any category'
//     };
//   });

//   // Fallback data if no pattern data is available
//   const displayData = transformedPatterns.length > 0 ? transformedPatterns : [
//     { label: 'No Data', value: 'Please select a table to view pattern analysis' }
//   ];

//   return (
//     <AccordionSection
//       title="Pattern Analysis"
//       icon={<HiOutlineCheckCircle className="w-5 h-5" />}
//       isOpen={isOpen}
//       onToggle={onToggle}
//     >
//       <div className="space-y-6">
//         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
//           {displayData.map((col, idx) => (
//             <div key={col.label} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
//               <div className="text-sm font-semibold text-blue-900 dark:text-blue-800 mb-2">
//                 {col.label}
//               </div>
//               <div className="text-xs text-gray-600 dark:text-gray-400">{col.value}</div>
//             </div>
//           ))}
//         </div>
        
//         {/* Additional Pattern Analysis Chart - Optional */}
//         {transformedPatterns.length > 0 && (
//           <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
//             <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Pattern Distribution</h4>
//             <div className="flex justify-center">
//               <Chart
//                 type="bar"
//                 height={300}
//                 width={400}
//                 options={{
//                   chart: { toolbar: { show: false }, background: "transparent" },
//                   xaxis: {
//                     categories: transformedPatterns.map(p => p.label),
//                     labels: { style: { colors: "#6B7280" } },
//                     title: { text: "Columns", style: { color: "#374151", fontWeight: 600 } },
//                   },
//                   yaxis: {
//                     labels: { style: { colors: "#6B7280" } },
//                     title: { text: "Pattern Confidence %", style: { color: "#374151", fontWeight: 600 } },
//                   },
//                   colors: ["#1e3a8a"],
//                   dataLabels: { enabled: false },
//                 }}
//                 series={[{
//                   name: "Pattern Confidence",
//                   data: patternData.map(p => {
//                     const maxPercent = Math.max(
//                       p['Numeric %'] || 0,
//                       p['Email %'] || 0,
//                       p['Phone %'] || 0,
//                       p['Alphanumeric %'] || 0,
//                       p['Date %'] || 0
//                     );
//                     return maxPercent;
//                   })
//                 }]}
//               />
//             </div>
//           </div>
//         )}
//       </div>
//     </AccordionSection>
//   );
// };

// export default PatternAnalysis;
