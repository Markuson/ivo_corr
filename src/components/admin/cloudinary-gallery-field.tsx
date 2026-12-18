/**
 * CloudinaryGalleryField — Custom Keystatic BasicFormField
 *
 * Edits an ordered list of Cloudinary images/GIFs as a grid of thumbnails:
 * multi-file upload (type detected from the uploaded format), reordering by
 * native HTML5 drag and drop or by keyboard-accessible "move" buttons, and
 * removal. Keystatic's own array field can only show a text label per item,
 * which is why this field exists.
 *
 * ARCHITECTURE RULES:
 * - ADMIN ONLY: never import this from a public Astro page or component.
 * - Each item stores ONLY `{ type, publicId }` — never a full URL.
 *
 * USAGE (in keystatic.config.ts):
 *   galleryTop: cloudinaryGalleryField({ label: 'Gallery 1', folder: 'portfolio/gallery' }),
 */

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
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
import {
  type GalleryItem,
  displayName,
  mediaTypeFromFormat,
  moveItem,
  parseGalleryItems,
  removeItemAt,
  serializeGalleryItems,
} from './gallery-items';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CloudinaryGalleryFieldOptions {
  label: string;
  description?: string;
  /** Cloudinary folder to upload into, e.g. "portfolio/gallery". */
  folder?: string;
  /** Accepted file formats. */
  formats?: string[];
  /** Max file size in bytes per file. Defaults to 15MB. */
  maxFileSize?: number;
}

type UploadStatus =
  | { state: 'queued' }
  | { state: 'uploading'; progress: number }
  | { state: 'done' }
  | { state: 'error'; message: string };

interface UploadRow {
  id: number;
  name: string;
  status: UploadStatus;
}

type ItemAction = 'left' | 'right' | 'remove';

interface GalleryInputProps extends FormFieldInputProps<GalleryItem[]> {
  label: string;
  description?: string;
  folder: string;
  formats: string[];
  maxFileSize: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const THUMB_SIZE = 'c_fill,w_240,h_180,q_auto';

function thumbnailUrl(item: GalleryItem, cloudName: string): string {
  // GIFs: render the first frame as a static JPG to keep the editor light.
  const transform = item.type === 'gif' ? `${THUMB_SIZE},f_jpg,pg_1` : `${THUMB_SIZE},f_auto`;
  return buildCloudinaryImageUrl(item.publicId, cloudName, transform);
}

/** Stable-ish React keys: public_id plus its occurrence count (duplicates allowed). */
function itemKeys(items: readonly GalleryItem[]): string[] {
  const seen = new Map<string, number>();
  return items.map((item) => {
    const count = seen.get(item.publicId) ?? 0;
    seen.set(item.publicId, count + 1);
    return `${item.publicId}#${count}`;
  });
}

function typeLabel(item: GalleryItem): string {
  return item.type === 'gif' ? 'GIF' : 'Image';
}

/** Private drag type: never `text/plain`, which text fields would accept as a drop. */
const DRAG_TYPE = 'application/x-ivocorr-gallery-index';

function hasFiles(e: React.DragEvent): boolean {
  return Array.from(e.dataTransfer.types).includes('Files');
}

const ACCENT = '#5555dd';
// Red is used only for borders/icons: no single red reaches AA text contrast
// on both Keystatic's light and dark themes, so text keeps the inherited color.
const DANGER = '#d33';

// Inline styles cannot express :focus-visible, so the field ships a tiny
// scoped stylesheet for its focus rings and the visually-hidden live region.
const SCOPED_CSS = `
.cg-field { font-family: Inter, -apple-system, system-ui, "Segoe UI", Roboto, sans-serif; }
.cg-field button { font-family: inherit; }
.cg-field:focus-visible { outline: 3px solid ${ACCENT}; outline-offset: 4px; }
.cg-field button:focus-visible { outline: 3px solid ${ACCENT}; outline-offset: 2px; }
.cg-field button:disabled { opacity: 0.45; cursor: not-allowed; }
.cg-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
`;

const smallButton: React.CSSProperties = {
  padding: '4px 8px',
  background: 'transparent',
  color: 'inherit',
  border: '1px solid currentColor',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '12px',
  lineHeight: 1.2,
};

// ---------------------------------------------------------------------------
// The React Input Component
// ---------------------------------------------------------------------------

function GalleryFieldInput({ value, onChange, label, description, folder, formats, maxFileSize }: GalleryInputProps) {
  const labelId = useId();
  // "Gallery 1 (after the title, …)" → "Gallery 1" for button names.
  const shortLabel = label.split(' (')[0];
  const descriptionId = useId();
  const cloudName = getCloudName();

  const [uploads, setUploads] = useState<UploadRow[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const [failedThumbs, setFailedThumbs] = useState<ReadonlySet<string>>(() => new Set());
  const [announcement, setAnnouncement] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const isMounted = useRef(true);
  const uploadButtonRef = useRef<HTMLButtonElement>(null);
  const actionButtons = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<{ index: number; action: ItemAction } | null>(null);
  const uploadIdRef = useRef(0);

  // Async uploads and quick successive edits must build on the latest value,
  // not the one captured when the handler was created.
  const valueRef = useRef(value);
  valueRef.current = value;

  const commit = useCallback(
    (next: GalleryItem[]) => {
      valueRef.current = next;
      onChange(next);
    },
    [onChange],
  );

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  /** Upload button when enabled, otherwise the field group itself. */
  const focusFallback = useCallback(() => {
    const button = uploadButtonRef.current;
    if (button && !button.disabled) button.focus();
    else groupRef.current?.focus();
  }, []);

  // Restore keyboard focus after a move/remove re-renders the grid.
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    const fallbackAction: ItemAction = target.action === 'left' ? 'right' : 'left';
    const candidates = [
      actionButtons.current.get(`${target.index}:${target.action}`),
      actionButtons.current.get(`${target.index}:${fallbackAction}`),
      actionButtons.current.get(`${target.index}:remove`),
    ];
    const button = candidates.find((b) => b && !b.disabled);
    if (button) button.focus();
    else focusFallback();
  }, [value, focusFallback]);

