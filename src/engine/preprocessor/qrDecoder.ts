import jsQR from 'jsqr';
import { analyzeUrlStructure } from '../rules/url';
import { DetailedUrlAnalysis } from '../types';

export interface QrDecodeResult {
  success: boolean;
  rawContent?: string;
  isUrl: boolean;
  detectedType: 'url' | 'upi' | 'text' | 'unknown';
  urlAnalysis?: DetailedUrlAnalysis;
  error?: string;
}

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB maximum
const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
]);

/**
 * Decodes a QR code image locally in the browser memory using an offscreen canvas.
 * Zero network requests. Temporary object URLs are strictly revoked.
 */
export async function decodeQrCodeImage(file: File): Promise<QrDecodeResult> {
  // 1. Validation
  if (!file) {
    return {
      success: false,
      isUrl: false,
      detectedType: 'unknown',
      error: 'No image file provided for QR code analysis.',
    };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      success: false,
      isUrl: false,
      detectedType: 'unknown',
      error: 'File size exceeds 10 MB limit. Please provide a more compact image.',
    };
  }

  if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    return {
      success: false,
      isUrl: false,
      detectedType: 'unknown',
      error: 'Unsupported image format. Please upload PNG, JPG, or WebP images.',
    };
  }

  // 2. Offscreen Canvas Decoding
  return new Promise((resolve) => {
    let objectUrl: string | null = null;
    try {
      objectUrl = URL.createObjectURL(file);
    } catch {
      resolve({
        success: false,
        isUrl: false,
        detectedType: 'unknown',
        error: 'Failed to read image in local browser memory.',
      });
      return;
    }

    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          resolve({
            success: false,
            isUrl: false,
            detectedType: 'unknown',
            error: 'Canvas 2D rendering context unavailable on your device.',
          });
          return;
        }

        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        // Run pure client-side QR decoder
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });

        if (!code || !code.data || code.data.trim().length === 0) {
          resolve({
            success: false,
            isUrl: false,
            detectedType: 'unknown',
            error:
              'No valid QR code pattern detected in the image. Ensure the image is well-lit, in focus, and not cropped.',
          });
          return;
        }

        const rawContent = code.data.trim();

        // 3. Classify Decoded Payload
        let isUrl = false;
        let detectedType: QrDecodeResult['detectedType'] = 'text';
        let urlAnalysis: DetailedUrlAnalysis | undefined;

        if (
          rawContent.startsWith('http://') ||
          rawContent.startsWith('https://') ||
          /^www\.[a-zA-Z0-9-]+\.[a-zA-Z]{2,}/i.test(rawContent)
        ) {
          isUrl = true;
          detectedType = 'url';
          urlAnalysis = analyzeUrlStructure(rawContent);
        } else if (rawContent.startsWith('upi://') || rawContent.includes('pa=') && rawContent.includes('pn=')) {
          detectedType = 'upi';
        }

        resolve({
          success: true,
          rawContent,
          isUrl,
          detectedType,
          urlAnalysis,
        });
      } catch (err: any) {
        resolve({
          success: false,
          isUrl: false,
          detectedType: 'unknown',
          error: `Error decoding QR code: ${err?.message || 'Processing failed'}`,
        });
      } finally {
        if (objectUrl) {
          URL.revokeObjectURL(objectUrl);
        }
      }
    };

    img.onerror = () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
      resolve({
        success: false,
        isUrl: false,
        detectedType: 'unknown',
        error: 'Failed to render image bitmap for local QR analysis.',
      });
    };

    img.src = objectUrl;
  });
}
