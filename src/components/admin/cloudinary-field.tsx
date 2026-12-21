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
 * - The fields store ONLY the Cloudinary public_id (plus the media type in
 *   cloudinaryMediaField), never a full URL.
 * - The Git repository never touches binary media files.
 *
 * USAGE (in keystatic.config.ts):
 *   import { cloudinaryField } from './src/components/admin/cloudinary-field';
 *   thumbnailId: cloudinaryField({ label: 'Thumbnail', folder: 'portfolio/thumbnails' }),
 */

import React, { useRef, useState, useCallback } from 'react';
import type { BasicFormField, FormFieldInputProps } from '@keystatic/core';
import {
  DEFAULT_MAX_FILE_SIZE,
  MISSING_CONFIG_MESSAGE,
  buildCloudinaryImageUrl,
  formatsToAccept,
  getCloudName,
  getCloudinaryConfig,
  uploadToCloudinary,
  validateUploadFile,
} from './cloudinary-upload';
import { mediaTypeFromFormat, parseGalleryItem, type GalleryItem } from './gallery-items';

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

const DEFAULT_FORMATS = ['gif', 'jpg', 'jpeg', 'png', 'webp'];

function buildPreviewUrl(publicId: string, cloudName: string): string {
  return buildCloudinaryImageUrl(publicId, cloudName, 'w_400,q_auto,f_auto');
}

// ---------------------------------------------------------------------------
// The React Input Component
// ---------------------------------------------------------------------------

interface UploadFieldInputProps {
  /** public_id of the current file. */
  value: string | null;
  onChange: (item: GalleryItem | null) => void;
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
    const cloudName = getCloudName();
    return value && cloudName ? buildPreviewUrl(value, cloudName) : null;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setError(null);

      const validationError = validateUploadFile(file, { maxFileSize, formats });
      if (validationError) {
        setError(validationError);
        // Reset the input so the user can try again
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }

      const config = getCloudinaryConfig();
      if (!config) {
        setError(MISSING_CONFIG_MESSAGE);
        return;
      }

      setIsUploading(true);
      setProgress(0);

      try {
        const result = await uploadToCloudinary(file, { ...config, folder, onProgress: setProgress });

        // Store only the public_id, never the full URL
        onChange({ type: mediaTypeFromFormat(result.format, file.type), publicId: result.publicId });
        setPreviewUrl(buildPreviewUrl(result.publicId, config.cloudName));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Upload failed.');
      } finally {
        setIsUploading(false);
        setProgress(0);
        // Reset file input so the same file can be re-selected if needed
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    },
    [folder, formats, maxFileSize, onChange],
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
export function cloudinaryField(options: CloudinaryFieldOptions): BasicFormField<string | null> {
  const {
    label,
    description,
    folder = 'portfolio',
    formats = DEFAULT_FORMATS,
    maxFileSize = DEFAULT_MAX_FILE_SIZE,
    required = false,
  } = options;

  const parse = (value: unknown): string | null =>
    typeof value === 'string' && value.length > 0 ? value : null;

  return {
    kind: 'form',
    formKind: undefined,

    defaultValue() {
      return null;
    },

    parse,

    serialize(value) {
      return { value: value ?? undefined };
    },

    validate(value) {
      if (required && !value) {
        throw new Error(`${label} is required.`);
      }
      return value;
    },

    reader: { parse },

    Input(props: FormFieldInputProps<string | null>) {
      return React.createElement(UploadFieldInput, {
        ...props,
        onChange: (item) => props.onChange(item?.publicId ?? null),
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

/**
 * Same upload UI as `cloudinaryField`, for a file that can be an image or an
 * animated GIF. Stores `{ type, publicId }`; the type is detected on upload.
 */
export function cloudinaryMediaField(options: CloudinaryFieldOptions): BasicFormField<GalleryItem | null> {
  const {
    label,
    description,
    folder = 'portfolio',
    formats = DEFAULT_FORMATS,
    maxFileSize = DEFAULT_MAX_FILE_SIZE,
    required = false,
  } = options;

  return {
    kind: 'form',
    formKind: undefined,

    defaultValue() {
      return null;
    },

    parse: parseGalleryItem,

    serialize(value) {
      return { value: value ?? undefined };
    },

    validate(value) {
      if (required && !value) {
        throw new Error(`${label} is required.`);
      }
      return value;
    },

    reader: { parse: parseGalleryItem },

    Input(props: FormFieldInputProps<GalleryItem | null>) {
      return React.createElement(UploadFieldInput, {
        ...props,
        value: props.value?.publicId ?? null,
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
