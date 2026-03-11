'use client';

import { useDropzone } from 'react-dropzone';
import { DeviceResolution } from '@/utils/resolutionMap';
import { ScreenshotData } from '@/utils/zipExporter';
import { MdEdit } from 'react-icons/md';

interface DeviceCardProps {
  device: DeviceResolution;
  screenshots: ScreenshotData[];
  isSelected: boolean;
  onSelect: () => void;
  onUpload: (file: File) => void;
  onEdit: (screenshotId: string) => void;
  onDelete?: (screenshotId: string) => void;
}

export default function DeviceCard({
  device,
  screenshots,
  isSelected,
  onSelect,
  onUpload,
  onEdit,
  onDelete,
}: DeviceCardProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
    },
    multiple: true, // Allow multiple files
    onDrop: async (acceptedFiles) => {
      // Process files sequentially to avoid race conditions
      for (const file of acceptedFiles) {
        await onUpload(file);
      }
    },
  });

  const aspectRatio = device.width / device.height;
  const cardHeight = 240;

  return (
    <div
      className={`
        relative border-2 rounded-xl overflow-hidden transition-all group
        ${
          isSelected
            ? 'border-gray-900 dark:border-gray-100 ring-2 ring-gray-900 dark:ring-gray-100 ring-offset-1'
            : 'border-dashed border-gray-300 dark:border-gray-700 hover:border-gray-500 dark:hover:border-gray-500'
        }
        ${screenshots.length > 0 && !isSelected ? 'border-solid' : ''}
        ${isDragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : ''}
      `}
      style={{
        height: `${cardHeight}px`,
      }}
    >
      {screenshots.length > 0 ? (
        <div className="relative w-full h-full cursor-pointer" onClick={onSelect}>
          {/* Main screenshot preview */}
          <img
            src={screenshots[0].imageUrl}
            alt={`${device.name} screenshot`}
            className="w-full h-full object-cover"
          />
          
          {/* Overlay with info and actions */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex flex-col justify-between p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="text-white text-sm font-semibold mb-1.5">{device.name}</div>
                <div className="text-white/90 text-xs font-medium">{device.width} × {device.height} px</div>
              </div>
              {screenshots.length > 1 && (
                <div className="bg-black/80 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-md shadow-sm">
                  {screenshots.length} screenshots
                </div>
              )}
            </div>
            
            {/* Screenshot thumbnails at bottom */}
            {screenshots.length > 1 && (
              <div className="flex gap-2 mt-3">
                {screenshots.slice(0, 4).map((screenshot, index) => (
                  <div
                    key={screenshot.id}
                    className="relative w-14 h-14 rounded-lg border-2 border-white/60 overflow-hidden flex-shrink-0 shadow-sm"
                  >
                    <img
                      src={screenshot.imageUrl}
                      alt={`Screenshot ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {index === 3 && screenshots.length > 4 && (
                      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center text-white text-xs font-semibold">
                        +{screenshots.length - 4}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Edit button - center on hover */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(screenshots[0].id);
              }}
              className="w-14 h-14 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-900 dark:text-gray-100 shadow-xl hover:scale-110 transition-transform border border-gray-200 dark:border-gray-700"
              title="Edit screenshot"
            >
              <MdEdit className="w-6 h-6" />
            </button>
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          onClick={onSelect}
          className="flex flex-col items-center justify-center h-full p-4 bg-gray-50 dark:bg-gray-900 cursor-pointer"
        >
          <input {...getInputProps()} />
          <div className={`w-12 h-12 border-2 border-dashed border-gray-400 dark:border-gray-600 rounded-lg flex items-center justify-center mb-3 ${isDragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : ''}`}>
            <svg
              className="w-6 h-6 text-gray-400 dark:text-gray-600"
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
          </div>
          <div className="text-center">
            <div className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-1">
              {device.name}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-500">
              {device.width} × {device.height} px
            </div>
            <div className="text-xs text-gray-400 dark:text-gray-600 mt-1">
              Upload 4-5 screenshots
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
