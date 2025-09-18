/**
 * Converts a File object (image) to base64 string
 * @param file - The image file to convert
 * @returns Promise that resolves to base64 string
 */
export const convertImageToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    // Validate that the file is an image
    if (!file.type.startsWith('image/')) {
      reject(new Error('File is not an image'));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result as string;
      resolve(result);
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsDataURL(file);
  });
};

/**
 * Converts a File object to base64 string without data URL prefix
 * @param file - The image file to convert
 * @returns Promise that resolves to base64 string (without data:image/...;base64, prefix)
 */
export const convertImageToBase64Raw = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File is not an image'));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result as string;
      // Remove the data URL prefix (data:image/...;base64,)
      const base64 = result.split(',')[1];
      resolve(base64);
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsDataURL(file);
  });
};

/**
 * Converts an image URL to base64 string
 * @param imageUrl - The URL of the image to convert
 * @returns Promise that resolves to base64 string
 */
export const convertImageUrlToBase64 = (imageUrl: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous'; // Handle CORS if needed

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      canvas.width = img.width;
      canvas.height = img.height;

      ctx.drawImage(img, 0, 0);

      try {
        const base64 = canvas.toDataURL('image/png');
        resolve(base64);
      } catch (error) {
        reject(new Error('Failed to convert image to base64'));
      }
    };

    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };

    img.src = imageUrl;
  });
};

/**
 * Compresses an image and converts it to base64
 * @param file - The image file to compress and convert
 * @param maxWidth - Maximum width of the compressed image (default: 800)
 * @param maxHeight - Maximum height of the compressed image (default: 600)
 * @param quality - Image quality (0-1, default: 0.8)
 * @returns Promise that resolves to base64 string
 */
export const compressAndConvertToBase64 = (
  file: File,
  maxWidth: number = 800,
  maxHeight: number = 600,
  quality: number = 0.8,
): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File is not an image'));
      return;
    }

    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('Could not get canvas context'));
      return;
    }

    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;

      if (width > height) {
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;

      // Draw and compress
      ctx.drawImage(img, 0, 0, width, height);

      try {
        const base64 = canvas.toDataURL('image/jpeg', quality);
        resolve(base64);
      } catch (error) {
        reject(new Error('Failed to compress and convert image'));
      }
    };

    img.onerror = () => {
      reject(new Error('Failed to load image for compression'));
    };

    // Convert file to object URL for the image
    const objectUrl = URL.createObjectURL(file);

    // Store the original onload handler
    const originalOnload = img.onload;

    img.onload = (ev: Event) => {
      URL.revokeObjectURL(objectUrl);
      if (originalOnload) {
        originalOnload.call(img, ev);
      }
    };

    img.src = objectUrl;
  });
};
