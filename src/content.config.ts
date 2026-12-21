import { z, defineCollection } from 'astro:content';

// ---------------------------------------------------------------------------
// VALIDATION HELPERS
// ---------------------------------------------------------------------------

/**
 * Validates a Cloudinary public_id.
 * Must not contain full URLs — only the public_id segment.
 * Example valid: "portfolio/my-project-thumb"
 * Example invalid: "https://res.cloudinary.com/..."
 *
 * ARCHITECTURE: Keystatic stores only the public_id. Components assemble URLs.
 * This prevents vendor lock-in and keeps the content portable.
 */
const cloudinaryId = z
  .string()
  .min(1)
  .max(300)
  .refine((val) => !val.startsWith('http'), {
    message: 'Must be a Cloudinary public_id, not a full URL.',
  });

/**
 * Validates a framerate.tv video ID.
 * Must not contain full URLs — only the video identifier.
 * Example valid: "abc123xyz"
 * Example invalid: "https://app.framerate.tv/videos/abc123xyz"
 *
 * ARCHITECTURE: Components assemble the embed URL from this ID.
 */
const framerateId = z
  .string()
  .min(1)
  .max(200)
  .refine((val) => !val.startsWith('http'), {
    message: 'Must be a framerate.tv video ID, not a full URL.',
  });

// ---------------------------------------------------------------------------
// COLLECTIONS
// ---------------------------------------------------------------------------

/**
 * Global Settings — backed by the Keystatic `globalSettings` singleton.
 * Physical path: src/content/global-settings/index.json
 * Access pattern: await getEntry('global-settings', 'index')
 *
 * NOTE: Collection key must match directory name exactly (with hyphen).
 */
const globalSettings = defineCollection({
  type: 'data',
  schema: z.object({
    name: z.string().min(2).max(100),
    headline: z.string().min(10).max(500),
    infoModalHeadline: z.string().min(10).max(500),
    bio: z.string().min(10).max(2000),
    areasOfWork: z.array(z.string()).optional(),
    selectedClients: z.array(z.string()).optional(),
    email: z.string().email(),
    linkedinUrl: z.string().url().nullable().optional(),
    instagramUrl: z.string().url().nullable().optional(),
    behanceUrl: z.string().url().nullable().optional(),
  }),
});

/**
 * Home — backed by the Keystatic `home` singleton.
 * Physical path: src/content/home/index.json
 * Access pattern: await getEntry('home', 'index')
 *
 * The hero video belongs to the home page itself, not to any project.
 */
const home = defineCollection({
  type: 'data',
  schema: z.object({
    framerateId: framerateId.optional(),
  }),
});

/**
 * Projects collection — backed by the Keystatic `projects` collection.
 * Physical path: src/content/projects/{slug}/index.json
 * Access pattern: await getCollection('projects')
 *
 * KEY ARCHITECTURE DECISIONS:
 * - mainAsset: a framerate.tv video ID, or an image/GIF as { type, publicId }.
 *   Its { discriminant, value } shape is the one Keystatic's conditional field writes
 * - thumbnailId: stores only the Cloudinary public_id, not the full CDN URL
 * - galleryTop / galleryBottom: arrays of { type, publicId } (Cloudinary public_ids)
 * - No URL fields — components are responsible for URL construction
 * - Zod validates that no field accidentally contains a full URL
 */
/**
 * One image or animated GIF, by Cloudinary public_id only.
 * Same shape as MediaGalleryItem's `MediaItem` prop.
 */
const mediaItem = z.object({
  type: z.enum(['image', 'gif']),
  publicId: cloudinaryId,
});

const galleryItems = z.array(mediaItem).default([]);

const mainAsset = z.discriminatedUnion('discriminant', [
  z.object({ discriminant: z.literal('video'), value: framerateId }),
  z.object({ discriminant: z.literal('image'), value: mediaItem }),
]);

const projects = defineCollection({
  type: 'data',
  schema: z.object({
    // Core fields
    title: z.string().min(2).max(120),
    description: z.string().min(10).max(500),
    client: z.string().max(120).optional(),
    year: z.coerce.number().int().min(2000).max(2099).optional(),

    // Main asset — framerate.tv video, or Cloudinary image/GIF
    mainAsset: mainAsset.optional(),

    // Secondary media — optional second framerate.tv video ID
    // Rendered on the detail page between galleryTop and the intro text.
    secondaryFramerateId: framerateId.optional(),

    // Static thumbnail — Cloudinary public_id only (OPTIONAL — falls back to an
    // image/GIF main asset, then to a placeholder)
    // Story 1.4: Uploaded directly to Cloudinary via the custom upload widget in Keystatic.
    thumbnailId: cloudinaryId.nullable().optional(),

    // Single hover GIF — plays on grid hover (OPTIONAL, only for video main assets)
    hoverGifId: cloudinaryId.nullable().optional(),

    // Gallery 1 — after the title, before the secondary video (editor-defined order)
    galleryTop: galleryItems,

    // Gallery 2 — after the intro text (editor-defined order)
    galleryBottom: galleryItems,

    // Optional short intro shown left of the long description on the detail page
    lead: z.string().max(500).optional(),

    // Optional extended description for detail page
    intro: z.string().max(3000).optional(),

    // Display ordering in the grid
    order: z.number().int().default(100),
  }),
});

// ---------------------------------------------------------------------------
// EXPORTS
// ---------------------------------------------------------------------------
export const collections = {
  'global-settings': globalSettings,
  home,
  projects,
};
