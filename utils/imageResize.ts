export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ImageData {
  file: File;
  url: string;
  cropArea?: CropArea;
  zoom?: number;
}

/**
 * Creates a canvas element and draws the image with crop and zoom applied
 * cropArea should be in pixels relative to the original image
 */
export function createImageCanvas(
  imageUrl: string,
  targetWidth: number,
  targetHeight: number,
  cropArea: CropArea,
  zoom: number = 1
): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      // Ensure crop area is within image bounds
      const sourceX = Math.max(0, Math.min(cropArea.x, img.width));
      const sourceY = Math.max(0, Math.min(cropArea.y, img.height));
      const sourceWidth = Math.min(cropArea.width, img.width - sourceX);
      const sourceHeight = Math.min(cropArea.height, img.height - sourceY);

      // Use high-quality image scaling
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Draw the cropped portion of the image, scaled to target dimensions
      ctx.drawImage(
        img,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        0,
        0,
        targetWidth,
        targetHeight
      );

      resolve(canvas);
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = imageUrl;
  });
}

/**
 * Resizes an image to exact dimensions while maintaining quality
 */
export async function resizeImageToExactSize(
  imageUrl: string,
  width: number,
  height: number,
  cropArea?: CropArea,
  zoom: number = 1
): Promise<Blob> {
  const canvas = await createImageCanvas(
    imageUrl,
    width,
    height,
    cropArea || { x: 0, y: 0, width, height },
    zoom
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to create blob'));
        }
      },
      'image/png',
      1.0 // Maximum quality
    );
  });
}

/**
 * Gets image dimensions from a file
 */
export function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.width, height: img.height });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Calculates initial crop area to fit image within device frame
 */
export function calculateInitialCrop(
  imageWidth: number,
  imageHeight: number,
  frameWidth: number,
  frameHeight: number
): CropArea {
  const imageAspect = imageWidth / imageHeight;
  const frameAspect = frameWidth / frameHeight;

  let cropWidth: number;
  let cropHeight: number;

  if (imageAspect > frameAspect) {
    // Image is wider - fit to height
    cropHeight = imageHeight;
    cropWidth = cropHeight * frameAspect;
  } else {
    // Image is taller - fit to width
    cropWidth = imageWidth;
    cropHeight = cropWidth / frameAspect;
  }

  return {
    x: (imageWidth - cropWidth) / 2,
    y: (imageHeight - cropHeight) / 2,
    width: cropWidth,
    height: cropHeight,
  };
}
