'use client';

import { useState, useEffect } from 'react';
import { Platform, getDevicesForPlatform } from '@/utils/resolutionMap';
import { useScreenshots } from '@/hooks/useScreenshots';
import DeviceSelector from '@/components/DeviceSelector';
import DeviceList from '@/components/DeviceList';
import DevicePreview from '@/components/DevicePreview';
import ScreenshotCarousel from '@/components/ScreenshotCarousel';
import ScreenshotEditor from '@/components/ScreenshotEditor';
import { exportScreenshotsToZip } from '@/utils/zipExporter';

export default function Home() {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>('appstore');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [selectedScreenshotIndex, setSelectedScreenshotIndex] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(70);
  const [isExporting, setIsExporting] = useState(false);
  const devices = getDevicesForPlatform(selectedPlatform);

  const {
    screenshots,
    editingScreenshot,
    addScreenshot,
    updateScreenshot,
    getAllScreenshots,
    deleteScreenshot,
    resetAll,
    setEditingScreenshot,
  } = useScreenshots();

  const allScreenshots = getAllScreenshots();
  const editingData = editingScreenshot
    ? (() => {
        const deviceScreenshots = screenshots.get(editingScreenshot.deviceId) || [];
        return deviceScreenshots.find((s) => s.id === editingScreenshot.screenshotId);
      })()
    : null;

  const editingDevice = editingData
    ? devices.find((d) => d.id === editingData.deviceId)
    : null;

  // Auto-select first device if none selected
  useEffect(() => {
    if (devices.length > 0 && !selectedDeviceId) {
      setSelectedDeviceId(devices[0].id);
    } else if (selectedDeviceId && !devices.find((d) => d.id === selectedDeviceId)) {
      // If selected device is not in current platform, select first device
      setSelectedDeviceId(devices.length > 0 ? devices[0].id : null);
    }
  }, [devices, selectedDeviceId]);

  const selectedDevice = selectedDeviceId
    ? devices.find((d) => d.id === selectedDeviceId)
    : devices.length > 0
    ? devices[0]
    : null;

  const selectedDeviceScreenshots = selectedDevice
    ? (screenshots.get(selectedDevice.id) || []).sort((a, b) => (a.order || 0) - (b.order || 0))
    : [];

  const selectedDeviceScreenshot = selectedDeviceScreenshots[selectedScreenshotIndex] || null;
  
  // Debug: Log to verify selection is working
  // console.log('Selected index:', selectedScreenshotIndex, 'Screenshots:', selectedDeviceScreenshots.length, 'Selected:', selectedDeviceScreenshot?.id);

  // Reset screenshot index when device changes
  useEffect(() => {
    if (selectedDeviceId) {
      const deviceScreenshots = screenshots.get(selectedDeviceId) || [];
      // Always reset to first screenshot when switching devices
      if (deviceScreenshots.length > 0) {
        setSelectedScreenshotIndex(0);
      } else {
        setSelectedScreenshotIndex(0);
      }
    }
  }, [selectedDeviceId]);

  const handlePlatformChange = (platform: Platform) => {
    if (selectedPlatform === 'both') {
      setSelectedPlatform(platform);
    } else if (selectedPlatform === platform) {
      setSelectedPlatform('both');
    } else {
      setSelectedPlatform(platform);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportScreenshotsToZip(allScreenshots, devices);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-[1440px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-900 dark:bg-gray-100 rounded flex items-center justify-center relative">
                <div className="w-4 h-4 border-2 border-white dark:border-gray-900 rounded"></div>
                <div className="absolute top-0 right-0 w-2 h-2 bg-white dark:bg-gray-900 rounded-full"></div>
              </div>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Snap Stack
              </h1>
            </div>
            <nav className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                {isExporting && (
                  <svg
                    className="animate-spin h-5 w-5 text-gray-400"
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
                )}
                <button
                  onClick={handleExport}
                  disabled={isExporting || allScreenshots.length === 0}
                  className="px-4 py-2 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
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
                  Export ZIP
                </button>
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden justify-center" style={{ height: 'calc(100vh - 73px)' }}>
        <div className="max-w-[1440px] w-full flex">
          {/* Left Sidebar */}
          <div className="w-80 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-y-auto">
            <div className="p-6 space-y-8 pb-24">
            <DeviceSelector
              selectedPlatform={selectedPlatform}
              onPlatformChange={handlePlatformChange}
            />

            <div>
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Screenshots Assets
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {devices.length} Devices
              </p>
            </div>

            <DeviceList
              devices={devices}
              screenshots={screenshots}
              selectedDeviceId={selectedDeviceId}
              onDeviceSelect={(deviceId) => {
                setSelectedDeviceId(deviceId);
                // Reset to first screenshot when switching devices
                setSelectedScreenshotIndex(0);
              }}
              onUpload={addScreenshot}
              onEdit={(deviceId, screenshotId) =>
                setEditingScreenshot({ deviceId, screenshotId })
              }
              onDelete={deleteScreenshot}
            />

            <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
              <p>{allScreenshots.length} screenshots ready for export</p>
              <p>Optimized PNG, metadata generated.</p>
            </div>
            </div>
          </div>

          {/* Main Preview Area */}
          <div className="flex-1 bg-gray-50 dark:bg-gray-950 overflow-hidden flex flex-col">
            {selectedDevice && selectedDeviceScreenshots.length > 0 && (
              <ScreenshotCarousel
                screenshots={selectedDeviceScreenshots}
                selectedIndex={selectedScreenshotIndex}
                onSelect={setSelectedScreenshotIndex}
                onEdit={(screenshotId) =>
                  setEditingScreenshot({
                    deviceId: selectedDevice.id,
                    screenshotId,
                  })
                }
                onDelete={
                  selectedDeviceScreenshots.length > 0
                    ? (screenshotId) => {
                        deleteScreenshot(selectedDevice.id, screenshotId);
                        // Adjust index if needed
                        if (selectedScreenshotIndex >= selectedDeviceScreenshots.length - 1) {
                          setSelectedScreenshotIndex(Math.max(0, selectedDeviceScreenshots.length - 2));
                        }
                      }
                    : undefined
                }
                onAdd={() => {
                  // Trigger file input - this will be handled by DevicePreview's dropzone
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/*';
                  input.multiple = true;
                  input.onchange = async (e) => {
                    const files = (e.target as HTMLInputElement).files;
                    if (files && selectedDevice) {
                      // Process files sequentially to avoid race conditions
                      const fileArray = Array.from(files);
                      for (const file of fileArray) {
                        await addScreenshot(selectedDevice.id, file);
                      }
                    }
                  };
                  input.click();
                }}
              />
            )}
            <DevicePreview
              key={`${selectedDevice?.id}-${selectedDeviceScreenshot?.id || 'none'}-${selectedScreenshotIndex}`}
              device={selectedDevice || null}
              screenshot={selectedDeviceScreenshot}
              zoomLevel={zoomLevel}
              onZoomChange={setZoomLevel}
              onUpload={selectedDevice ? (file) => addScreenshot(selectedDevice.id, file) : undefined}
              onEdit={
                selectedDevice && selectedDeviceScreenshot
                  ? () =>
                      setEditingScreenshot({
                        deviceId: selectedDevice.id,
                        screenshotId: selectedDeviceScreenshot.id,
                      })
                  : undefined
              }
              onReset={resetAll}
              onExport={handleExport}
              isExporting={isExporting}
              screenshotCount={allScreenshots.length}
            />
          </div>
        </div>
      </main>

      {/* Screenshot Editor Modal */}
      {editingData && editingDevice && (
        <ScreenshotEditor
          imageUrl={editingData.imageUrl}
          device={editingDevice}
          initialCrop={editingData.cropArea}
          initialZoom={editingData.zoom}
          onSave={(cropArea, zoom) =>
            updateScreenshot(editingData.deviceId, editingData.id, cropArea, zoom)
          }
          onCancel={() => setEditingScreenshot(null)}
        />
      )}
    </div>
  );
}
