import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { HiOutlinePresentationChartBar } from "react-icons/hi";
import AccordionSection from "./AccordionSection";
import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";

const CorrelationAnalysis = ({ isOpen, onToggle }) => {
  const correlationData = {
    strongCorrelations: [
      { variables: "Age vs Purchase Frequency", coefficient: 0.85, significance: "High" },
      { variables: "Income vs Product Category", coefficient: 0.72, significance: "Medium" },
      { variables: "Location vs Spend Amount", coefficient: 0.68, significance: "Medium" },
      { variables: "Gender vs Brand Preference", coefficient: 0.62, significance: "Medium" }
    ],
    causalRelationships: [
      { 
        relationship: "Marketing Campaign → Sales Increase", 
        confidence: 92, 
        description: "Email campaigns directly impact purchase behavior"
      },
      { 
        relationship: "Product Reviews → Customer Retention", 
        confidence: 87, 
        description: "Higher review scores correlate with repeat purchases"
      },
      { 
        relationship: "Support Response Time → Satisfaction", 
        confidence: 84, 
        description: "Faster support responses improve customer satisfaction"
      }
    ]
  };

  const getCorrelationColor = (coeff) => {
    if (coeff >= 0.8) return "bg-red-50 border-red-200 text-red-900";
    if (coeff >= 0.7) return "bg-orange-50 border-orange-200 text-orange-900";
    return "bg-yellow-50 border-yellow-200 text-yellow-900";
  };

  const getCausalColor = (confidence) => {
    if (confidence >= 90) return "border-blue-900 bg-blue-50 text-blue-900";
    if (confidence >= 85) return "border-green-500 bg-green-50 text-green-900";
    return "border-purple-500 bg-purple-50 text-purple-900";
  };

  return (
    <AccordionSection
      icon={<HiOutlinePresentationChartBar className="w-5 h-5" />}
      title="Correlation & Causal Analysis"
      subtitle="Statistical relationships and causal patterns in your data"
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Strong Correlations */}
        <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
          <CardContent className="p-6">
            <h4 className="font-medium mb-4">Strong Correlations Detected</h4>
            <div className="space-y-3">
              {correlationData.strongCorrelations.map((item, index) => (
                <div 
                  key={index} 
                  className={`flex items-center justify-between p-3 rounded-lg border ${getCorrelationColor(item.coefficient)}`}
                >
                  <div>
                    <span className="text-sm font-medium">{item.variables}</span>
                    <div className="text-xs mt-1 opacity-75">Significance: {item.significance}</div>
                  </div>
                  <span className="font-bold text-lg">{item.coefficient}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Causal Relationships */}
        <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
          <CardContent className="p-6">
            <h4 className="font-medium mb-4">Causal Relationships</h4>
            <div className="space-y-3">
              {correlationData.causalRelationships.map((item, index) => (
                <div 
                  key={index} 
                  className={`p-3 border-l-4 rounded ${getCausalColor(item.confidence)}`}
                >
                  <p className="text-sm font-medium">{item.relationship}</p>
                  <p className="text-xs mt-1">Confidence: {item.confidence}%</p>
                  <p className="text-xs mt-1 opacity-75">{item.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Correlation Matrix Placeholder */}
      <Card className={`mt-6 ${theme.cardBackground} ${theme.cardBorder}`}>
        <CardContent className="p-6">
          <h4 className="font-medium mb-4">Correlation Matrix</h4>
          <div className="bg-gray-50 p-8 rounded-lg text-center">
            <p className="text-gray-600 mb-2">Interactive Correlation Matrix</p>
            <p className="text-sm text-gray-500">
              A visual representation showing correlation coefficients between all numerical variables.
              Values range from -1 (negative correlation) to +1 (positive correlation).
            </p>
          </div>
        </CardContent>
      </Card>
    </AccordionSection>
  );
};

export default CorrelationAnalysis;
