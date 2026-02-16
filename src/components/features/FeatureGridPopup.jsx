// "use client";

// import { Card, CardContent } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { HiXMark, HiSquares2X2 } from "react-icons/hi2";
// import Link from "next/link";
// import { featureConfig } from "@/lib/modules-config";

// const featureRoutes = {
//   "Connection Manager": "/modules/connection-manager",
//   "Collect Source Metadata": "/modules/collect-source-metadata",
//   "Data Masking": "/modules/data-masking",
//   "Data Validation": "/modules/data-validation",
//   "Data Profiling": "/modules/data-profiling",
//   "Data Archival Policy": "/modules/data-archival",
//   "Data Quality": "/modules/data-quality",
//   "Data Migration": "/modules/data-migration",
//   "Knowledge Curation": "/modules/knowledge-curation",
//   "Tech Modernization": "/modules/tech-modernization",
//   "Data Ingestion": "/modules/data-ingestion",
//   "Data Transformation": "/modules/data-transformation",
//   "Data Modeling": "/modules/data-modeling",
//   "Data Secure IQ": "/modules/data-secure-iq",
//   "Synthetic Data Generator": "/modules/synthetic-data-generator",
// };

// export function FeatureGridPopup({ onClose }) {
//   const features = Object.values(featureConfig);

//   return (
//     <>
//       {/* Backdrop overlay */}
//       <div className="fixed inset-0 z-[998]" onClick={onClose} />

//       {/* Features popup box - positioned absolutely to the left */}
//       <div
//         className="fixed top-16 left-0 bg-background border rounded-lg shadow-2xl p-4 w-[500px] z-[999]"
//         onClick={(e) => e.stopPropagation()}
//       >
//         {/* Header */}
//         <div className="flex justify-between items-center mb-4">
//           <div className="flex items-center space-x-2">
//             <HiSquares2X2 className="h-5 w-5 text-primary" />
//             <h3 className="text-lg font-semibold">All Modules</h3>
//           </div>
//           <Button variant="ghost" size="icon" onClick={onClose}>
//             <HiXMark className="h-4 w-4" />
//           </Button>
//         </div>

//         {/* Features Grid */}
//         <div className="grid grid-cols-4 gap-3 max-h-[450px] ">
//           {features.map((feature) => (
//             <Link
//               key={feature.slug}
//               href={featureRoutes[feature.title] || `/modules/${feature.slug}`}
//               onClick={onClose}
//               className="block"
//             >
//               <div className="group p-3 rounded-lg hover:bg-accent transition-all duration-200 cursor-pointer text-center">
//                 <feature.icon className="h-8 w-8 text-primary mx-auto mb-2" />
//                 <h4 className="font-medium text-xs leading-tight mb-1 group-hover:text-primary transition-colors">
//                   {feature.title}
//                 </h4>
//               </div>

//             </Link>
//           ))}
//         </div>
//       </div>
//     </>
//   );
// }


"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HiXMark, HiSquares2X2 } from "react-icons/hi2";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { featureConfig } from "@/lib/modules-config";

const featureRoutes = {
  "Connection Manager": "/modules/connection-manager",
  "Collect Source Metadata": "/modules/collect-source-metadata",
  "Data Masking": "/modules/data-masking",
  "Data Validation": "/modules/data-validation",
  "Data Profiling": "/modules/data-profiling",
  "Data Archival Policy": "/modules/data-archival",
  "Data Quality": "/modules/data-quality",
  "Data Migration": "/modules/data-migration",
  "Knowledge Curation": "/modules/knowledge-curation",
  "Tech Modernization": "/modules/tech-modernization",
  "Data Ingestion": "/modules/data-ingestion",
  "Data Transformation": "/modules/data-transformation",
  "Data Modeling": "/modules/data-modeling",
  "Data Secure IQ": "/modules/data-secure-iq",
  "Synthetic Data Generator": "/modules/synthetic-data-generator",
};

export function FeatureGridPopup({ onClose }) {
  const features = Object.values(featureConfig);
  const pathname = usePathname();

  return (
    <>
      {/* Backdrop overlay */}
      <div className="fixed inset-0 z-[998]" onClick={onClose} />

      {/* Features popup box - positioned absolutely to the left */}
      <div
        className="fixed top-16 left-0 bg-background border rounded-lg shadow-2xl p-4 w-[500px] z-[999]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            <HiSquares2X2 className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">All Modules</h3>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <HiXMark className="h-4 w-4" />
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-4 gap-3 max-h-[450px] ">
          {features.map((feature) => {
            const featureRoute = featureRoutes[feature.title] || `/modules/${feature.slug}`;
            const isActive = pathname === featureRoute;
            const CardWrapper = feature.disabled ? 'div' : Link;
            const wrapperProps = feature.disabled 
              ? { className: "block cursor-not-allowed" }
              : { 
                  href: featureRoute,
                  onClick: onClose,
                  className: "block"
                };
            
            return (
              <CardWrapper
                key={feature.slug}
                {...wrapperProps}
              >
                <div 
                  className={`group p-3 rounded-lg transition-all duration-200 text-center ${
                    feature.disabled
                      ? "opacity-50 cursor-not-allowed"
                      : isActive 
                        ? "bg-primary/10 border border-primary/20 shadow-sm cursor-pointer" 
                        : "hover:bg-accent cursor-pointer"
                  }`}
                >
                  <feature.icon 
                    className={`h-8 w-8 mx-auto mb-2 transition-colors ${
                      feature.disabled
                        ? "text-gray-400"
                        : isActive ? "text-primary" : "text-primary group-hover:text-primary"
                    }`} 
                  />
                  <h4 
                    className={`font-medium text-xs leading-tight mb-1 transition-colors ${
                      feature.disabled
                        ? "text-gray-400"
                        : isActive 
                          ? "text-primary font-semibold" 
                          : "group-hover:text-primary"
                    }`}
                  >
                    {feature.title}
                  </h4>
                  {isActive && !feature.disabled && (
                    <div className="w-1 h-1 bg-primary rounded-full mx-auto mt-1" />
                  )}
                </div>
              </CardWrapper>
            );
          })}
        </div>
      </div>
    </>
  );
}