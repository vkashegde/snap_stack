import { useState, useCallback } from 'react';
import { ScreenshotData } from '@/utils/zipExporter';
import { CropArea } from '@/utils/imageResize';
import { getImageDimensions, calculateInitialCrop } from '@/utils/imageResize';
import { DeviceResolution, getDeviceById } from '@/utils/resolutionMap';

export function useScreenshots() {
  const [screenshots, setScreenshots] = useState<Map<string, ScreenshotData[]>>(new Map());
  const [editingScreenshot, setEditingScreenshot] = useState<{
    deviceId: string;
    screenshotId: string;
  } | null>(null);

  const addScreenshot = useCallback(
    async (deviceId: string, file: File) => {
      const device = getDeviceById(deviceId);
      if (!device) return;

      const imageUrl = URL.createObjectURL(file);
      const dimensions = await getImageDimensions(file);
      const initialCrop = calculateInitialCrop(
        dimensions.width,
        dimensions.height,
        device.width,
        device.height
      );

      // Use functional update to ensure we get the latest state
      setScreenshots((prev) => {
        const newMap = new Map(prev);
        const existingScreenshots = newMap.get(deviceId) || [];
        
        // Calculate next order based on current state (not snapshot)
        // Find the highest order number to ensure uniqueness
        const maxOrder = existingScreenshots.length > 0
          ? Math.max(...existingScreenshots.map(s => s.order || 0))
          : 0;
        const nextOrder = maxOrder + 1;
        
        // Generate unique ID with timestamp and random
        const uniqueId = `${deviceId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        const screenshot: ScreenshotData = {
          id: uniqueId,
          deviceId,
          imageUrl,
          file,
          cropArea: initialCrop,
          zoom: 1,
          order: nextOrder,
        };

        // Create a new array with the new screenshot appended (immutable update)
        const updatedScreenshots = [...existingScreenshots, screenshot];
        newMap.set(deviceId, updatedScreenshots);
        return newMap;
      });

      // Don't auto-open editor for multiple uploads - let user choose
      // setEditingScreenshot({ deviceId, screenshotId: screenshot.id });
    },
    []
  );

  const updateScreenshot = useCallback(
    (deviceId: string, screenshotId: string, cropArea: CropArea, zoom: number) => {
      setScreenshots((prev) => {
        const newMap = new Map(prev);
        const deviceScreenshots = newMap.get(deviceId) || [];
        const updated = deviceScreenshots.map((s) =>
          s.id === screenshotId ? { ...s, cropArea, zoom } : s
        );
        newMap.set(deviceId, updated);
        return newMap;
      });
      setEditingScreenshot(null);
    },
    []
  );

  const updateScreenshotOrder = useCallback((updatedScreenshots: ScreenshotData[]) => {
    setScreenshots((prev) => {
      const newMap = new Map(prev);
      updatedScreenshots.forEach((screenshot) => {
        const deviceScreenshots = newMap.get(screenshot.deviceId) || [];
        const updated = deviceScreenshots.map((s) =>
          s.id === screenshot.id ? screenshot : s
        );
        newMap.set(screenshot.deviceId, updated);
      });
      return newMap;
    });
  }, []);

  const getAllScreenshots = useCallback((): ScreenshotData[] => {
    const all: ScreenshotData[] = [];
    screenshots.forEach((deviceScreenshots) => {
      all.push(...deviceScreenshots);
    });
    return all;
  }, [screenshots]);

  const deleteScreenshot = useCallback((deviceId: string, screenshotId: string) => {
    setScreenshots((prev) => {
      const newMap = new Map(prev);
      const deviceScreenshots = newMap.get(deviceId) || [];
      const screenshot = deviceScreenshots.find((s) => s.id === screenshotId);
      
      if (screenshot) {
        // Clean up object URL
        URL.revokeObjectURL(screenshot.imageUrl);
      }
      
      const filtered = deviceScreenshots.filter((s) => s.id !== screenshotId);
      if (filtered.length > 0) {
        newMap.set(deviceId, filtered);
      } else {
        newMap.delete(deviceId);
      }
      return newMap;
    });
  }, []);

  const resetAll = useCallback(() => {
    // Clean up object URLs
    screenshots.forEach((deviceScreenshots) => {
      deviceScreenshots.forEach((screenshot) => {
        URL.revokeObjectURL(screenshot.imageUrl);
      });
    });
    setScreenshots(new Map());
    setEditingScreenshot(null);
  }, [screenshots]);

  return {
    screenshots,
    editingScreenshot,
    addScreenshot,
    updateScreenshot,
    updateScreenshotOrder,
    getAllScreenshots,
    deleteScreenshot,
    resetAll,
    setEditingScreenshot,
  };
}
