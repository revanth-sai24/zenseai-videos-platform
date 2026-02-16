import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";
import React from "react";
import dynamic from "next/dynamic";
import AccordionSection from "./AccordionSection";
import { HiOutlineCheckCircle } from "react-icons/hi";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

const PatternAnalysis = ({ patternData = [], isOpen, onToggle }) => {
  // Transform pattern data for display
  const transformedPatterns = patternData.map(pattern => {
    const patternTypes = [];
    if (pattern['Numeric %'] > 80) patternTypes.push(`Numeric: ${pattern['Numeric %']}%`);
    if (pattern['Email %'] > 80) patternTypes.push(`Email: ${pattern['Email %']}%`);
    if (pattern['Phone %'] > 80) patternTypes.push(`Phone: ${pattern['Phone %']}%`);
    if (pattern['Alphanumeric %'] > 80) patternTypes.push(`Alphanumeric: ${pattern['Alphanumeric %']}%`);
    if (pattern['Date %'] > 80) patternTypes.push(`Date: ${pattern['Date %']}%`);
    
    return {
      label: pattern.Column,
      value: patternTypes.length > 0 ? patternTypes[0] : 'No significant percentage in any category'
    };
  });

  // Fallback data if no pattern data is available
  const displayData = transformedPatterns.length > 0 ? transformedPatterns : [
    { label: 'No Data', value: 'Please select a table to view pattern analysis' }
  ];

  return (
    <AccordionSection
      title="Pattern Analysis"
      icon={<HiOutlineCheckCircle className="w-5 h-5" />}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {displayData.map((col, idx) => (
            <div key={col.label} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
              <div className="text-sm font-semibold text-blue-900 mb-2">
                {col.label}
              </div>
              <div className="text-xs text-gray-600">{col.value}</div>
            </div>
          ))}
        </div>
        {/* Pattern Analysis Chart - Improved Appearance */}
        {transformedPatterns.length > 0 && (
          <div className="bg-white rounded-lg p-6 border border-gray-200 mt-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Pattern Distribution</h4>
            <div className="w-full overflow-x-auto flex justify-center">
              <div style={{ minWidth: Math.max(700, transformedPatterns.length * 70) }}>
                <Chart
                  type="bar"
                  height={350}
                  width={Math.max(700, transformedPatterns.length * 70)}
                  options={{
                    chart: { toolbar: { show: false }, background: "#fff", fontFamily: 'Inter, sans-serif' },
                    xaxis: {
                      categories: transformedPatterns.map(p => p.label),
                      labels: { style: { colors: Array(transformedPatterns.length).fill("#374151"), fontSize: '13px', fontWeight: 500 }, rotate: -45 },
                      title: { text: "Column Name", style: { color: "#374151", fontWeight: 600, fontSize: '15px' } },
                    },
                    yaxis: {
                      labels: { style: { colors: ["#374151"], fontSize: '13px', fontWeight: 500 } },
                      title: { text: "Pattern Confidence %", style: { color: "#374151", fontWeight: 600, fontSize: '15px' } },
                      min: 0,
                      max: 100,
                    },
                    legend: { labels: { colors: "#374151" } },
                    grid: { borderColor: "#e5e7eb" },
                    tooltip: { theme: "light" },
                    colors: ["#1e3a8a"],
                    dataLabels: { enabled: true, style: { colors: ["#1e3a8a"] } },
                    plotOptions: {
                      bar: {
                        borderRadius: 4,
                        columnWidth: '40%',
                      },
                    },
                  }}
                  series={[{
                    name: "Pattern Confidence",
                    data: patternData.map(p => {
                      const maxPercent = Math.max(
                        p['Numeric %'] || 0,
                        p['Email %'] || 0,
                        p['Phone %'] || 0,
                        p['Alphanumeric %'] || 0,
                        p['Date %'] || 0
                      );
                      return maxPercent;
                    })
                  }]}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </AccordionSection>
  );
};

export default PatternAnalysis;
