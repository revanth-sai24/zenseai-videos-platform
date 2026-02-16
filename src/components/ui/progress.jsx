import React from 'react';

const Progress = ({ value = 0, className = '' }) => (
  <div className={`w-full bg-gray-200 rounded h-2 overflow-hidden ${className}`}>
    <div
      className="bg-blue-900 h-full transition-all duration-300"
      style={{ width: `${value}%` }}
    />
  </div>
);

export { Progress };
export default Progress;
