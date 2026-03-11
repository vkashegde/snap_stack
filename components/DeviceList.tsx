'use client';

import { DeviceResolution } from '@/utils/resolutionMap';
import { ScreenshotData } from '@/utils/zipExporter';
import DeviceCard from './DeviceCard';

interface DeviceListProps {
  devices: DeviceResolution[];
  screenshots: Map<string, ScreenshotData[]>;
  selectedDeviceId: string | null;
  onDeviceSelect: (deviceId: string) => void;
  onUpload: (deviceId: string, file: File) => void;
  onEdit: (deviceId: string, screenshotId: string) => void;
  onDelete?: (deviceId: string, screenshotId: string) => void;
}

export default function DeviceList({
  devices,
  screenshots,
  selectedDeviceId,
  onDeviceSelect,
  onUpload,
  onEdit,
  onDelete,
}: DeviceListProps) {
  const devicesByPlatform = devices.reduce(
    (acc, device) => {
      if (!acc[device.platform]) {
        acc[device.platform] = [];
      }
      acc[device.platform].push(device);
      return acc;
    },
    {} as Record<'appstore' | 'playstore', DeviceResolution[]>
  );

  return (
    <div className="space-y-8">
      {devicesByPlatform.appstore && devicesByPlatform.appstore.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-4 uppercase tracking-wide">
            IPHONE DEVICES
          </h3>
          <div className="space-y-4">
            {devicesByPlatform.appstore
              .filter((d) => d.id.includes('iphone'))
              .map((device) => {
                const deviceScreenshots = screenshots.get(device.id) || [];

                return (
                  <DeviceCard
                    key={device.id}
                    device={device}
                    screenshots={deviceScreenshots}
                    isSelected={selectedDeviceId === device.id}
                    onSelect={() => onDeviceSelect(device.id)}
                    onUpload={(file) => onUpload(device.id, file)}
                    onEdit={(screenshotId) => onEdit(device.id, screenshotId)}
                    onDelete={onDelete ? (screenshotId) => onDelete(device.id, screenshotId) : undefined}
                  />
                );
              })}
          </div>
        </div>
      )}

      {devicesByPlatform.appstore && devicesByPlatform.appstore.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-4 uppercase tracking-wide">
            IPAD DEVICES
          </h3>
          <div className="space-y-4">
            {devicesByPlatform.appstore
              .filter((d) => d.id.includes('ipad'))
              .map((device) => {
                const deviceScreenshots = screenshots.get(device.id) || [];

                return (
                  <DeviceCard
                    key={device.id}
                    device={device}
                    screenshots={deviceScreenshots}
                    isSelected={selectedDeviceId === device.id}
                    onSelect={() => onDeviceSelect(device.id)}
                    onUpload={(file) => onUpload(device.id, file)}
                    onEdit={(screenshotId) => onEdit(device.id, screenshotId)}
                    onDelete={onDelete ? (screenshotId) => onDelete(device.id, screenshotId) : undefined}
                  />
                );
              })}
          </div>
        </div>
      )}

      {devicesByPlatform.playstore && devicesByPlatform.playstore.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-4 uppercase tracking-wide">
            ANDROID DEVICES
          </h3>
          <div className="space-y-4">
            {devicesByPlatform.playstore.map((device) => {
              const deviceScreenshots = screenshots.get(device.id) || [];

              return (
                <DeviceCard
                  key={device.id}
                  device={device}
                  screenshots={deviceScreenshots}
                  isSelected={selectedDeviceId === device.id}
                  onSelect={() => onDeviceSelect(device.id)}
                  onUpload={(file) => onUpload(device.id, file)}
                  onEdit={(screenshotId) => onEdit(device.id, screenshotId)}
                  onDelete={onDelete ? (screenshotId) => onDelete(device.id, screenshotId) : undefined}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
