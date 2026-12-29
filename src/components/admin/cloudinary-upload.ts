/**
 * Shared Cloudinary upload helpers for the Keystatic admin fields.
 *
 * Uploads go straight from the browser to Cloudinary's unsigned upload REST
 * API (no widget SDK: Keystatic's FocusScope swallows clicks inside the
 * widget popup). Only the returned public_id is ever stored in content.
 *
 * ADMIN ONLY: never import this from a public Astro page or component.
 */

/** Cloudinary cannot transform images over 10 MB on the current plan. */
export const DEFAULT_MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const MIME_MAP: Record<string, string> = {
  gif: 'image/gif',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  mp4: 'video/mp4',
  webm: 'video/webm',
};

export interface CloudinaryConfig {
  cloudName: string;
  uploadPreset: string;
}

export interface CloudinaryUploadResult {
  publicId: string;
  /** File format reported by Cloudinary, e.g. "gif" or "jpg". */
  format: string | null;
}

export const MISSING_CONFIG_MESSAGE =
  'Missing Cloudinary configuration. Set PUBLIC_CLOUDINARY_CLOUD_NAME and PUBLIC_CLOUDINARY_UPLOAD_PRESET in your .env file.';

/** Reads the public Cloudinary env vars; null when either is missing. */
export function getCloudinaryConfig(): CloudinaryConfig | null {
  const cloudName: unknown = import.meta.env.PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset: unknown = import.meta.env.PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  if (typeof cloudName !== 'string' || !cloudName) return null;
  if (typeof uploadPreset !== 'string' || !uploadPreset) return null;
  return { cloudName, uploadPreset };
}

export function getCloudName(): string | null {
  const cloudName: unknown = import.meta.env.PUBLIC_CLOUDINARY_CLOUD_NAME;
  return typeof cloudName === 'string' && cloudName ? cloudName : null;
}

/** formats → accept attribute, e.g. ['gif','jpg'] → 'image/gif,image/jpeg'. */
export function formatsToAccept(formats: readonly string[]): string {
  const mimes = [...new Set(formats.map((f) => MIME_MAP[f.toLowerCase()] ?? `image/${f}`))];
  return mimes.join(',');
}

function fileExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot === -1 ? '' : name.slice(dot + 1).toLowerCase();
}

function isAllowedFormat(file: File, formats: readonly string[]): boolean {
  const allowed = formats.map((f) => f.toLowerCase());
  if (allowed.includes(fileExtension(file.name))) return true;
  return allowed.some((f) => MIME_MAP[f] !== undefined && MIME_MAP[f] === file.type);
}

/**
 * Client-side checks before uploading. Returns an error message, or null when
 * the file can be uploaded. The format check only runs when `formats` is given.
 */
export function validateUploadFile(
  file: File,
  options: { maxFileSize: number; formats?: readonly string[] },
): string | null {
  if (file.size > options.maxFileSize) {
    return `File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum allowed: ${(options.maxFileSize / 1024 / 1024).toFixed(0)} MB.`;
  }
  if (options.formats && !isAllowedFormat(file, options.formats)) {
    return `Unsupported file format. Allowed formats: ${options.formats.join(', ')}.`;
  }
  return null;
}

function readErrorMessage(responseText: string, status: number): string {
  const fallback = `Upload failed (HTTP ${status})`;
  try {
    const body: unknown = JSON.parse(responseText);
    if (typeof body === 'object' && body !== null && 'error' in body) {
      const { error } = body;
      if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string') {
        return error.message;
      }
    }
  } catch {
    // Not JSON: fall through to the generic message.
  }
  return fallback;
}

function readUploadResult(responseText: string): CloudinaryUploadResult {
  const body: unknown = JSON.parse(responseText);
  if (typeof body !== 'object' || body === null || !('public_id' in body) || typeof body.public_id !== 'string') {
    throw new Error('Unexpected response from Cloudinary.');
  }
  const format = 'format' in body && typeof body.format === 'string' ? body.format : null;
  return { publicId: body.public_id, format };
}

/**
 * Uploads one file to Cloudinary. Uses XMLHttpRequest so upload progress
 * (0–100) can be reported through `onProgress`.
 */
export function uploadToCloudinary(
  file: File,
  options: CloudinaryConfig & { folder: string; onProgress?: (percent: number) => void },
): Promise<CloudinaryUploadResult> {
  const { cloudName, uploadPreset, folder, onProgress } = options;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  formData.append('folder', folder);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && onProgress) {
        onProgress(Math.round((ev.loaded / ev.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(readUploadResult(xhr.responseText));
        } catch (err) {
          reject(err instanceof Error ? err : new Error('Upload failed.'));
        }
      } else {
        reject(new Error(readErrorMessage(xhr.responseText, xhr.status)));
      }
    };

    // A stalled upload must settle, or the rest of the batch never runs.
    xhr.timeout = 5 * 60 * 1000;
    xhr.ontimeout = () => reject(new Error('Upload timed out.'));
    xhr.onabort = () => reject(new Error('Upload cancelled.'));
    xhr.onerror = () => reject(new Error('Network error during upload.'));
    xhr.send(formData);
  });
}

/** Builds a Cloudinary delivery URL for admin previews from a public_id. */
export function buildCloudinaryImageUrl(publicId: string, cloudName: string, transform: string): string {
  return `https://res.cloudinary.com/${cloudName}/image/upload/${transform}/${publicId}`;
}
