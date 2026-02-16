import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { HiOutlineStar } from "react-icons/hi";
import AccordionSection from "./AccordionSection";
import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";

const ProactiveInsights = ({ isOpen, onToggle }) => {
  const insights = [
    {
      type: "trend",
      title: "Seasonal Trend Detected",
      description: "Customer purchase frequency increases by 40% during Q4. Consider increasing inventory levels.",
      impact: "High",
      confidence: 94,
      color: "from-blue-50 to-indigo-50 border-blue-200"
    },
    {
      type: "opportunity",
      title: "Customer Segment Opportunity",
      description: "High-value customers in the 26-35 age group show 25% higher engagement with premium products.",
      impact: "Medium",
      confidence: 87,
      color: "from-green-50 to-emerald-50 border-green-200"
    },
    {
      type: "risk",
      title: "Churn Risk Identified",
      description: "12% of customers show signs of decreased engagement. Recommend targeted retention campaigns.",
      impact: "High",
      confidence: 91,
      color: "from-purple-50 to-violet-50 border-purple-200"
    },
    {
      type: "anomaly",
      title: "Data Quality Anomaly",
      description: "Unusual spike in missing email addresses detected in the last 30 days. May indicate form issues.",
      impact: "Medium",
      confidence: 89,
      color: "from-orange-50 to-amber-50 border-orange-200"
    }
  ];

  const keyInsightMetrics = [
    {
      metric: "Customer Lifetime Value",
      insight: "Top 20% of customers contribute 65% of total revenue",
      action: "Focus retention efforts on high-value segments"
    },
    {
      metric: "Geographic Performance",
      insight: "Urban markets show 2x higher conversion rates",
      action: "Expand marketing budget in metropolitan areas"
    },
    {
      metric: "Product Preferences",
      insight: "Cross-sell opportunities exist in 34% of customer base",
      action: "Implement recommendation engine for product suggestions"
    }
  ];

  const getImpactColor = (impact) => {
    switch (impact) {
      case "High": return "bg-red-100 text-red-800";
      case "Medium": return "bg-yellow-100 text-yellow-800";
      case "Low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <AccordionSection
      icon={<HiOutlineStar className="w-5 h-5" />}
      title="Proactive Insights (AI-Generated)"
      subtitle="Intelligent analysis revealing hidden patterns and opportunities"
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI-Generated Insights */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Key Insights</h4>
          {insights.map((insight, index) => (
            <Card key={index} className={`border ${insight.color}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-900 rounded-full"></div>
                    <h5 className="font-medium text-gray-900">{insight.title}</h5>
                  </div>
                  <div className="flex space-x-1">
                    <span className={`text-xs px-2 py-1 rounded-full ${getImpactColor(insight.impact)}`}>
                      {insight.impact} Impact
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-700 mb-2">{insight.description}</p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Confidence: {insight.confidence}%</span>
                  <div className="flex items-center space-x-1">
                    <div className="w-16 bg-gray-200 rounded-full h-1">
                      <div 
                        className="bg-blue-900 h-1 rounded-full" 
                        style={{ width: `${insight.confidence}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Actionable Insights */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Actionable Intelligence</h4>
          {keyInsightMetrics.map((item, index) => (
            <Card key={index} className={`${theme.cardBackground} ${theme.cardBorder}`}>
              <CardContent className="p-4">
                <h5 className="font-medium text-gray-900 mb-2">{item.metric}</h5>
                <p className="text-sm text-gray-700 mb-2">{item.insight}</p>
                <div className="bg-blue-50 p-2 rounded border-l-4 border-blue-800">
                  <p className="text-xs text-blue-800">
                    <strong>Recommended Action:</strong> {item.action}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Demographics Summary */}
          <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
            <CardContent className="p-4">
              <h5 className="font-medium text-gray-900 mb-3">Key Demographics</h5>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Gender Distribution:</span>
                  <span className="font-medium">50.3% Male, 49.7% Female</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Primary Age Group:</span>
                  <span className="font-medium">26-35 years (35%)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Top Region:</span>
                  <span className="font-medium">North America (45%)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Income Distribution:</span>
                  <span className="font-medium">50% Medium Income</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AccordionSection>
  );
};

export default ProactiveInsights;
