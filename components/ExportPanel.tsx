'use client';

import { useState } from 'react';
import { ScreenshotData } from '@/utils/zipExporter';
import { DeviceResolution } from '@/utils/resolutionMap';
import { exportScreenshotsToZip } from '@/utils/zipExporter';

interface ExportPanelProps {
  screenshots: ScreenshotData[];
  devices: DeviceResolution[];
  onReset: () => void;
}

export default function ExportPanel({
  screenshots,
  devices,
  onReset,
}: ExportPanelProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportSize, setExportSize] = useState<string>('');

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Calculate approximate size before export
      const estimatedSizeMB = (screenshots.length * 2.5).toFixed(1);
      setExportSize(`${estimatedSizeMB} MB`);
      
      await exportScreenshotsToZip(screenshots, devices);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
      setExportSize('');
    } finally {
      setIsExporting(false);
    }
  };

  const screenshotCount = screenshots.length;

  return (
    <div className="px-6 py-4 flex items-center justify-between w-full">
      <button
        onClick={onReset}
        className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
      >
        Reset All
      </button>

      <button
        onClick={handleExport}
        disabled={isExporting || screenshotCount === 0}
        className="px-6 py-2 text-sm font-medium text-white bg-gray-900 dark:bg-gray-100 dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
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
            Download All{exportSize ? ` (${exportSize})` : ''}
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
                d="M9 5l7 7-7 7"
              />
            </svg>
          </>
        )}
      </button>
    </div>
  );
}
