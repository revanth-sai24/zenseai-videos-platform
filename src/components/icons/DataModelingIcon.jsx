import React from 'react';

const DataModelingIcon = ({ className = "w-6 h-6", ...props }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      {...props}
    >
      {/* Database cylinder */}
      <ellipse cx="12" cy="6" rx="8" ry="2" fill="currentColor" />
      <path
        d="M4 6v12c0 1.1 3.6 2 8 2s8-.9 8-2V6"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
      />
      <ellipse cx="12" cy="12" rx="8" ry="0.5" fill="currentColor" />
      <ellipse cx="12" cy="18" rx="8" ry="2" fill="currentColor" />
      
      {/* Connection ports/plugs */}
      <rect x="8" y="2" width="2" height="2" rx="0.3" fill="currentColor" />
      <rect x="11" y="1" width="2" height="2" rx="0.3" fill="currentColor" />
      <rect x="14" y="2" width="2" height="2" rx="0.3" fill="currentColor" />
      
      {/* Connection lines */}
      <path
        d="M9 4v1.5C9 6.3 8.3 7 7.5 7S6 6.3 6 5.5V4"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M12 3v3"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M15 4v1.5C15 6.3 15.7 7 16.5 7S18 6.3 18 5.5V4"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
      />
      
      {/* Indicator dot */}
      <circle cx="6" cy="12" r="1" fill="currentColor" />
    </svg>
  );
};

export default DataModelingIcon;
