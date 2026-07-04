export interface DevicePreset {
  id: string;
  name: string;
  width: number;
  height: number;
}

export const DEVICE_PRESETS: DevicePreset[] = [
  { id: "iphone-14-pro", name: "iPhone 14 Pro", width: 393, height: 852 },
  { id: "iphone-se", name: "iPhone SE", width: 375, height: 667 },
  { id: "pixel-8", name: "Pixel 8", width: 412, height: 915 },
  { id: "galaxy-s23", name: "Galaxy S23", width: 360, height: 780 },
  { id: "ipad-mini", name: "iPad Mini", width: 744, height: 1133 },
  { id: "ipad-pro-129", name: 'iPad Pro 12.9"', width: 1024, height: 1366 },
  { id: "macbook-air", name: "MacBook Air", width: 1280, height: 832 },
  { id: "desktop-hd", name: "Desktop HD", width: 1440, height: 900 },
];

export const DEFAULT_ACTIVE = ["iphone-14-pro", "ipad-pro-129", "macbook-air"];
