import React from "react";

const SectionHeader = ({ icon, title, subtitle }) => (
  <div className="text-center">
    <div className="flex justify-center mb-4">
      <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full">
        {icon}
      </div>
    </div>
    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
      {title}
    </h1>
    <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
      {subtitle}
    </p>
  </div>
);

export default SectionHeader;