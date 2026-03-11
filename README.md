# Snap Stack

A developer tool for generating perfectly sized screenshots for **Apple App Store** and **Google Play Store**. This tool provides a visual interface where developers can upload screenshots into device placeholders, adjust them with zoom and crop controls, and export correctly sized screenshots automatically.

## Features

- 🎯 **Multi-Platform Support**: Apple App Store (iOS, iPadOS, macOS) and Google Play Store (Android, Tablet)
- 📱 **Device-Specific Placeholders**: Pre-configured slots for all required device sizes
- 🖼️ **Image Editor**: Zoom, pan, and crop images within device frames
- 📦 **Drag & Drop Upload**: Easy file upload with drag and drop support
- 🔢 **Screenshot Ordering**: Reorder screenshots (1-5) with drag and drop
- 📥 **ZIP Export**: Export all screenshots organized by platform and device
- 🎨 **Dark Mode**: Full dark mode support
- ⚡ **Client-Side Only**: No backend required - everything runs in the browser

## Supported Devices

### Apple App Store
- iPhone 6.7" (1290 × 2796 px)
- iPhone 6.5" (1242 × 2688 px)
- iPad Pro 12.9" (2048 × 2732 px)

### Google Play Store
- Phone (16:9) (1080 × 1920 px)
- 7" Tablet (1200 × 1920 px)
- 10" Tablet (1600 × 2560 px)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Select Platform**: Choose Apple App Store, Google Play Store, or both
2. **Upload Screenshots**: Click on a device placeholder or drag and drop an image
3. **Edit Images**: Use the editor to zoom, pan, and crop your screenshots
4. **Reorder Screenshots**: Drag screenshots in the order manager (1-5)
5. **Export**: Click "Download ZIP" to get all screenshots organized by platform and device

## Project Structure

```
snap_stack/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main page
│   └── globals.css         # Global styles
├── components/
│   ├── DeviceSelector.tsx      # Platform selection
│   ├── ScreenshotSlot.tsx      # Individual device placeholder
│   ├── ScreenshotEditor.tsx    # Image editing modal
│   ├── ScreenshotGrid.tsx      # Grid of device slots
│   ├── ScreenshotOrderManager.tsx  # Screenshot ordering
│   └── ExportPanel.tsx          # Export controls
├── hooks/
│   └── useScreenshots.ts        # Screenshot state management
├── utils/
│   ├── resolutionMap.ts         # Device resolution definitions
│   ├── imageResize.ts           # Image processing utilities
│   └── zipExporter.ts           # ZIP export functionality
└── package.json
```

## Technologies

- **Next.js 14**: React framework
- **TypeScript**: Type safety
- **TailwindCSS**: Styling
- **react-dropzone**: File upload
- **react-easy-crop**: Image cropping
- **jszip**: ZIP file generation
- **file-saver**: File downloads

## Build

```bash
npm run build
npm start
```

## License

MIT
