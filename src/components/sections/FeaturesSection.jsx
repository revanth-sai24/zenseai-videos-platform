"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { featureConfig } from "@/lib/modules-config";
import { useRouter } from "next/navigation";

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
  "Data Reconciliation": "/modules/data-reconciliation",
};

export default function FeaturesSection() {
  const features = Object.values(featureConfig);
  const router = useRouter();

  // function to navigate to feature page using useRouter
  // const navigateToFeature = (feature) => {
  //   const route = featureRoutes[feature.title] || `/modules/${feature.slug}`;
  //   router.push(route);
  // };

  return (
    <section className="bg-white">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6  pt-5 pb-5">
          {features.map((feature) => {
            const CardWrapper = feature.disabled ? 'div' : Link;
            const wrapperProps = feature.disabled 
              ? { className: "group block cursor-not-allowed" }
              : { href: featureRoutes[feature.title] || `/modules/${feature.slug}`, className: "group block" };
            
            return (
              <CardWrapper
                key={feature.slug}
                {...wrapperProps}
              >
                <Card className={`h-full transition-all duration-300 border bg-white ${
                  feature.disabled 
                    ? 'opacity-50 cursor-not-allowed border-gray-200' 
                    : 'hover:shadow-lg border-gray-200 hover:border-blue-800 cursor-pointer'
                }`}>
                  <CardHeader>
                    <CardTitle className={`text-xl transition-colors ${
                      feature.disabled 
                        ? 'text-gray-400' 
                        : 'text-gray-900 group-hover:text-blue-800'
                    }`}>
                      <div className="flex gap-2 mb-2 items-center">
                        <feature.icon className={`h-8 w-8 ${
                          feature.disabled ? 'text-gray-400' : 'text-blue-900'
                        }`} />
                        {feature.title}
                        {feature.disabled && (
                          <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
                            Coming Soon
                          </span>
                        )}
                      </div>
                    </CardTitle>
                    <CardDescription className={`text-base ${
                      feature.disabled ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      {feature.description.split(" ").map((word, idx) =>
                        word === "GenAI" ? (
                          <strong key={idx} className={`font-bold ${
                            feature.disabled ? 'text-gray-500' : 'text-black-700'
                          }`}>{word} </strong>
                        ) : (
                          word + " "
                        )
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className={`flex w-full text-sm transition-colors ${
                      feature.disabled 
                        ? 'text-gray-400' 
                        : 'text-gray-500 group-hover:text-blue-900'
                    }`}>
                      <span>{feature.disabled ? 'Not Available' : 'Explore Module →'}</span>
                    </div>
                  </CardContent>
                </Card>
              </CardWrapper>
            );
          })}
        </div>
      </div>
    </section>
  );
}
 