  const registerButton = (index: number, action: ItemAction) => (el: HTMLButtonElement | null) => {
    const key = `${index}:${action}`;
    if (el) actionButtons.current.set(key, el);
    else actionButtons.current.delete(key);
  };

  const move = useCallback(
    (from: number, to: number, focusAction?: ItemAction) => {
      const items = valueRef.current;
      if (to < 0 || to >= items.length || from === to) return;
      const item = items[from];
      commit(moveItem(items, from, to));
      if (focusAction) pendingFocus.current = { index: to, action: focusAction };
      setAnnouncement(`${typeLabel(item)} ${displayName(item.publicId)} moved to position ${to + 1} of ${items.length}.`);
    },
    [commit],
  );

  const remove = useCallback(
    (index: number) => {
      const items = valueRef.current;
      const item = items[index];
      if (!item) return;
      const next = removeItemAt(items, index);
      commit(next);
      pendingFocus.current = next.length > 0 ? { index: Math.min(index, next.length - 1), action: 'remove' } : null;
      if (next.length === 0) focusFallback();
      setAnnouncement(`${typeLabel(item)} ${displayName(item.publicId)} removed. ${next.length} items left.`);
    },
    [commit, focusFallback],
  );

  const updateUpload = (id: number, status: UploadStatus) => {
    setUploads((rows) => rows.map((row) => (row.id === id ? { ...row, status } : row)));
  };

  const uploadFiles = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;

      const config = getCloudinaryConfig();
      const rows: UploadRow[] = files.map((file) => {
        uploadIdRef.current += 1;
        const error = config ? validateUploadFile(file, { maxFileSize, formats }) : MISSING_CONFIG_MESSAGE;
        return {
          id: uploadIdRef.current,
          name: file.name,
          status: error ? { state: 'error', message: error } : { state: 'queued' },
        };
      });
      setUploads((current) => [...current.filter((row) => row.status.state !== 'done'), ...rows]);
      if (!config) return;

