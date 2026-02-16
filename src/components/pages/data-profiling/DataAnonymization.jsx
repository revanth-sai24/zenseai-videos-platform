import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HiOutlineShieldCheck, HiOutlineEye, HiOutlineKey } from "react-icons/hi";
import AccordionSection from "./AccordionSection";
import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";

const DataAnonymization = ({ isOpen, onToggle }) => {
  const sensitiveDataDetected = [
    {
      field: "Email Addresses",
      count: 75300,
      risk: "High",
      riskColor: "bg-red-50 text-red-800 border-red-200",
      description: "Personal identifiable information requiring protection"
    },
    {
      field: "Phone Numbers",
      count: 75295,
      risk: "Medium",
      riskColor: "bg-orange-50 text-orange-800 border-orange-200",
      description: "Contact information with privacy implications"
    },
    {
      field: "Full Names",
      count: 75400,
      risk: "High",
      riskColor: "bg-red-50 text-red-800 border-red-200",
      description: "Direct personal identifiers"
    },
    {
      field: "Postal Codes",
      count: 68500,
      risk: "Low",
      riskColor: "bg-yellow-50 text-yellow-800 border-yellow-200",
      description: "Geographic data with limited privacy risk"
    },
    {
      field: "Date of Birth",
      count: 50600,
      risk: "Medium",
      riskColor: "bg-orange-50 text-orange-800 border-orange-200",
      description: "Age-related sensitive information"
    }
  ];

  const anonymizationMethods = [
    {
      method: "Data Masking",
      icon: <HiOutlineEye className="w-5 h-5 text-blue-900" />,
      description: "Replace sensitive data with realistic but fake values",
      fields: ["Email", "Phone", "Names"],
      example: "john.doe@email.com → user****@email.com"
    },
    {
      method: "Encryption",
      icon: <HiOutlineKey className="w-5 h-5 text-green-600" />,
      description: "Encrypt sensitive fields with reversible protection",
      fields: ["Customer ID", "Personal Info"],
      example: "john.doe@email.com → aB3$kL9@xM2pQ7"
    },
    {
      method: "Synthetic Data Generation",
      icon: <HiOutlineShieldCheck className="w-5 h-5 text-purple-600" />,
      description: "Generate statistically similar but completely artificial dataset",
      fields: ["All Fields"],
      example: "Maintains statistical properties while removing all personal data"
    }
  ];

  const anonymizedDataPreview = [
    {
      original: "john.doe@email.com",
      masked: "user****@email.com",
      encrypted: "aB3$kL9@xM2pQ7",
      synthetic: "alex.smith@email.com"
    },
    {
      original: "(555) 123-4567",
      masked: "(***) ***-4567",
      encrypted: "xY9$mK4@bN7vC2",
      synthetic: "(555) 987-6543"
    },
    {
      original: "John Smith",
      masked: "J*** S****",
      encrypted: "qR8$nL3@wE5tY1",
      synthetic: "Michael Johnson"
    }
  ];

  const privacyComplianceMetrics = [
    { regulation: "GDPR", compliance: 94, color: "text-green-600" },
    { regulation: "CCPA", compliance: 91, color: "text-green-600" },
    { regulation: "HIPAA", compliance: 87, color: "text-yellow-600" },
    { regulation: "SOX", compliance: 96, color: "text-green-600" }
  ];

  return (
    <AccordionSection
      icon={<HiOutlineShieldCheck className="w-5 h-5" />}
      title="Data Anonymization & Privacy"
      subtitle="Protect sensitive information while maintaining data utility for analysis"
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sensitive Data Detection */}
        <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
          <CardContent className="p-6">
            <h4 className="font-medium mb-4">Sensitive Data Detected</h4>
            <div className="space-y-3">
              {sensitiveDataDetected.map((item, index) => (
                <div 
                  key={index} 
                  className={`p-3 rounded-lg border ${item.riskColor}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">{item.field}</span>
                    <span className="text-xs px-2 py-1 rounded-full bg-white bg-opacity-70">
                      {item.risk} Risk
                    </span>
                  </div>
                  <div className="text-xs mb-1">
                    <strong>Count:</strong> {item.count.toLocaleString()} records
                  </div>
                  <div className="text-xs opacity-75">
                    {item.description}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Anonymization Methods */}
        <Card className={`${theme.cardBackground} ${theme.cardBorder}`}>
          <CardContent className="p-6">
            <h4 className="font-medium mb-4">Anonymization Options</h4>
            <div className="space-y-4">
              {anonymizationMethods.map((method, index) => (
                <div key={index} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-3 mb-2">
                    {method.icon}
                    <h5 className="font-medium">{method.method}</h5>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{method.description}</p>
                  <div className="text-xs text-gray-500 mb-2">
                    <strong>Applicable to:</strong> {method.fields.join(", ")}
                  </div>
                  <div className="text-xs bg-blue-50 p-2 rounded">
                    <strong>Example:</strong> {method.example}
                  </div>
                  <Button variant="outline" size="sm" className="w-full mt-3">
                    Apply {method.method}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Anonymization Preview */}
      <Card className={`mt-6 ${theme.cardBackground} ${theme.cardBorder}`}>
        <CardContent className="p-6">
          <h4 className="font-medium mb-4">Anonymization Preview</h4>
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200 rounded-lg">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Original Data</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Masked</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Encrypted</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Synthetic</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {anonymizedDataPreview.map((row, index) => (
                  <tr key={index}>
                    <td className="px-4 py-3 text-sm text-gray-900">{row.original}</td>
                    <td className="px-4 py-3 text-sm text-blue-900">{row.masked}</td>
                    <td className="px-4 py-3 text-sm text-green-600 font-mono">{row.encrypted}</td>
                    <td className="px-4 py-3 text-sm text-purple-600">{row.synthetic}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Privacy Compliance */}
      <Card className={`mt-6 ${theme.cardBackground} ${theme.cardBorder}`}>
        <CardContent className="p-6">
          <h4 className="font-medium mb-4">Privacy Compliance Score</h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {privacyComplianceMetrics.map((metric, index) => (
              <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
                <div className={`text-2xl font-bold ${metric.color}`}>{metric.compliance}%</div>
                <div className="text-sm text-gray-700">{metric.regulation} Compliance</div>
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        metric.compliance >= 90 ? 'bg-green-500' : 
                        metric.compliance >= 80 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${metric.compliance}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </AccordionSection>
  );
};

export default DataAnonymization;
