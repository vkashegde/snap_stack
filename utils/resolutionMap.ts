export type Platform = 'appstore' | 'playstore' | 'both';

export interface DeviceResolution {
  id: string;
  name: string;
  width: number;
  height: number;
  platform: 'appstore' | 'playstore';
}

export const APP_STORE_DEVICES: DeviceResolution[] = [
  {
    id: 'iphone-6.7',
    name: 'iPhone 6.7"',
    width: 1290,
    height: 2796,
    platform: 'appstore',
  },
  {
    id: 'iphone-6.5',
    name: 'iPhone 6.5"',
    width: 1242,
    height: 2688,
    platform: 'appstore',
  },
  {
    id: 'ipad-12.9',
    name: 'iPad Pro 12.9" (6th Gen)',
    width: 2048,
    height: 2732,
    platform: 'appstore',
  },
];

export const PLAY_STORE_DEVICES: DeviceResolution[] = [
  {
    id: 'phone-16-9',
    name: 'Phone (16:9)',
    width: 1080,
    height: 1920,
    platform: 'playstore',
  },
  {
    id: 'tablet-7',
    name: '7" Tablet',
    width: 1200,
    height: 1920,
    platform: 'playstore',
  },
  {
    id: 'tablet-10',
    name: '10" Tablet',
    width: 1600,
    height: 2560,
    platform: 'playstore',
  },
];

export function getDevicesForPlatform(platform: Platform): DeviceResolution[] {
  switch (platform) {
    case 'appstore':
      return APP_STORE_DEVICES;
    case 'playstore':
      return PLAY_STORE_DEVICES;
    case 'both':
      return [...APP_STORE_DEVICES, ...PLAY_STORE_DEVICES];
    default:
      return [];
  }
}

export function getDeviceById(id: string): DeviceResolution | undefined {
  return [...APP_STORE_DEVICES, ...PLAY_STORE_DEVICES].find(
    (device) => device.id === id
  );
}
