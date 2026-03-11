'use client';

import { Platform } from '@/utils/resolutionMap';

interface DeviceSelectorProps {
  selectedPlatform: Platform;
  onPlatformChange: (platform: Platform) => void;
}

export default function DeviceSelector({
  selectedPlatform,
  onPlatformChange,
}: DeviceSelectorProps) {
  return (
    <div className="mb-6">
      <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">
        TARGET PLATFORMS
      </h3>
      <div className="flex flex-col gap-3">
        <button
          onClick={() => onPlatformChange('appstore')}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all w-full ${
            selectedPlatform === 'appstore' || selectedPlatform === 'both'
              ? 'border-gray-900 dark:border-gray-100 bg-white dark:bg-gray-900'
              : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900'
          }`}
        >
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C1.79 15.25 2.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
          </svg>
          <div className="text-left">
            <div className="font-medium text-sm">Apple App Store</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              iOS, iPadOS, macOS
            </div>
          </div>
          {(selectedPlatform === 'appstore' || selectedPlatform === 'both') && (
            <svg
              className="w-5 h-5 text-green-600 dark:text-green-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </button>

        <button
          onClick={() => onPlatformChange('playstore')}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all w-full ${
            selectedPlatform === 'playstore' || selectedPlatform === 'both'
              ? 'border-gray-900 dark:border-gray-100 bg-white dark:bg-gray-900'
              : 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900'
          }`}
        >
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z" />
          </svg>
          <div className="text-left">
            <div className="font-medium text-sm">Google Play</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              Android, Tablet
            </div>
          </div>
          {(selectedPlatform === 'playstore' || selectedPlatform === 'both') && (
            <svg
              className="w-5 h-5 text-green-600 dark:text-green-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
