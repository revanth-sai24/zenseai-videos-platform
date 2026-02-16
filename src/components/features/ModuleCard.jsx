"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HiPlay } from "react-icons/hi2";

export default function ModuleCard({ module, onWatchVideo }) {
  const IconComponent = module.icon;
  
  return (
    <Card className="h-full transition-all duration-300 border bg-white hover:shadow-lg border-gray-200 hover:border-blue-900 cursor-pointer group flex flex-col relative">
      <CardHeader className="flex-grow">
        <CardTitle className="text-xl transition-colors text-gray-900 group-hover:text-blue-900">
          <div className="flex gap-3 mb-2 items-start">
            <IconComponent className="h-8 w-8 text-blue-900 flex-shrink-0 mt-1" />
            <div className="flex-1">
              {module.name}
            </div>
          </div>
        </CardTitle>
        <CardDescription className="text-sm text-gray-600 line-clamp-4" title={module.description}>
          {module.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="mt-auto">
        <div className="flex flex-col gap-2">
          <div className="text-xs text-muted-foreground mb-2">
            <span className="inline-block px-2 py-1 bg-blue-50 text-blue-700 rounded-full font-medium">
              {module.category}
            </span>
          </div>
          <Button
            onClick={() => onWatchVideo(module)}
            className="w-full bg-blue-900 hover:bg-blue-800 text-white transition-colors"
          >
            <HiPlay className="mr-2 h-4 w-4" />
            Watch Demo
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
