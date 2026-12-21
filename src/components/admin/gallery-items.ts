/**
 * Pure logic for the Cloudinary media and gallery fields: parsing stored content,
 * serializing it back and reordering. Framework-free so it can be reasoned
 * about (and exercised) without React or Keystatic.
 *
 * ARCHITECTURE: items store only the Cloudinary public_id, never a URL.
 */

export type GalleryMediaType = 'image' | 'gif';

export type GalleryItem = {
  type: GalleryMediaType;
  publicId: string;
};

const MAX_PUBLIC_ID_LENGTH = 300;

function isMediaType(value: unknown): value is GalleryMediaType {
  return value === 'image' || value === 'gif';
}

/** Narrows one stored item to `{ type, publicId }`; null when malformed. Never throws. */
export function parseGalleryItem(value: unknown): GalleryItem | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  if (!('type' in value) || !('publicId' in value)) return null;
  const { type, publicId } = value;
  if (!isMediaType(type)) return null;
  // Same rules as the site's zod `cloudinaryId`, so the admin never shows an
  // item that would fail the Astro build.
  if (typeof publicId !== 'string') return null;
  if (publicId.length < 1 || publicId.length > MAX_PUBLIC_ID_LENGTH || publicId.startsWith('http')) return null;
  return { type, publicId };
}

/**
 * Narrows stored content to a list of gallery items. A non-array becomes an
 * empty gallery; malformed items are dropped and valid ones are reduced to
 * `{ type, publicId }`. Never throws.
 */
export function parseGalleryItems(value: unknown): GalleryItem[] {
  if (!Array.isArray(value)) return [];
  const items: GalleryItem[] = [];
  for (const entry of value) {
    const item = parseGalleryItem(entry);
    if (item) items.push(item);
  }
  return items;
}

/** An empty gallery is not written to the content file. */
export function serializeGalleryItems(items: readonly GalleryItem[]): { value: GalleryItem[] | undefined } {
  return { value: items.length > 0 ? items.map(({ type, publicId }) => ({ type, publicId })) : undefined };
}

/**
 * Returns a new array with the item at `from` moved to index `to`.
 * Out-of-range indexes return an unchanged copy.
 */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  const inRange = (i: number) => Number.isInteger(i) && i >= 0 && i < items.length;
  if (!inRange(from) || !inRange(to) || from === to) return next;
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/** Returns a new array without the item at `index` (unchanged copy if out of range). */
export function removeItemAt<T>(items: readonly T[], index: number): T[] {
  return items.filter((_, i) => i !== index);
}

/**
 * Detects the media type from the format Cloudinary reports, falling back to
 * the file's MIME type.
 */
export function mediaTypeFromFormat(format: string | null, mimeType: string): GalleryMediaType {
  if (format) return format.toLowerCase() === 'gif' ? 'gif' : 'image';
  return mimeType === 'image/gif' ? 'gif' : 'image';
}

/** Last segment of a public_id, used as a human-readable item name. */
export function displayName(publicId: string): string {
  return publicId.split('/').pop() || publicId;
}
