/**
 * CloudinaryUploadField — Custom Keystatic BasicFormField
 *
 * This file implements a fully custom Keystatic field that uploads files
 * directly to Cloudinary via the unsigned upload REST API (no widget SDK).
 *
 * Using the Cloudinary Upload Widget was abandoned because Keystatic wraps
 * its admin UI in a React Aria FocusScope that intercepts all pointer events
 * outside its boundary — the widget popup lives outside that boundary, so
 * clicks inside it were swallowed by Keystatic.
 *
 * Direct fetch upload has no external UI, so there is no FocusTrap conflict.
 *
 * ARCHITECTURE RULES:
 * - This component is ONLY used inside the /keystatic admin routes (React territory).
 * - It must NEVER be imported by any public Astro page or component.
 * - The field stores ONLY the Cloudinary public_id string, never a full URL.
 * - The Git repository never touches binary media files.
 *
 * USAGE (in keystatic.config.ts):
 *   import { cloudinaryField } from './src/components/admin/cloudinary-field';
 *   thumbnailId: cloudinaryField({ label: 'Thumbnail', folder: 'portfolio/thumbnails' }),
 */

import React, { useRef, useState, useCallback } from 'react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Options for creating a cloudinaryField. */
export interface CloudinaryFieldOptions {
  label: string;
  description?: string;
  /** Cloudinary folder to upload into, e.g. "portfolio/thumbnails" */
  folder?: string;
  /** Accepted MIME types or extensions shown in the file picker. */
  formats?: string[];
  /** Max file size in bytes. Defaults to 15MB. */
  maxFileSize?: number;
  /** Whether the field is required. */
  required?: boolean;
}

// ---------------------------------------------------------------------------
// Helper: Reconstruct preview URL from public_id
// ---------------------------------------------------------------------------
function buildPreviewUrl(publicId: string, cloudName: string): string {
  return `https://res.cloudinary.com/${cloudName}/image/upload/w_400,q_auto,f_auto/${publicId}`;
}

// ---------------------------------------------------------------------------
// Helper: formats array → accept attribute string for <input type="file">
// e.g. ['gif','jpg','png'] → 'image/gif,image/jpeg,image/png'
// ---------------------------------------------------------------------------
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

function formatsToAccept(formats: string[]): string {
  const mimes = [...new Set(formats.map((f) => MIME_MAP[f.toLowerCase()] ?? `image/${f}`))];
  return mimes.join(',');
}

// ---------------------------------------------------------------------------
// The React Input Component
// ---------------------------------------------------------------------------

interface UploadFieldInputProps {
  value: string | null;
  onChange: (value: string | null) => void;
  autoFocus: boolean;
  forceValidation: boolean;
  label: string;
  description?: string;
  folder: string;
  formats: string[];
  maxFileSize: number;
  required: boolean;
}