      setIsUploading(true);
      let uploaded = 0;
      // Sequential uploads keep the gallery order identical to the selection order.
      for (const [i, file] of files.entries()) {
        // Stop the batch if the editor closed the entry mid-upload.
        if (!isMounted.current) return;
        const row = rows[i];
        if (row.status.state === 'error') continue;
        updateUpload(row.id, { state: 'uploading', progress: 0 });
        try {
          const result = await uploadToCloudinary(file, {
            ...config,
            folder,
            onProgress: (progress) => updateUpload(row.id, { state: 'uploading', progress }),
          });
          if (!isMounted.current) return;
          commit([...valueRef.current, { type: mediaTypeFromFormat(result.format, file.type), publicId: result.publicId }]);
          updateUpload(row.id, { state: 'done' });
          uploaded += 1;
        } catch (err) {
          updateUpload(row.id, { state: 'error', message: err instanceof Error ? err.message : 'Upload failed.' });
        }
      }
      if (!isMounted.current) return;
      setIsUploading(false);
      if (uploaded > 0) setAnnouncement(`${uploaded} ${uploaded === 1 ? 'file' : 'files'} added to ${shortLabel}.`);
    },
    [commit, folder, formats, maxFileSize, shortLabel],
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    // Reset so the same files can be picked again later.
    e.target.value = '';
    void uploadFiles(files);
  };

  // Files dragged in from the desktop: upload them instead of letting the
  // browser navigate to the file (which would discard unsaved edits).
  const handleGroupDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = isUploading ? 'none' : 'copy';
  };

  const handleGroupDrop = (e: React.DragEvent<HTMLDivElement>) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    if (!isUploading) void uploadFiles(Array.from(e.dataTransfer.files));
  };

  const handleDrop = (index: number) => (e: React.DragEvent<HTMLLIElement>) => {
    if (dragIndex === null) return; // file drops bubble up to the group handler
    e.preventDefault();
    e.stopPropagation();
    if (dragIndex !== null) move(dragIndex, index);
    setDragIndex(null);
    setDropIndex(null);
  };

  const keys = itemKeys(value);
  const total = value.length;

  return (
    <div
      ref={groupRef}
      tabIndex={-1}
      onDragOver={handleGroupDragOver}
      onDrop={handleGroupDrop}
      className="cg-field"
      role="group"
      aria-labelledby={labelId}
      aria-describedby={description ? descriptionId : undefined}
      style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
    >
      <style>{SCOPED_CSS}</style>

      <span id={labelId} style={{ fontSize: '14px', fontWeight: 600 }}>
        {label}
      </span>
      {description && (
        <p id={descriptionId} style={{ fontSize: '12px', margin: 0, opacity: 0.85 }}>
          {description}
        </p>
      )}

      {total === 0 ? (
        <div
          style={{
            border: '2px dashed rgba(128,128,128,0.6)',
            borderRadius: '6px',
            padding: '24px',
            textAlign: 'center',
            fontSize: '13px',
          }}
        >
          No images or GIFs in this gallery yet
        </div>
      ) : (
        <ol
          aria-label={`${label}: ${total} ${total === 1 ? 'item' : 'items'}`}
          style={{
            listStyle: 'none',
            margin: 0,
            padding: 0,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
            gap: '12px',
          }}
        >
          {value.map((item, index) => {
            const key = keys[index];
            const name = displayName(item.publicId);
            const itemName = `${typeLabel(item)} ${index + 1} (${name})`;
            const isDragging = dragIndex === index;
            const isDropTarget = dropIndex === index && dragIndex !== null && dragIndex !== index;
            return (
              <li
                key={key}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = 'move';
                  // Firefox only starts a drag when some data is set.
                  e.dataTransfer.setData(DRAG_TYPE, String(index));
                  setDragIndex(index);
                }}
                onDragOver={(e) => {
                  if (dragIndex === null) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dropIndex !== index) setDropIndex(index);
                }}
                onDrop={handleDrop(index)}
                onDragEnd={() => {
                  setDragIndex(null);
                  setDropIndex(null);
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  padding: '6px',
                  borderRadius: '6px',
                  border: `2px ${isDropTarget ? 'dashed' : 'solid'} ${isDropTarget ? ACCENT : 'rgba(128,128,128,0.4)'}`,
                  opacity: isDragging ? 0.5 : 1,
                  cursor: 'grab',
                }}
              >
                <div style={{ position: 'relative', aspectRatio: '4 / 3', background: 'rgba(128,128,128,0.15)', borderRadius: '4px', overflow: 'hidden' }}>
                  {cloudName && !failedThumbs.has(item.publicId) ? (
                    <img
                      src={thumbnailUrl(item, cloudName)}
                      alt={itemName}
                      draggable={false}
                      loading="lazy"
                      style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={() => setFailedThumbs((prev) => new Set(prev).add(item.publicId))}
                    />
                  ) : (
                    <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>
                      Preview unavailable
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: '4px',
                      left: '4px',
                      padding: '2px 6px',
                      borderRadius: '3px',
                      background: 'rgba(0,0,0,0.75)',
                      color: '#fff',
                      fontSize: '11px',
                      fontWeight: 600,
                    }}
                  >
                    {index + 1} · {typeLabel(item)}
                  </span>
                </div>

                <span title={item.publicId} style={{ fontSize: '11px', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                  {name}
                </span>

                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    ref={registerButton(index, 'left')}
                    style={smallButton}
                    disabled={index === 0}
                    aria-label={`Move ${itemName} left`}
                    onClick={() => move(index, index - 1, 'left')}
                  >
                    ← Left
                  </button>
                  <button
                    type="button"
                    ref={registerButton(index, 'right')}
                    style={smallButton}
                    disabled={index === total - 1}
                    aria-label={`Move ${itemName} right`}
                    onClick={() => move(index, index + 1, 'right')}
                  >
                    Right →
                  </button>
                  <button
                    type="button"
                    ref={registerButton(index, 'remove')}
                    style={{ ...smallButton, borderColor: DANGER }}
                    aria-label={`Remove ${itemName} from ${shortLabel}`}
                    onClick={() => remove(index)}
                  >
                    ✕ Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {/* Hidden file input — lives inside the Keystatic FocusScope, so clicks work */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={formatsToAccept(formats)}
        style={{ display: 'none' }}
        onChange={handleFileInput}
        aria-hidden="true"
        tabIndex={-1}
      />

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          type="button"
          ref={uploadButtonRef}
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          style={{
            padding: '8px 16px',
            background: ACCENT,
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 500,
          }}
        >
          {isUploading ? 'Uploading…' : `↑ Add images or GIFs to ${shortLabel}`}
        </button>
        <span style={{ fontSize: '12px', opacity: 0.85 }}>
          {formats.join(', ').toUpperCase()} · max {(maxFileSize / 1024 / 1024).toFixed(0)} MB each · drop files here to upload ·
          drag thumbnails or use the buttons to reorder
        </span>
      </div>

      {uploads.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <ul aria-label="Upload status" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {uploads.map((row) => (
              <li key={row.id} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '12px', flexWrap: 'wrap' }}>
                <span style={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>{row.name}</span>
                {row.status.state === 'queued' && <span>Waiting…</span>}
                {row.status.state === 'uploading' && (
                  <>
                    <progress max={100} value={row.status.progress} aria-label={`Uploading ${row.name}`} />
                    <span>{row.status.progress}%</span>
                  </>
                )}
                {row.status.state === 'done' && <span>Uploaded</span>}
                {row.status.state === 'error' && (
                  <span role="alert" style={{ borderLeft: `3px solid ${DANGER}`, paddingLeft: '6px' }}>
                    <strong>Error:</strong> {row.status.message}
                  </span>
                )}
              </li>
            ))}
          </ul>
          {!isUploading && (
            <button type="button" style={{ ...smallButton, alignSelf: 'flex-start' }} onClick={() => setUploads([])}>
              Clear upload list
            </button>
          )}
        </div>
      )}

      <div role="status" aria-live="polite" className="cg-sr-only">
        {announcement}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// BasicFormField factory — the public API used in keystatic.config.ts
// ---------------------------------------------------------------------------

/**
 * Creates a Keystatic field holding an ordered gallery of Cloudinary images
 * and GIFs. Stored value: `Array<{ type: "image" | "gif"; publicId: string }>`
 * (omitted from the file when empty).
 */
export function cloudinaryGalleryField(options: CloudinaryGalleryFieldOptions): BasicFormField<GalleryItem[]> {
  const {
    label,
    description,
    folder = 'portfolio/gallery',
    formats = ['jpg', 'jpeg', 'png', 'webp', 'gif'],
    maxFileSize = DEFAULT_MAX_FILE_SIZE,
  } = options;

  return {
    kind: 'form',
    formKind: undefined,

    defaultValue() {
      return [];
    },

    parse: parseGalleryItems,

    serialize: serializeGalleryItems,

    validate(value) {
      return value;
    },

    reader: { parse: parseGalleryItems },

    Input(props: FormFieldInputProps<GalleryItem[]>) {
      return React.createElement(GalleryFieldInput, {
        ...props,
        label,
        description,
        folder,
        formats,
        maxFileSize,
      });
    },

    label,
  };
}
