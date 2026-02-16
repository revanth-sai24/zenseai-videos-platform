"use client";

import { useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { HiPlay, HiArrowTopRightOnSquare } from "react-icons/hi2";

export default function VideoModal({ isOpen, onClose, module }) {
  const videoRef = useRef(null);
  
  useEffect(() => {
    // Reset video when modal closes
    if (!isOpen && videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [isOpen]);

  if (!module) return null;

  const IconComponent = module.icon;
  
  // Check if video is local or external
  const isLocalVideo = module.videoLink?.startsWith('/videos/');
  const isSharePointVideo = module.videoLink?.includes('sharepoint.com');
  
  // Convert local video path to API endpoint to prevent direct downloads
  const videoSrc = isLocalVideo 
    ? `/api/videos/${encodeURIComponent(module.videoLink.replace('/videos/', ''))}`
    : module.videoLink;

  const handleOpenExternalVideo = () => {
    window.open(module.videoLink, '_blank', 'noopener,noreferrer');
  };

  const handleOpenAdditionalVideo = () => {
    window.open(module.additionalVideoLink, '_blank', 'noopener,noreferrer');
  };  

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-none w-[100vw] h-[100vh] max-h-[100vh] overflow-hidden p-4 flex flex-col">
        <DialogHeader className="flex-shrink-0">
          {/* <DialogTitle className="text-xl md:text-2xl font-bold text-gray-900 flex items-center gap-3">
            <IconComponent className="h-7 w-7 md:h-8 md:w-8 text-blue-900 flex-shrink-0" />
            <span>{module.name}</span>
          </DialogTitle> */}
          {/* <DialogDescription className="mt-2 text-gray-600 text-sm md:text-base line-clamp-2">
            {module.description}
          </DialogDescription> */}
          {/* <div className="mt-2">
            <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 rounded-full font-medium text-xs">
              {module.category}
            </span>
          </div> */}
        </DialogHeader>

        <div className="flex-1 overflow-hidden min-h-0">
          {isLocalVideo ? (
            // Local video player with enhanced protection
            <div className="bg-black rounded-lg overflow-hidden w-full h-full select-none relative video-container no-select">
              <video 
                ref={videoRef}
                className="w-full h-full"
                controls
                controlsList="nodownload"
                disablePictureInPicture
                preload="metadata"
              >
                <source src={videoSrc} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          ) : (
            // External video button
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
              <p className="text-gray-600 mb-4 text-sm md:text-base">
                {isSharePointVideo 
                  ? "Click below to watch the demo video in SharePoint (authentication required)"
                  : "Click below to watch the demo video in a new window"
                }
              </p>
              <Button
                onClick={handleOpenExternalVideo}
                className="w-full bg-blue-900 hover:bg-blue-800 text-white"
                size="lg"
              >
                <HiPlay className="mr-2 h-5 w-5" />
                Watch Demo Video
                <HiArrowTopRightOnSquare className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}

          {module.additionalVideoLink && (
            <div className="mt-4">
              <Button
                onClick={handleOpenAdditionalVideo}
                variant="outline"
                className="w-full border-blue-900 text-blue-900 hover:bg-blue-50"
                size="lg"
              >
                <HiPlay className="mr-2 h-5 w-5" />
                Watch Manager View
                <HiArrowTopRightOnSquare className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