function UploadFieldInput({
  value,
  onChange,
  label,
  description,
  folder,
  formats,
  maxFileSize,
  required,
  forceValidation,
}: UploadFieldInputProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(() => {
    const cloudName = import.meta.env.PUBLIC_CLOUDINARY_CLOUD_NAME;
    return value && cloudName ? buildPreviewUrl(value, cloudName) : null;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cloudName = import.meta.env.PUBLIC_CLOUDINARY_CLOUD_NAME as string | undefined;
  const uploadPreset = import.meta.env.PUBLIC_CLOUDINARY_UPLOAD_PRESET as string | undefined;

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setError(null);

      // Client-side size guard
      if (file.size > maxFileSize) {
        setError(
          `File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum allowed: ${(maxFileSize / 1024 / 1024).toFixed(0)} MB.`,
        );
        // Reset the input so the user can try again
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }

      if (!cloudName || !uploadPreset) {
        setError(
          'Missing Cloudinary configuration. Set PUBLIC_CLOUDINARY_CLOUD_NAME and PUBLIC_CLOUDINARY_UPLOAD_PRESET in your .env file.',
        );
        return;
      }

      setIsUploading(true);
      setProgress(0);

      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', uploadPreset);
        formData.append('folder', folder);

        // Use XMLHttpRequest so we can track upload progress
        const result = await new Promise<{ public_id: string }>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);

          xhr.upload.onprogress = (ev) => {
            if (ev.lengthComputable) {
              setProgress(Math.round((ev.loaded / ev.total) * 100));
            }
          };

          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve(JSON.parse(xhr.responseText));
            } else {
              try {
                const body = JSON.parse(xhr.responseText);
                reject(new Error(body?.error?.message ?? `Upload failed (HTTP ${xhr.status})`));
              } catch {
                reject(new Error(`Upload failed (HTTP ${xhr.status})`));
              }
            }
          };

          xhr.onerror = () => reject(new Error('Network error during upload.'));
          xhr.send(formData);
        });

        // Store only the public_id, never the full URL
        onChange(result.public_id);
        setPreviewUrl(buildPreviewUrl(result.public_id, cloudName));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Upload failed.');
      } finally {
        setIsUploading(false);
        setProgress(0);
        // Reset file input so the same file can be re-selected if needed
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    },
    [cloudName, uploadPreset, folder, maxFileSize, onChange],
  );

  const handleRemove = useCallback(() => {
    onChange(null);
    setPreviewUrl(null);
    setError(null);
  }, [onChange]);

  const triggerPicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const isInvalid = forceValidation && required && !value;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontFamily: 'inherit' }}>
      {/* Label */}
      <label style={{ fontSize: '14px', fontWeight: '600', color: isInvalid ? '#ff4444' : 'inherit' }}>
        {label}
        {required && (
          <span style={{ color: '#ff4444', marginLeft: '4px' }} aria-hidden="true">
            *
          </span>
        )}
      </label>

      {/* Description */}
      {description && <p style={{ fontSize: '12px', color: '#888', margin: 0 }}>{description}</p>}

      {/* Preview */}
      {previewUrl && (
        <div
          style={{
            border: '1px solid #333',
            borderRadius: '6px',
            overflow: 'hidden',
            maxWidth: '300px',
          }}
        >
          <img
            src={previewUrl}
            alt="Cloudinary preview"
            style={{ display: 'block', width: '100%', height: 'auto', maxHeight: '200px', objectFit: 'cover' }}
            onError={() => setPreviewUrl(null)}
          />
          <div
            style={{
              padding: '4px 8px',
              background: 'rgba(0,0,0,0.7)',
              fontSize: '11px',
              color: '#aaa',
              fontFamily: 'monospace',
              wordBreak: 'break-all',
            }}
          >
            {value}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!previewUrl && (
        <div
          style={{
            border: `2px dashed ${isInvalid ? '#ff4444' : '#444'}`,
            borderRadius: '6px',
            padding: '24px',
            textAlign: 'center',
            color: '#666',
            fontSize: '13px',
          }}
        >
          No file uploaded yet
        </div>
      )}

      {/* Progress bar */}
      {isUploading && (
        <div style={{ width: '100%', background: '#222', borderRadius: '4px', overflow: 'hidden', height: '6px' }}>
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              background: '#5555dd',
              transition: 'width 0.2s ease',
            }}
          />
        </div>
      )}

      {/* Hidden file input — lives inside the Keystatic FocusScope, so clicks work */}
      <input
        ref={fileInputRef}
        type="file"
        accept={formatsToAccept(formats)}
        style={{ display: 'none' }}
        onChange={handleFileChange}
        aria-hidden="true"
        tabIndex={-1}
      />

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={triggerPicker}
          disabled={isUploading}
          style={{
            padding: '8px 16px',
            background: '#5555dd',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: isUploading ? 'not-allowed' : 'pointer',
            fontSize: '13px',
            fontWeight: '500',
            opacity: isUploading ? 0.6 : 1,
          }}
        >
          {isUploading ? `Uploading… ${progress}%` : value ? '↑ Replace file' : '↑ Upload to Cloudinary'}
        </button>

        {value && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={isUploading}
            style={{
              padding: '8px 16px',
              background: 'transparent',
              color: '#ff4444',
              border: '1px solid #ff4444',
              borderRadius: '4px',
              cursor: isUploading ? 'not-allowed' : 'pointer',
              fontSize: '13px',
              opacity: isUploading ? 0.6 : 1,
            }}
          >
            ✕ Remove
          </button>
        )}
      </div>

      {/* Error */}
      {error && <p style={{ color: '#ff4444', fontSize: '12px', margin: 0 }}>{error}</p>}

      {/* Validation error */}
      {isInvalid && <p style={{ color: '#ff4444', fontSize: '12px', margin: 0 }}>This field is required.</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// BasicFormField factory — the public API used in keystatic.config.ts
// ---------------------------------------------------------------------------

/**
 * Creates a custom Keystatic field that uploads files directly to Cloudinary
 * via the unsigned upload REST API.
 *
 * The stored value is ONLY the Cloudinary `public_id` string (e.g. "portfolio/my-project-thumb").
 * Full URLs are never stored. Components construct URLs at render time.
 *
 * @example
 * // In keystatic.config.ts:
 * thumbnailId: cloudinaryField({
 *   label: 'Project Thumbnail',
 *   folder: 'portfolio/thumbnails',
 * }),
 */
export function cloudinaryField(options: CloudinaryFieldOptions) {
  const {
    label,
    description,
    folder = 'portfolio',
    formats = ['gif', 'jpg', 'jpeg', 'png', 'webp'],
    maxFileSize = 15 * 1024 * 1024, // 15 MB default
    required = false,
  } = options;

  return {
    kind: 'form' as const,
    formKind: undefined,

    defaultValue(): string | null {
      return null;
    },

    parse(value: unknown): string | null {
      if (typeof value === 'string' && value.length > 0) return value;
      return null;
    },

    serialize(value: string | null): { value: unknown } {
      return { value: value ?? null };
    },

    validate(value: string | null): string | null {
      if (required && !value) {
        throw new Error(`${label} is required.`);
      }
      return value;
    },

    reader: {
      parse(value: unknown): string | null {
        if (typeof value === 'string' && value.length > 0) return value;
        return null;
      },
    },

    Input(props: {
      value: string | null;
      onChange: (v: string | null) => void;
      autoFocus: boolean;
      forceValidation: boolean;
    }) {
      return React.createElement(UploadFieldInput, {
        ...props,
        label,
        description,
        folder,
        formats,
        maxFileSize,
        required,
      });
    },

    label,
  };
}
