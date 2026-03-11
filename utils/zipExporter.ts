import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { DeviceResolution } from './resolutionMap';
import { resizeImageToExactSize } from './imageResize';
import { CropArea } from './imageResize';

export interface ScreenshotData {
  id: string;
  deviceId: string;
  imageUrl: string;
  file: File;
  cropArea?: CropArea;
  zoom?: number;
  order?: number;
}

export async function exportScreenshotsToZip(
  screenshots: ScreenshotData[],
  devices: DeviceResolution[]
): Promise<void> {
  const zip = new JSZip();
  const appstoreFolder = zip.folder('appstore');
  const playstoreFolder = zip.folder('playstore');

  // Group screenshots by device
  const screenshotsByDevice = new Map<string, ScreenshotData[]>();
  screenshots.forEach((screenshot) => {
    const deviceScreenshots = screenshotsByDevice.get(screenshot.deviceId) || [];
    deviceScreenshots.push(screenshot);
    screenshotsByDevice.set(screenshot.deviceId, deviceScreenshots);
  });

  // Process each device
  for (const device of devices) {
    const deviceScreenshots = screenshotsByDevice.get(device.id) || [];
    
    if (deviceScreenshots.length === 0) continue;

    // Sort by order if available
    deviceScreenshots.sort((a, b) => (a.order || 0) - (b.order || 0));

    // Create device folder
    const folder = device.platform === 'appstore' ? appstoreFolder : playstoreFolder;
    const deviceFolder = folder?.folder(device.id);

    // Process each screenshot for this device
    for (let i = 0; i < deviceScreenshots.length; i++) {
      const screenshot = deviceScreenshots[i];
      const filename = `screenshot-${i + 1}.png`;

      try {
        const blob = await resizeImageToExactSize(
          screenshot.imageUrl,
          device.width,
          device.height,
          screenshot.cropArea,
          screenshot.zoom || 1
        );

        deviceFolder?.file(filename, blob);
      } catch (error) {
        console.error(`Error processing screenshot ${screenshot.id}:`, error);
      }
    }
  }

  // Generate ZIP and download
  const blob = await zip.generateAsync({ type: 'blob' });
  saveAs(blob, 'screenshots-export.zip');
}
