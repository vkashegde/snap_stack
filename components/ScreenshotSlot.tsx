'use client';

import { useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { DeviceResolution } from '@/utils/resolutionMap';
import { ScreenshotData } from '@/utils/zipExporter';

interface ScreenshotSlotProps {
  device: DeviceResolution;
  screenshot?: ScreenshotData;
  onUpload: (file: File) => void;
  onEdit: () => void;
}

export default function ScreenshotSlot({
  device,
  screenshot,
  onUpload,
  onEdit,
}: ScreenshotSlotProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
    },
    multiple: false,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        onUpload(acceptedFiles[0]);
      }
    },
  });

  const aspectRatio = device.width / device.height;

  return (
    <div
      {...getRootProps()}
      className={`
        relative border-2 border-dashed rounded-lg overflow-hidden cursor-pointer
        transition-all duration-200
        ${
          isDragActive
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
            : 'border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600'
        }
        ${screenshot ? 'border-solid' : ''}
      `}
      style={{
        aspectRatio: aspectRatio.toString(),
      }}
    >
      <input {...getInputProps()} />
      
      {screenshot ? (
        <div className="relative w-full h-full group">
          <img
            src={screenshot.imageUrl}
            alt={`${device.name} screenshot`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="opacity-0 group-hover:opacity-100 px-4 py-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg font-medium text-sm transition-opacity"
            >
              Edit
            </button>
          </div>
          <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
            {device.width} × {device.height}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-full p-4">
          <svg
            className="w-12 h-12 text-gray-400 dark:text-gray-600 mb-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          <div className="text-center">
            <div className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-1">
              {device.name}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-500">
              {device.width} × {device.height} px
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
