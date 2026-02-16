import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";
import React from "react";
import dynamic from "next/dynamic";
import AccordionSection from "./AccordionSection";
import { HiOutlineClipboardList } from "react-icons/hi";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

const ColumnProfiling = ({ columnProfiling, patternData = [], recordCount, nullPercentByColumn = {}, isOpen, onToggle }) => {
  // Ensure columnProfiling is always an array
  let safeColumnProfiling = Array.isArray(columnProfiling) ? columnProfiling : [];
  
  // Separate numerical and categorical columns
  const numericalColumns = safeColumnProfiling.filter(col => col.category === 'Numerical');
  const categoricalColumns = safeColumnProfiling.filter(col => col.category === 'Categorical');

  // Transform numerical columns for display
  const transformedNumericalColumns = numericalColumns.map(col => ({
    name: col.name,
    type: col['Data Type'] ?? col.type ?? '',
    unique: col['Unique Values'] ?? col.unique ?? '',
    uniqueness: col['Uniqueness %'] !== undefined ? `${col['Uniqueness %']}%` : '',
    nullCount: col['Null Count'] ?? col.nullCount ?? '',
    nullPercent: col['Null %'] !== undefined ? `${col['Null %']}%` : '',
    minValue: col['Min Value'] ?? col.minValue ?? '',
    maxValue: col['Max Value'] ?? col.maxValue ?? '',
    mean: col['Mean'] ?? col.mean ?? '',
    median: col['Median'] ?? col.median ?? '',
    stdDev: col['Std Dev'] ?? col.stdDev ?? '',
    avgLength: col['Avg Length'] ?? col.avgLength ?? ''
  }));

  // Transform categorical columns for display
  const transformedCategoricalColumns = categoricalColumns.map(col => ({
    name: col.name,
    type: col['Data Type'] ?? col.type ?? '',
    unique: col['Unique Values'] ?? col.unique ?? '',
    uniqueness: col['Uniqueness %'] !== undefined ? `${col['Uniqueness %']}%` : '',
    nullCount: col['Null Count'] ?? col.nullCount ?? '',
    nullPercent: col['Null %'] !== undefined ? `${col['Null %']}%` : '',
    minLength: col['Min Length'] ?? col.minLength ?? '',
    maxLength: col['Max Length'] ?? col.maxLength ?? '',
    avgLength: col['Avg Length'] ?? col.avgLength ?? ''
  }));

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
  
  return (
    <AccordionSection
      title="Column Profiling"
      icon={<HiOutlineClipboardList className="w-5 h-5" />}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="space-y-6">
        {/* Numerical Columns Table */}
        {transformedNumericalColumns.length > 0 && (
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Numerical Columns ({transformedNumericalColumns.length})</h4>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg bg-white">
                <thead className="bg-blue-50">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Column Name</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Data Type</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Unique Values</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Uniqueness %</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Null Count</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Null %</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Min Value</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Max Value</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Mean</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Median</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Std Dev</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Length</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {transformedNumericalColumns.map((col, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-200">{col.name}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200">{col.type}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{typeof col.unique === 'number' ? col.unique.toLocaleString() : col.unique}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{col.uniqueness}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{typeof col.nullCount === 'number' ? col.nullCount.toLocaleString() : col.nullCount}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{col.nullPercent}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{typeof col.minValue === 'number' ? col.minValue.toLocaleString() : col.minValue}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{typeof col.maxValue === 'number' ? col.maxValue.toLocaleString() : col.maxValue}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{typeof col.mean === 'number' ? col.mean.toFixed(2) : col.mean}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{typeof col.median === 'number' ? col.median.toFixed(2) : col.median}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{typeof col.stdDev === 'number' ? col.stdDev.toFixed(2) : col.stdDev}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">{typeof col.avgLength === 'number' ? col.avgLength.toFixed(2) : col.avgLength}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Categorical Columns Table */}
        {transformedCategoricalColumns.length > 0 && (
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Categorical Columns ({transformedCategoricalColumns.length})</h4>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg bg-white">
                <thead className="bg-green-50">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Column Name</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Data Type</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Unique Values</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Uniqueness %</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Null Count</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Null %</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Min Length</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">Max Length</th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Length</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {transformedCategoricalColumns.map((col, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-200">{col.name}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200">{col.type}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{typeof col.unique === 'number' ? col.unique.toLocaleString() : col.unique}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{col.uniqueness}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{typeof col.nullCount === 'number' ? col.nullCount.toLocaleString() : col.nullCount}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{col.nullPercent}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{col.minLength}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-200 text-right">{col.maxLength}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">{typeof col.avgLength === 'number' ? col.avgLength.toFixed(2) : col.avgLength}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Null Percentage by Column */}
        {nullPercentByColumn && Object.keys(nullPercentByColumn).length > 0 && (
          <div className="mt-8">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Null Percentage by Column</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {Object.entries(nullPercentByColumn).map(([column, nullPercent]) => {
                const percent = Number(nullPercent) || 0;
                const colorClass = percent > 20 
                  ? "bg-red-50 border-red-200 text-red-800" 
                  : percent > 10 
                    ? "bg-yellow-50 border-yellow-200 text-yellow-800"
                    : "bg-green-50 border-green-200 text-green-800";
                    
                return (
                  <div key={column} className={`p-4 rounded-lg border-2 ${colorClass}`}>
                    <div className="text-sm font-semibold mb-1 truncate" title={column}>
                      {column}
                    </div>
                    <div className="text-lg font-bold">
                      {percent.toFixed(2)}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Pattern Analysis Section */}
        {transformedPatterns.length > 0 && (
          <div className="mt-8">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Pattern Analysis</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
              {transformedPatterns.map((col, idx) => (
                <div key={col.label} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                  <div className="text-sm font-semibold text-blue-900 mb-2">
                    {col.label}
                  </div>
                  <div className="text-xs text-gray-600">{col.value}</div>
                </div>
              ))}
            </div>

            {/* Pattern Analysis Chart */}
            <div className="bg-white rounded-lg p-6 border border-gray-200">
              <h5 className="text-md font-semibold text-gray-900 mb-4">Pattern Distribution</h5>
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
                      colors: ["#10b981"],
                      dataLabels: { enabled: true, style: { colors: ["#10b981"] } },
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
          </div>
        )}

        {/* Chart */}
        <div className="bg-white rounded-lg p-6 border border-gray-200 mt-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Count & Uniqueness Metrics per Column</h4>
          {(() => {
            // Combine both numerical and categorical columns for the chart
            const allColumns = [...transformedNumericalColumns, ...transformedCategoricalColumns];
            const validCols = allColumns.filter(col =>
              typeof col.unique === 'number' &&
              ((typeof col.nullPercent === 'string' && !isNaN(parseFloat(col.nullPercent))) || typeof col.nullPercent === 'number')
            );
            
            if (validCols.length === 0) {
              return <div className="text-gray-500 text-center py-4">No data available for chart</div>;
            }
            
            const categories = validCols.map(col => col.name);
            const uniqueData = validCols.map(col => col.unique);
            const nullCounts = validCols.map(col => {
              let percent = 0;
              if (typeof col.nullPercent === 'string') {
                percent = parseFloat(col.nullPercent.replace('%', ''));
              } else if (typeof col.nullPercent === 'number') {
                percent = col.nullPercent;
              }
              return Math.round((percent / 100) * recordCount);
            });
            
            return (
              <Chart
                type="bar"
                height={350}
                options={{
                  chart: { toolbar: { show: false }, background: "#fff", fontFamily: 'Inter, sans-serif' },
                  xaxis: {
                    categories,
                    labels: { style: { colors: Array(categories.length).fill("#374151"), fontSize: '13px', fontWeight: 500 }, rotate: -45 },
                    title: { text: "Column Name", style: { color: "#374151", fontWeight: 600, fontSize: '15px' } },
                  },
                  yaxis: {
                    labels: { style: { colors: ["#374151"], fontSize: '13px', fontWeight: 500 } },
                    title: { text: "Count", style: { color: "#374151", fontWeight: 600, fontSize: '15px' } },
                  },
                  legend: { labels: { colors: "#374151" } },
                  grid: { borderColor: "#e5e7eb" },
                  tooltip: { theme: "light" },
                  colors: ["#1e3a8a", "#ef4444"],
                  dataLabels: { enabled: true, style: { colors: ["#1e3a8a", "#ef4444"] } },
                  plotOptions: {
                    bar: {
                      borderRadius: 4,
                      columnWidth: '40%',
                    },
                  },
                }}
                series={[
                  {
                    name: "Unique Values",
                    data: uniqueData,
                  },
                  {
                    name: "Null Count",
                    data: nullCounts,
                  },
                ]}
              />
            );
          })()}
        </div>
      </div>
    </AccordionSection>
  );
};

export default ColumnProfiling;