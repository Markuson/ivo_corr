/**
 * CloudinaryUploadField — Custom Keystatic BasicFormField
 *
 * This file implements a fully custom Keystatic field using the BasicFormField API.
 * It embeds the official Cloudinary Upload Widget (loaded from CDN — no npm package).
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

import React, { useEffect, useRef, useState, useCallback } from 'react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Shape of the Cloudinary Upload Widget result info object. */
interface CloudinaryUploadResult {
  public_id: string;
  secure_url: string;
  format: string;
  bytes: number;
  width: number;
  height: number;
}

/** Options for creating a cloudinaryField. */
export interface CloudinaryFieldOptions {
  label: string;
  description?: string;
  /** Cloudinary folder to upload into, e.g. "portfolio/thumbnails" */
  folder?: string;
  /** Accepted file formats. Defaults to gif, jpg, jpeg, png, webp. */
  formats?: string[];
  /** Max file size in bytes. Defaults to 15MB. */
  maxFileSize?: number;
  /** Whether the field is required. */
  required?: boolean;
}

// ---------------------------------------------------------------------------
// Extend Window type for the Cloudinary Widget global
// ---------------------------------------------------------------------------
declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    cloudinary?: any;
  }
}

// ---------------------------------------------------------------------------
// Cloudinary Widget Script Loader (singleton — loads once per page)
// ---------------------------------------------------------------------------

let scriptLoadPromise: Promise<void> | null = null;

