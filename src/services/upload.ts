import { supabase } from '@/lib/supabase';

export interface UploadOptions {
  bucket: string;
  folder?: string;
  fileName?: string;
  file: File;
}

/**
 * Sanitize filename for Supabase Storage
 * Removes invalid characters and ensures the filename is safe for storage keys
 */
function sanitizeFileName(fileName: string): string {
  // Get file extension
  const lastDot = fileName.lastIndexOf('.');
  const extension = lastDot > 0 ? fileName.slice(lastDot) : '';
  const nameWithoutExt = lastDot > 0 ? fileName.slice(0, lastDot) : fileName;

  // Sanitize the name part
  // Replace spaces and special Unicode characters with hyphens
  // Keep only alphanumeric, hyphens, underscores, and dots
  const sanitized = nameWithoutExt
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/[^\w\-.]/g, '-') // Replace non-word characters (except hyphens and dots) with hyphens
    .replace(/--+/g, '-') // Replace multiple consecutive hyphens with single hyphen
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens

  // Ensure we have a valid name
  const finalName = sanitized || 'file';

  return `${finalName}${extension}`;
}

export const uploadService = {
  /**
   * Upload a file to Supabase Storage
   * @param options Upload options including bucket, folder, fileName, and file
   * @returns Public URL of the uploaded file
   */
  async uploadFile(options: UploadOptions): Promise<string> {
    const { bucket, folder = '', fileName, file } = options;
    
    // Generate file name if not provided, then sanitize it
    const rawFileName = fileName || `${Date.now()}-${file.name}`;
    const finalFileName = sanitizeFileName(rawFileName);
    const filePath = folder ? `${folder}/${finalFileName}` : finalFileName;

    // Upload file
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Error uploading file:', error);
      
      // Provide helpful error messages
      if (error.message?.includes('Bucket not found') || error.message?.includes('not found')) {
        throw new Error(
          `Storage bucket '${bucket}' not found. Please run the storage setup script (supabase-storage-setup.sql) in your Supabase SQL Editor, or create the bucket manually in the Storage dashboard.`
        );
      }
      
      if (error.message?.includes('Invalid key')) {
        throw new Error(
          `Invalid filename. The file name contains characters that are not allowed. Please try renaming the file to use only letters, numbers, hyphens, and underscores.`
        );
      }
      
      if (error.message?.includes('row-level security') || error.message?.includes('RLS')) {
        throw new Error(
          `Storage access denied. Please run the storage setup script (supabase-storage-setup.sql) in your Supabase SQL Editor to configure the storage policies. The script will set up the necessary permissions for file uploads.`
        );
      }
      
      throw error;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  },

  /**
   * Delete a file from Supabase Storage
   * @param bucket Storage bucket name
   * @param filePath Path to the file in the bucket
   */
  async deleteFile(bucket: string, filePath: string): Promise<void> {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([filePath]);

    if (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  },

  /**
   * Upload an image (with validation)
   * @param file Image file to upload
   * @param type Type of image (logo, favicon, page-image, etc.)
   * @returns Public URL of the uploaded image
   */
  async uploadImage(file: File, type: 'logo' | 'favicon' | 'page-image' | 'hero'): Promise<string> {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      throw new Error('File must be an image');
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      throw new Error('Image size must be less than 5MB');
    }

    // Determine bucket and folder based on type
    const bucket = 'uploads';
    const folder = type === 'favicon' ? 'favicons' : type === 'logo' ? 'logos' : 'pages';

    return this.uploadFile({
      bucket,
      folder,
      file,
    });
  },

  /**
   * Convert file to base64 (for preview or small files)
   * @param file File to convert
   * @returns Base64 string
   */
  async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  },

  /**
   * Validate image dimensions (optional)
   * @param file Image file
   * @param maxWidth Maximum width in pixels
   * @param maxHeight Maximum height in pixels
   * @returns Promise that resolves if valid, rejects if invalid
   */
  async validateImageDimensions(
    file: File,
    maxWidth?: number,
    maxHeight?: number
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(url);
        if (maxWidth && img.width > maxWidth) {
          reject(new Error(`Image width must be less than ${maxWidth}px`));
          return;
        }
        if (maxHeight && img.height > maxHeight) {
          reject(new Error(`Image height must be less than ${maxHeight}px`));
          return;
        }
        resolve();
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load image'));
      };

      img.src = url;
    });
  },
};

