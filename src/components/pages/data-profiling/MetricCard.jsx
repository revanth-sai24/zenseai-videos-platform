import React from "react";
import { theme } from "@/app/(authenticated)/modules/data-profiling/theme";

const MetricCard = ({ label, value, color = 'blue', className = '' }) => (
  <div className={`${theme.metricCardBackground} rounded-lg p-6 ${theme.shadowSm} border ${theme.metricCardBorder} ${theme.metricCardHover} transition-shadow ${className}`}>
    <div className={`text-sm font-medium ${theme.textSecondary} mb-2`}>{label}</div>
    <div className={`text-3xl font-bold ${theme.textPrimary}`}>{value}</div>
  </div>
);

export default MetricCard;