function loadCloudinaryScript(): Promise<void> {
  if (scriptLoadPromise) return scriptLoadPromise;

  scriptLoadPromise = new Promise<void>((resolve, reject) => {
    if (window.cloudinary) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://upload-widget.cloudinary.com/global/all.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Cloudinary Upload Widget script.'));
    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

// ---------------------------------------------------------------------------
// Helper: Reconstruct preview URL from public_id
// ---------------------------------------------------------------------------
function buildPreviewUrl(publicId: string, cloudName: string): string {
  // Animated GIFs are resource_type=image in Cloudinary.
  // For thumbnails (jpg/webp/png) and GIFs alike, use /image/upload/.
  return `https://res.cloudinary.com/${cloudName}/image/upload/w_400,q_auto,f_auto/${publicId}`;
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
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const widgetRef = useRef<unknown>(null);

  const cloudName = import.meta.env.PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  // Build preview URL whenever value changes
  useEffect(() => {
    if (value && cloudName) {
      setPreviewUrl(buildPreviewUrl(value, cloudName));
    } else {
      setPreviewUrl(null);
    }
  }, [value, cloudName]);

  const openWidget = useCallback(async () => {
    setError(null);

    if (!cloudName || !uploadPreset) {
      setError(
        'Missing Cloudinary configuration. Set PUBLIC_CLOUDINARY_CLOUD_NAME and PUBLIC_CLOUDINARY_UPLOAD_PRESET in your .env file.',
      );
      return;
    }

    setIsLoading(true);

    try {
      await loadCloudinaryScript();
    } catch {
      setError('Failed to load Cloudinary upload widget. Check your internet connection.');
      setIsLoading(false);
      return;
    }

    setIsLoading(false);

    if (!window.cloudinary) {
      setError('Cloudinary widget unavailable.');
      return;
    }

    // Create widget if not already created, or open existing one
    if (!widgetRef.current) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      widgetRef.current = (window.cloudinary as any).createUploadWidget(
        {
          cloudName,
          uploadPreset,
          folder,
          sources: ['local', 'url', 'camera'],
          multiple: false,
          clientAllowedFormats: formats,
          maxFileSize, // in bytes
          resourceType: 'image', // Cloudinary treats animated GIFs as image type
          showAdvancedOptions: false,
          cropping: false,
          showSkipCropButton: false,
          styles: {
            palette: {
              window: '#1a1a2e',
              windowBorder: '#333355',
              tabIcon: '#7c7cff',
              menuIcons: '#aaaacc',
              textDark: '#ffffff',
              textLight: '#aaaacc',
              link: '#7c7cff',
              action: '#5555dd',
              inactiveTabIcon: '#555577',
              error: '#ff4444',
              inProgress: '#7c7cff',
              complete: '#33dd88',
              sourceBg: '#111128',
            },
          },
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (uploadError: any, result: any) => {
          if (uploadError) {
            console.error('[Cloudinary] Upload error:', uploadError);
            setError(String(uploadError?.message || 'Upload failed.'));
            return;
          }

          if (result.event === 'success') {
            const info = result.info as CloudinaryUploadResult;
            // Store ONLY the public_id — never the full URL.
            onChange(info.public_id);
            setPreviewUrl(buildPreviewUrl(info.public_id, cloudName));
          }
        },
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (widgetRef.current as any).open();
  }, [cloudName, uploadPreset, folder, formats, maxFileSize, onChange]);

  const handleRemove = useCallback(() => {
    onChange(null);
    setPreviewUrl(null);
    setError(null);
  }, [onChange]);

  const isInvalid = forceValidation && required && !value;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        fontFamily: 'inherit',
      }}
    >
      {/* Label */}
      <label
        style={{
          fontSize: '14px',
          fontWeight: '600',
          color: isInvalid ? '#ff4444' : 'inherit',
        }}
      >
        {label}
        {required && (
          <span style={{ color: '#ff4444', marginLeft: '4px' }} aria-hidden="true">
            *
          </span>
        )}
      </label>

      {/* Description */}
      {description && (
        <p style={{ fontSize: '12px', color: '#888', margin: 0 }}>{description}</p>
      )}

      {/* Preview area */}
      {previewUrl && (
        <div
          style={{
            border: '1px solid #333',
            borderRadius: '6px',
            overflow: 'hidden',
            maxWidth: '300px',
            position: 'relative',
          }}
        >
          <img
            src={previewUrl}
            alt="Cloudinary preview"
            style={{
              display: 'block',
              width: '100%',
              height: 'auto',
              maxHeight: '200px',
              objectFit: 'cover',
            }}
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

      {/* No preview — show empty state */}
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

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={openWidget}
          disabled={isLoading}
          style={{
            padding: '8px 16px',
            background: '#5555dd',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            fontSize: '13px',
            fontWeight: '500',
            opacity: isLoading ? 0.6 : 1,
          }}
        >
          {isLoading ? 'Loading widget…' : value ? '↑ Replace file' : '↑ Upload to Cloudinary'}
        </button>

        {value && (
          <button
            type="button"
            onClick={handleRemove}
            style={{
              padding: '8px 16px',
              background: 'transparent',
              color: '#ff4444',
              border: '1px solid #ff4444',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            ✕ Remove
          </button>
        )}
      </div>

      {/* Error message */}
      {error && (
        <p style={{ color: '#ff4444', fontSize: '12px', margin: 0 }}>{error}</p>
      )}

      {/* Validation error */}
      {isInvalid && (
        <p style={{ color: '#ff4444', fontSize: '12px', margin: 0 }}>
          This field is required.
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// BasicFormField factory — the public API used in keystatic.config.ts
// ---------------------------------------------------------------------------

/**
 * Creates a custom Keystatic field that integrates the Cloudinary Upload Widget.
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
    maxFileSize = 15 * 1024 * 1024, // 15MB default
    required = false,
  } = options;

  return {
    kind: 'form' as const,
    formKind: undefined,

    /** Default value is null (no file uploaded) */
    defaultValue(): string | null {
      return null;
    },

    /** Parse the stored JSON value back to our runtime type */
    parse(value: unknown): string | null {
      if (typeof value === 'string' && value.length > 0) return value;
      return null;
    },

    /** Serialize our runtime value back to the stored JSON format */
    serialize(value: string | null): { value: unknown } {
      return { value: value ?? null };
    },

    /** Validation: if required, value must be a non-empty string */
    validate(value: string | null): string | null {
      if (required && !value) {
        throw new Error(`${label} is required.`);
      }
      return value;
    },

    /** Reader: how the value is exposed to Astro content collection readers */
    reader: {
      parse(value: unknown): string | null {
        if (typeof value === 'string' && value.length > 0) return value;
        return null;
      },
    },

    /** The React component that renders the field UI in the Keystatic admin */
    Input(props: { value: string | null; onChange: (v: string | null) => void; autoFocus: boolean; forceValidation: boolean }) {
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
