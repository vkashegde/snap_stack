import { CropArea } from './imageResize';

/**
 * Creates a preview image URL with crop applied
 * This is used for displaying the cropped image in the preview
 */
export function createPreviewImage(
  imageUrl: string,
  cropArea: CropArea
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = cropArea.width;
      canvas.height = cropArea.height;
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

      // Draw the cropped portion of the image
      ctx.drawImage(
        img,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        0,
        0,
        cropArea.width,
        cropArea.height
      );

      // Convert to data URL for preview
      const dataUrl = canvas.toDataURL('image/png');
      resolve(dataUrl);
    };

    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = imageUrl;
  });
}
