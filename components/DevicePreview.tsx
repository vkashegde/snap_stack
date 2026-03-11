'use client';

import { useState, useEffect } from 'react';
import { DeviceResolution } from '@/utils/resolutionMap';
import { ScreenshotData } from '@/utils/zipExporter';
import { useDropzone } from 'react-dropzone';
import { createPreviewImage } from '@/utils/imagePreview';
import { MdEdit } from 'react-icons/md';

interface DevicePreviewProps {
  device: DeviceResolution | null;
  screenshot: ScreenshotData | undefined;
  zoomLevel: number;
  onZoomChange: (zoom: number) => void;
  onUpload?: (file: File) => Promise<void>;
  onEdit?: () => void;
  onReset?: () => void;
  onExport?: () => void;
  isExporting?: boolean;
  screenshotCount?: number;
}

// Cache for preview images
const previewCache = new Map<string, string>();

export default function DevicePreview({
  device,
  screenshot,
  zoomLevel,
  onZoomChange,
  onUpload,
  onEdit,
  onReset,
  onExport,
  isExporting = false,
  screenshotCount = 0,
}: DevicePreviewProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Generate preview with crop applied
  useEffect(() => {
    if (screenshot && screenshot.cropArea) {
      const cacheKey = `${screenshot.id}-${screenshot.cropArea.x}-${screenshot.cropArea.y}-${screenshot.cropArea.width}-${screenshot.cropArea.height}`;
      
      if (previewCache.has(cacheKey)) {
        setPreviewUrl(previewCache.get(cacheKey)!);
      } else {
        createPreviewImage(screenshot.imageUrl, screenshot.cropArea)
          .then((url) => {
            previewCache.set(cacheKey, url);
            setPreviewUrl(url);
          })
          .catch((error) => {
            console.error('Failed to create preview:', error);
            setPreviewUrl(screenshot.imageUrl);
          });
      }
    } else if (screenshot) {
      setPreviewUrl(screenshot.imageUrl);
    } else {
      setPreviewUrl(null);
    }
  }, [screenshot]);

  const { getRootProps, getInputProps } = useDropzone({
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
    },
    multiple: true, // Allow multiple files
    onDrop: async (acceptedFiles) => {
      if (acceptedFiles.length > 0 && onUpload) {
        // Process files sequentially to avoid race conditions
        for (const file of acceptedFiles) {
          await onUpload(file);
        }
      }
    },
    noClick: false, // Always allow clicking to add more
  });

  if (!device) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-gray-400 dark:text-gray-600">
          <p className="text-lg mb-2">Select a device to preview</p>
          <p className="text-sm">Choose a device from the sidebar to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Top Bar */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <svg
                className="w-5 h-5 text-gray-600 dark:text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="range"
                min="25"
                max="100"
                value={zoomLevel}
                onChange={(e) => onZoomChange(Number(e.target.value))}
                className="w-24"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400 w-10">
                {zoomLevel}%
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {onReset && (
              <button
                onClick={onReset}
                className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
              >
                Reset All
              </button>
            )}
            {onExport && (
              <button
                onClick={onExport}
                disabled={isExporting || screenshotCount === 0}
                className="px-4 py-1.5 text-sm font-medium text-white bg-gray-900 dark:bg-gray-100 dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {isExporting ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Exporting...
                  </>
                ) : (
                  <>
                    Download All
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                      />
                    </svg>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Preview Area */}
      <div className="flex-1 flex items-start justify-center p-8 bg-gray-50 dark:bg-gray-950 overflow-auto">
        <div
          {...getRootProps()}
          className="relative"
          style={{
            transform: `scale(${zoomLevel / 100})`,
            transformOrigin: 'center',
            transition: 'transform 0.2s',
          }}
        >
          <input {...getInputProps()} />
          
          {(() => {
            // Calculate proportional size based on device dimensions
            // Scale devices relative to their actual pixel dimensions
            const baseHeight = 600;
            const aspectRatio = device.width / device.height;
            
            // For iPhones, use height directly to distinguish sizes
            // iPhone 6.5": 2688px height, iPhone 6.7": 2796px height
            const isIPhone = device.id.includes('iphone');
            
            let sizeMultiplier: number;
            if (isIPhone) {
              // iPhone-specific scaling: make 6.7" noticeably larger than 6.5"
              const iphone6_5_height = 2688;
              const iphone6_7_height = 2796;
              // Scale from 0.85x (6.5") to 1.0x (6.7")
              const normalized = (device.height - iphone6_5_height) / (iphone6_7_height - iphone6_5_height);
              sizeMultiplier = 0.85 + (normalized * 0.15);
            } else {
              // For other devices (iPad, Android), use a general scaling
              // Scale based on total pixel area relative to a reference
              const referenceArea = 1290 * 2796; // iPhone 6.7" area
              const deviceArea = device.width * device.height;
              const areaRatio = deviceArea / referenceArea;
              // Scale from 0.9x to 1.2x based on area
              sizeMultiplier = Math.min(1.2, Math.max(0.9, 0.9 + (areaRatio - 0.5) * 0.6));
            }
              
            const scaledHeight = baseHeight * sizeMultiplier;
            const scaledWidth = scaledHeight * aspectRatio;
            
            return screenshot ? (
              <div className="relative">
                {/* iPhone Mockup Frame */}
                <div className="relative bg-gray-900 dark:bg-gray-800 rounded-[3rem] p-3 shadow-2xl">
                  {/* Notch */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-gray-900 dark:bg-gray-800 rounded-b-2xl z-10"></div>
                  
                  {/* Screen */}
                  <div
                    className="relative bg-gray-100 dark:bg-gray-700 rounded-[2.5rem] overflow-hidden"
                    style={{
                      width: `${scaledWidth}px`,
                      height: `${scaledHeight}px`,
                    }}
                  >
                  <img
                    src={previewUrl || screenshot.imageUrl}
                    alt={`${device.name} preview`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onEdit) onEdit();
                      }}
                      className="w-14 h-14 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-900 dark:text-gray-100 shadow-xl hover:scale-110 transition-transform"
                      title="Edit screenshot"
                    >
                      <MdEdit className="w-7 h-7" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative">
              {/* iPhone Mockup Frame - Empty */}
              <div className="relative bg-gray-900 dark:bg-gray-800 rounded-[3rem] p-3 shadow-2xl">
                {/* Notch */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-gray-900 dark:bg-gray-800 rounded-b-2xl z-10"></div>
                
                {/* Screen */}
                <div
                  className="relative bg-gray-100 dark:bg-gray-700 rounded-[2.5rem] overflow-hidden flex items-center justify-center"
                  style={{
                    width: `${scaledWidth}px`,
                    height: `${scaledHeight}px`,
                  }}
                >
                  <div className="text-center">
                    {/* Placeholder icon - mountain landscape */}
                    <div className="w-32 h-32 mx-auto mb-4 relative">
                      <svg
                        className="w-full h-full text-gray-300 dark:text-gray-600"
                        viewBox="0 0 100 100"
                        fill="currentColor"
                      >
                        {/* Mountain */}
                        <path d="M20 80 L50 30 L80 80 Z" />
                        {/* Sun */}
                        <circle cx="75" cy="25" r="8" />
                      </svg>
                    </div>
                    <div className="text-gray-500 dark:text-gray-400 font-medium text-sm mb-1">
                      PREVIEW MODE
                    </div>
                  </div>
                </div>
              </div>
            </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
