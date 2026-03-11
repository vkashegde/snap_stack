'use client';

import { useState, useCallback, useEffect } from 'react';
import Cropper from 'react-easy-crop';
import { Area, Point } from 'react-easy-crop/types';
import { CropArea } from '@/utils/imageResize';
import { DeviceResolution } from '@/utils/resolutionMap';
import { MdClose, MdRefresh, MdFitScreen, MdSave } from 'react-icons/md';

interface ScreenshotEditorProps {
  imageUrl: string;
  device: DeviceResolution;
  initialCrop?: CropArea;
  initialZoom?: number;
  onSave: (cropArea: CropArea, zoom: number) => void;
  onCancel: () => void;
}

export default function ScreenshotEditor({
  imageUrl,
  device,
  initialCrop,
  initialZoom = 1,
  onSave,
  onCancel,
}: ScreenshotEditorProps) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(initialZoom);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null);

  // Get image dimensions on load
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setImageSize({ width: img.width, height: img.height });
    };
    img.src = imageUrl;
  }, [imageUrl]);

  // Initialize croppedAreaPixels from initialCrop if available
  useEffect(() => {
    if (initialCrop && imageSize && !croppedAreaPixels) {
      // Convert initialCrop to react-easy-crop Area format
      setCroppedAreaPixels({
        x: initialCrop.x,
        y: initialCrop.y,
        width: initialCrop.width,
        height: initialCrop.height,
      });
    }
  }, [initialCrop, imageSize, croppedAreaPixels]);

  const onCropComplete = useCallback(
    (croppedArea: Area, croppedAreaPixels: Area) => {
      // croppedAreaPixels is already in original image coordinates
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  const handleSave = () => {
    if (croppedAreaPixels && imageSize) {
      // croppedAreaPixels from react-easy-crop is already in original image pixel coordinates
      // Ensure values are within image bounds
      const cropArea: CropArea = {
        x: Math.max(0, Math.min(Math.round(croppedAreaPixels.x), imageSize.width)),
        y: Math.max(0, Math.min(Math.round(croppedAreaPixels.y), imageSize.height)),
        width: Math.max(1, Math.min(Math.round(croppedAreaPixels.width), imageSize.width)),
        height: Math.max(1, Math.min(Math.round(croppedAreaPixels.height), imageSize.height)),
      };
      onSave(cropArea, zoom);
    } else if (initialCrop) {
      // If no crop area set yet, use the initial crop
      onSave(initialCrop, zoom);
    }
  };

  const handleFitToFrame = () => {
    setZoom(1);
    setCrop({ x: 0, y: 0 });
  };

  const handleReset = () => {
    setZoom(initialZoom);
    setCrop({ x: 0, y: 0 });
  };

  const aspectRatio = device.width / device.height;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Edit Screenshot - {device.name}</h2>
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <MdClose className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 relative bg-gray-100 dark:bg-gray-800" style={{ minHeight: '400px' }}>
          <Cropper
            image={imageUrl}
            crop={crop}
            zoom={zoom}
            aspect={aspectRatio}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
            cropShape="rect"
            showGrid={true}
            restrictPosition={false}
            style={{
              containerStyle: {
                width: '100%',
                height: '100%',
              },
            }}
          />
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-4 mb-4">
            <label className="text-sm font-medium flex items-center gap-2">
              <span>Zoom:</span>
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="flex-1"
              />
              <span className="text-xs text-gray-500 w-12">{Math.round(zoom * 100)}%</span>
            </label>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={handleReset}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center gap-2"
            >
              <MdRefresh className="w-4 h-4" />
              Reset
            </button>
            <button
              onClick={handleFitToFrame}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center gap-2"
            >
              <MdFitScreen className="w-4 h-4" />
              Fit to Frame
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-sm font-medium text-white bg-gray-900 dark:bg-gray-100 dark:text-gray-900 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-200 flex items-center gap-2"
            >
              <MdSave className="w-4 h-4" />
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
