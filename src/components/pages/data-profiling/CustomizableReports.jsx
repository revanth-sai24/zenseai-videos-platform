import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HiOutlineDocumentText, HiOutlineChartBar, HiOutlineTable, HiOutlineUserGroup, HiOutlineStar, HiOutlineClipboardList, HiOutlineLightBulb } from "react-icons/hi";
import AccordionSection from "./AccordionSection";
import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";

const CustomizableReports = ({ isOpen, onToggle }) => {
  const reportTypes = [
    {
      icon: <HiOutlineChartBar className="w-5 h-5 text-blue-900" />,
      title: "Executive Summary",
      description: "Key metrics & insights",
      details: "High-level overview of data quality, customer segments, and business opportunities"
    },
    {
      icon: <HiOutlineTable className="w-5 h-5 text-green-600" />,
      title: "Detailed Analysis",
      description: "Comprehensive breakdown",
      details: "In-depth statistical analysis with charts, graphs, and detailed findings"
    },
    {
      icon: <HiOutlineUserGroup className="w-5 h-5 text-purple-600" />,
      title: "Customer Insights",
      description: "Behavioral patterns",
      details: "Customer segmentation, behavior analysis, and demographic insights"
    },
    {
      icon: <HiOutlineStar className="w-5 h-5 text-pink-600" />,
      title: "Trend Analysis",
      description: "Historical patterns",
      details: "Time-series analysis, seasonal trends, and predictive insights"
    },
    {
      icon: <HiOutlineClipboardList className="w-5 h-5 text-orange-600" />,
      title: "Risk Assessment",
      description: "Potential issues",
      details: "Data quality issues, anomalies, and business risk indicators"
    },
    {
      icon: <HiOutlineLightBulb className="w-5 h-5 text-yellow-600" />,
      title: "Recommendations",
      description: "Action items",
      details: "AI-generated recommendations for data improvement and business actions"
    }
  ];

  const dataCompletenessMetrics = [
    { field: "Customer ID", completeness: 100, status: "excellent" },
    { field: "Full Name", completeness: 100, status: "excellent" },
    { field: "Email", completeness: 89, status: "good" },
    { field: "Phone Number", completeness: 76, status: "fair" },
    { field: "Address", completeness: 82, status: "good" },
    { field: "Date of Birth", completeness: 67, status: "poor" }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "excellent": return "text-green-600 bg-green-50";
      case "good": return "text-blue-900 bg-blue-50";
      case "fair": return "text-yellow-600 bg-yellow-50";
      case "poor": return "text-red-600 bg-red-50";
      default: return "text-gray-600 bg-gray-50";
    }
  };

  return (
    <AccordionSection
      icon={<HiOutlineDocumentText className="w-5 h-5" />}
      title="Customizable Reports"
      subtitle="Generate tailored reports for different stakeholders and use cases"
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {reportTypes.map((report, index) => (
          <Button 
            key={index}
            variant="outline" 
            className="h-auto p-4 flex flex-col items-start space-y-2 hover:shadow-md transition-shadow"
          >
            {report.icon}
            <span className="font-medium">{report.title}</span>
            <span className="text-xs text-gray-500 text-left">{report.description}</span>
            <span className="text-xs text-gray-400 text-left leading-relaxed">{report.details}</span>
          </Button>
        ))}
      </div>

      {/* Data Completeness Overview */}
      <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
        <CardContent className="p-6">
          <h4 className="font-medium mb-4">Data Completeness Overview</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-3">Field Completeness</h5>
              <div className="space-y-2">
                {dataCompletenessMetrics.map((metric, index) => (
                  <div key={index} className="flex items-center justify-between p-2 rounded">
                    <span className="text-sm">{metric.field}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium">{metric.completeness}%</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(metric.status)}`}>
                        {metric.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h5 className="text-sm font-medium text-gray-700 mb-3">Variability Analysis</h5>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-2">Data Consistency Score</p>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: "78%" }}></div>
                  </div>
                  <span className="text-sm font-medium">78%</span>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Overall data format consistency across all fields
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </AccordionSection>
  );
};

export default CustomizableReports;
