import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { HiOutlineClipboardList, HiOutlineLightBulb } from "react-icons/hi";
import AccordionSection from "./AccordionSection";
import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";

const IssuesRecommendations = ({ isOpen, onToggle }) => {
  const potentialIssues = [
    {
      title: "Data Anonymization",
      description: "15% of email addresses contain invalid formats",
      severity: "High",
      impact: "Data Quality",
      color: "red"
    },
    {
      title: "Date of Birth Data",
      description: "Age data missing for 8% of customer records",
      severity: "Medium",
      impact: "Analytics",
      color: "orange"
    },
    {
      title: "Inconsistent Formatting",
      description: "Phone numbers use multiple formats across regions",
      severity: "Medium",
      impact: "Data Processing",
      color: "yellow"
    },
    {
      title: "Limited Geographic Diversity",
      description: "All customers located in USA, limiting global insights",
      severity: "Low",
      impact: "Business Intelligence",
      color: "blue"
    }
  ];

  const recommendations = [
    {
      title: "Implement Data Validation",
      description: "Add email format validation at data entry points",
      priority: "High",
      effort: "Low",
      color: "green"
    },
    {
      title: "Customer Profiling Campaign",
      description: "Launch survey to collect missing demographic data",
      priority: "High",
      effort: "Medium",
      color: "blue"
    },
    {
      title: "Standardize Data Formats",
      description: "Implement consistent formatting rules for phone numbers",
      priority: "Medium",
      effort: "Medium",
      color: "purple"
    },
    {
      title: "Expand Geographic Reach",
      description: "Consider strategies to diversify customer base geographically",
      priority: "Low",
      effort: "High",
      color: "indigo"
    },
    {
      title: "Enhanced Data Quality Monitoring",
      description: "Set up automated data quality checks and alerts",
      priority: "Medium",
      effort: "Medium",
      color: "teal"
    }
  ];

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "High": return "bg-red-50 border-red-200 text-red-900";
      case "Medium": return "bg-orange-50 border-orange-200 text-orange-900";
      case "Low": return "bg-yellow-50 border-yellow-200 text-yellow-900";
      default: return "bg-gray-50 border-gray-200 text-gray-900";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "High": return "bg-green-50 border-green-200 text-green-900";
      case "Medium": return "bg-blue-50 border-blue-200 text-blue-900";
      case "Low": return "bg-purple-50 border-purple-200 text-purple-900";
      default: return "bg-gray-50 border-gray-200 text-gray-900";
    }
  };

  return (
    <AccordionSection
      icon={<HiOutlineClipboardList className="w-5 h-5" />}
      title="Issues & Recommendations"
      subtitle="Identified data quality issues and actionable improvement suggestions"
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Potential Issues */}
        <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <HiOutlineClipboardList className="w-5 h-5 text-orange-600" />
              <h4 className="font-medium">Potential Issues</h4>
            </div>
            <div className="space-y-3">
              {potentialIssues.map((issue, index) => (
                <div 
                  key={index} 
                  className={`p-3 rounded-lg border ${getSeverityColor(issue.severity)}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h5 className="font-medium text-sm">{issue.title}</h5>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      issue.severity === 'High' ? 'bg-red-200 text-red-800' :
                      issue.severity === 'Medium' ? 'bg-orange-200 text-orange-800' :
                      'bg-yellow-200 text-yellow-800'
                    }`}>
                      {issue.severity}
                    </span>
                  </div>
                  <p className="text-xs mb-2">{issue.description}</p>
                  <div className="text-xs opacity-75">
                    <strong>Impact Area:</strong> {issue.impact}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <HiOutlineLightBulb className="w-5 h-5 text-yellow-600" />
              <h4 className="font-medium">Recommendations</h4>
            </div>
            <div className="space-y-3">
              {recommendations.map((rec, index) => (
                <div 
                  key={index} 
                  className={`p-3 rounded-lg border ${getPriorityColor(rec.priority)}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h5 className="font-medium text-sm">{rec.title}</h5>
                    <div className="flex space-x-1">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        rec.priority === 'High' ? 'bg-green-200 text-green-800' :
                        rec.priority === 'Medium' ? 'bg-blue-200 text-blue-800' :
                        'bg-purple-200 text-purple-800'
                      }`}>
                        {rec.priority}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs mb-2">{rec.description}</p>
                  <div className="text-xs opacity-75">
                    <strong>Implementation Effort:</strong> {rec.effort}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Summary Metrics */}
      <Card className={`mt-6 ${theme.cardBackground} ${theme.cardBorder}`}>
        <CardContent className="p-6">
          <h4 className="font-medium mb-4">Data Quality Summary</h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{potentialIssues.filter(i => i.severity === 'High').length}</div>
              <div className="text-sm text-red-700">High Priority Issues</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{potentialIssues.filter(i => i.severity === 'Medium').length}</div>
              <div className="text-sm text-orange-700">Medium Priority Issues</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{recommendations.filter(r => r.priority === 'High').length}</div>
              <div className="text-sm text-green-700">High Priority Actions</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-900">78%</div>
              <div className="text-sm text-blue-950">Overall Data Quality Score</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </AccordionSection>
  );
};

export default IssuesRecommendations;
