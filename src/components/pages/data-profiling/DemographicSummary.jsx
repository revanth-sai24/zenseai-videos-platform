import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { HiOutlineUserGroup } from "react-icons/hi";
import AccordionSection from "./AccordionSection";
import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";

const DemographicSummary = ({ isOpen, onToggle }) => {
  const demographicData = {
    ageDistribution: [
      { range: "18-25", percentage: 15, count: 11325 },
      { range: "26-35", percentage: 35, count: 26426 },
      { range: "36-50", percentage: 30, count: 22651 },
      { range: "50+", percentage: 20, count: 15100 }
    ],
    genderDistribution: [
      { gender: "Male", percentage: 50.3, count: 37977 },
      { gender: "Female", percentage: 49.7, count: 37525 }
    ],
    geographicDistribution: [
      { region: "North America", percentage: 45, count: 33976 },
      { region: "Europe", percentage: 30, count: 22651 },
      { region: "Asia Pacific", percentage: 20, count: 15100 },
      { region: "Others", percentage: 5, count: 3775 }
    ],
    incomeSegments: [
      { segment: "High Income", percentage: 25, count: 18876 },
      { segment: "Medium Income", percentage: 50, count: 37751 },
      { segment: "Low Income", percentage: 25, count: 18875 }
    ]
  };

  return (
    <AccordionSection
      icon={<HiOutlineUserGroup className="w-5 h-5" />}
      title="Demographic Summary"
      subtitle="Overview of customer demographics and distribution patterns"
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Age Distribution */}
        <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
          <CardContent className="p-4">
            <h4 className="font-medium text-blue-900 mb-3">Age Distribution</h4>
            <div className="space-y-2">
              {demographicData.ageDistribution.map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-sm text-blue-950">{item.range}:</span>
                  <div className="text-right">
                    <span className="font-medium text-blue-900">{item.percentage}%</span>
                    <div className="text-xs text-blue-900">({item.count.toLocaleString()})</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Gender Distribution */}
        <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
          <CardContent className="p-4">
            <h4 className="font-medium text-green-900 mb-3">Gender Distribution</h4>
            <div className="space-y-2">
              {demographicData.genderDistribution.map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-sm text-green-700">{item.gender}:</span>
                  <div className="text-right">
                    <span className="font-medium text-green-900">{item.percentage}%</span>
                    <div className="text-xs text-green-600">({item.count.toLocaleString()})</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Geographic Distribution */}
        <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
          <CardContent className="p-4">
            <h4 className="font-medium text-purple-900 mb-3">Geographic Distribution</h4>
            <div className="space-y-2">
              {demographicData.geographicDistribution.map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-sm text-purple-700">{item.region}:</span>
                  <div className="text-right">
                    <span className="font-medium text-purple-900">{item.percentage}%</span>
                    <div className="text-xs text-purple-600">({item.count.toLocaleString()})</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Income Segments */}
        <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
          <CardContent className="p-4">
            <h4 className="font-medium text-orange-900 mb-3">Income Segments</h4>
            <div className="space-y-2">
              {demographicData.incomeSegments.map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-sm text-orange-700">{item.segment}:</span>
                  <div className="text-right">
                    <span className="font-medium text-orange-900">{item.percentage}%</span>
                    <div className="text-xs text-orange-600">({item.count.toLocaleString()})</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AccordionSection>
  );
};

export default DemographicSummary;
