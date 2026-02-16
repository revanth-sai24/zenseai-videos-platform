import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { HiOutlineChat } from "react-icons/hi";
import AccordionSection from "./AccordionSection";
import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";

const ConversationalQuery = ({ isOpen, onToggle }) => {
  const [query, setQuery] = useState("");
  const [responses, setResponses] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const sampleQuestions = [
    "Which customer segment has the highest lifetime value?",
    "What factors influence customer churn the most?",
    "Show me seasonal trends in product sales",
    "What are the most common data quality issues?",
    "How does age correlate with purchase behavior?",
    "What percentage of customers are repeat buyers?"
  ];

  const sampleResponses = {
    "highest lifetime value": "The 26-35 age group with high income generates the highest lifetime value, averaging $2,847 per customer. This segment represents 35% of your customer base and shows 67% higher retention rates than other segments.",
    "customer churn": "The primary factors influencing churn are: 1) Support response time (32% correlation), 2) Product satisfaction ratings below 3.5 stars (28% correlation), 3) Inactive periods longer than 90 days (25% correlation).",
    "seasonal trends": "Sales show a clear seasonal pattern with Q4 having 40% higher volume than average, Q1 showing 15% decline, and steady growth in Q2-Q3. Holiday season drives the biggest spike in November-December.",
    "data quality issues": "Main issues identified: 15% invalid email formats, 8% missing age data, inconsistent phone number formatting across regions, and 3% duplicate customer records.",
    "age correlate": "Age shows strong positive correlation (0.85) with purchase frequency. Customers 35+ make 2.3x more purchases annually than 18-25 age group. Premium products are preferred by 45+ age group.",
    "repeat buyers": "67% of customers are repeat buyers. The average customer makes 3.2 purchases per year, with top 20% making 8+ purchases annually."
  };

  const handleAskQuestion = () => {
    if (!query.trim()) return;
    
    setIsLoading(true);
    
    // Simulate AI response
    setTimeout(() => {
      const lowercaseQuery = query.toLowerCase();
      let response = "I understand your question about the data. Let me analyze the patterns...";
      
      // Match query to sample responses
      for (const [key, value] of Object.entries(sampleResponses)) {
        if (lowercaseQuery.includes(key)) {
          response = value;
          break;
        }
      }
      
      if (!Object.keys(sampleResponses).some(key => lowercaseQuery.includes(key))) {
        response = `Based on your data analysis, I found some interesting patterns related to "${query}". The data shows various correlations and trends that could be relevant to your business decisions. For more specific insights, try asking about customer segments, purchase behavior, or data quality metrics.`;
      }

      setResponses(prev => [...prev, { question: query, answer: response }]);
      setQuery("");
      setIsLoading(false);
    }, 1500);
  };

  const handleSampleQuestion = (question) => {
    setQuery(question);
  };

  return (
    <AccordionSection
      icon={<HiOutlineChat className="w-5 h-5" />}
      title="Conversational Query"
      subtitle="Ask natural language questions about your data and get AI-powered insights"
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="space-y-6">
        {/* Query Input */}
        <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="relative">
                <Input 
                  placeholder="Ask a question about your data... (e.g., 'What are the top spending customer segments?')"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAskQuestion()}
                  className="pr-20"
                  disabled={isLoading}
                />
                <Button 
                  size="sm" 
                  className="absolute right-1 top-1 h-8"
                  onClick={handleAskQuestion}
                  disabled={!query.trim() || isLoading}
                >
                  {isLoading ? "..." : "Ask"}
                </Button>
              </div>
              
              {/* Sample Questions */}
              <div className="space-y-3">
                <p className="text-sm font-medium text-gray-800">💡 Try these sample questions:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {sampleQuestions.map((question, index) => (
                    <button
                      key={index}
                      onClick={() => handleSampleQuestion(question)}
                      className="text-left text-xs text-blue-900 hover:text-blue-800 hover:bg-blue-50 p-2 rounded transition-colors"
                    >
                      • {question}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Conversation History */}
        {responses.length > 0 && (
          <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
            <CardContent className="p-6">
              <h4 className="font-medium mb-4">Conversation History</h4>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {responses.map((item, index) => (
                  <div key={index} className="space-y-2">
                    {/* Question */}
                    <div className="flex justify-end">
                      <div className="bg-blue-900 text-white p-3 rounded-lg max-w-3xl">
                        <p className="text-sm">{item.question}</p>
                      </div>
                    </div>
                    
                    {/* Answer */}
                    <div className="flex justify-start">
                      <div className="bg-gray-100 p-3 rounded-lg max-w-3xl">
                        <div className="flex items-center space-x-2 mb-2">
                          <HiOutlineChat className="w-4 h-4 text-blue-900" />
                          <span className="text-sm font-medium text-blue-900">AI Assistant</span>
                        </div>
                        <p className="text-sm text-gray-800">{item.answer}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Getting Started Guide */}
        {responses.length === 0 && (
          <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
            <CardContent className="p-6">
              <h4 className="font-medium mb-4">What can you ask about?</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <h5 className="text-sm font-medium text-blue-900">Customer Analytics</h5>
                  <ul className="text-xs text-gray-600 space-y-1">
                    <li>• Customer segmentation</li>
                    <li>• Lifetime value analysis</li>
                    <li>• Behavioral patterns</li>
                    <li>• Churn prediction</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h5 className="text-sm font-medium text-green-600">Data Quality</h5>
                  <ul className="text-xs text-gray-600 space-y-1">
                    <li>• Missing data analysis</li>
                    <li>• Data consistency checks</li>
                    <li>• Anomaly detection</li>
                    <li>• Validation results</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h5 className="text-sm font-medium text-purple-600">Business Insights</h5>
                  <ul className="text-xs text-gray-600 space-y-1">
                    <li>• Trend analysis</li>
                    <li>• Correlation patterns</li>
                    <li>• Performance metrics</li>
                    <li>• Growth opportunities</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AccordionSection>
  );
};

export default ConversationalQuery;
