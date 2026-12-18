---
title: 'Project detail: two independent galleries with a thumbnail gallery editor'
type: 'feature'
created: '2026-12-18'
status: 'done'
baseline_commit: 'f5f8e43'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/project-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** `mediaItems` is one array and `src/pages/[slug].astro` hard-codes `slice(0, 2)` before the text and the rest after it, so the client cannot choose how many images/GIFs go in each block. Keystatic's array list only shows a text label per item, so the client cannot see what they are reordering.

**Approach:** Replace `mediaItems` with `galleryTop` and `galleryBottom`, each edited through a new custom Keystatic field that shows a thumbnail grid with multi-file upload, drag-and-drop and keyboard reordering, and removal. The Cloudinary upload code is shared with the existing single-file field. Migrate the content so the site renders identically.

## Boundaries & Constraints

**Always:**
- Items keep the shape `{ type: "image" | "gif", publicId }`. Only Cloudinary public_ids are stored, never URLs.
- Keystatic labels: "Gallery 1 (after the title, before the secondary video)" and "Gallery 2 (after the intro text)". Both are optional and can hold any number of items.
- Uploads accept jpg, jpeg, png, webp and gif, max 15MB each, with the same size and missing-config error messages as today. The type comes from the uploaded file's format. There is no manual type select.
- Every control has an accessible name and visible focus. No `confirm()`. Native HTML5 drag and drop only.
- parse takes `unknown` and narrows it straight away. No `any`.
- `reel-intro.json` (the client's only real project) is edited only to move its data: its 2 items go to `galleryTop`, nothing else changes. It is never used for manual admin testing; the test projects are used instead.

**Ask First:** any new dependency; any change to the rendered layout beyond what the field split needs.

**Never:** install packages or add lint/test/typecheck tooling or scripts (decision 2026-12-18); unit test files; touching other projects' fields; using Keystatic array fields for the galleries.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Parse valid | `[{type:"gif",publicId:"a/b"}]` | Same array | N/A |
| Parse malformed | non-array, `null`, items with unknown type, empty or `http…` publicId, extra keys | Non-array → `[]`. Invalid items are dropped; valid ones are kept, reduced to `{type, publicId}` | No throw |
| Serialize empty | `[]` | `{ value: undefined }` (key omitted; zod defaults to `[]`) | N/A |
| Multi-upload | 3 files, one 20MB | 2 upload sequentially and append in selection order; the large file shows the size error in its own status row | Per-file error; the others continue |
| Unsupported file | `.svg` / `.mp4` | Not uploaded; the file's row shows an unsupported-format error | Per-file error |
| Missing env | No cloud name or preset | Every file in the batch shows the missing-config message | No request is sent |
| Move | Move left on index 0 / move right on the last item | The button is disabled; nothing changes | N/A |

</frozen-after-approval>

## Code Map

- `keystatic.config.ts` -- the `mediaItems` array field (lines ~186-218) is replaced by two gallery fields
- `src/content.config.ts` -- zod `mediaItems` schema plus comments that mention it
- `src/pages/[slug].astro` -- `firstPair` / `remainingItems` slices and the two grids (blocks 3 and 6)
- `src/components/MediaGalleryItem.astro` -- renders one item; `MediaItem` interface unchanged
- `src/components/admin/cloudinary-field.tsx` -- single-file field; holds the upload, MIME map and preview URL code to extract
- `src/content/projects/*.json` -- 4 entries (3 tests with 6 items, `reel-intro` with 2)

## Tasks & Acceptance

**Execution:**
- [x] `src/components/admin/cloudinary-upload.ts` -- NEW framework-free helper: `getCloudinaryConfig()`, `formatsToAccept()`, `validateUploadFile(file, {formats, maxFileSize})` returning the error string or null (today's size message plus an unsupported-format message), `uploadToCloudinary(file, {cloudName, uploadPreset, folder, onProgress})` returning `{publicId, format}` (XHR, today's error handling, response narrowed from `unknown`), `buildCloudinaryImageUrl(publicId, cloudName, transform)` -- single source of upload logic
- [x] `src/components/admin/cloudinary-field.tsx` -- use the helper; behaviour and messages unchanged
- [x] `src/components/admin/gallery-items.ts` -- NEW pure logic: `GalleryItem` type, `parseGalleryItems(unknown)`, `serializeGalleryItems`, `moveItem(items, from, to)`, `removeItemAt`, `mediaTypeFromFormat(format, mimeType)` -- testable without React
- [x] `src/components/admin/cloudinary-gallery-field.tsx` -- NEW `cloudinaryGalleryField({label, description, folder})` typed as `BasicFormField<GalleryItem[]>`. Responsive thumbnail grid (`c_fill,w_240,h_180,q_auto`; GIFs `f_jpg,pg_1`, images `f_auto`) with position, type badge and filename. Each item is `draggable`, with Move left / Move right / Remove buttons labelled with position and filename. Focus is managed after a move or remove, and a polite live region announces changes. Multi-file input with a per-file status list (progress % or error). A ref to the latest value avoids stale appends -- the gallery editor
- [x] `keystatic.config.ts` -- replace `mediaItems` with `galleryTop` / `galleryBottom` (folder `portfolio/gallery`) using the given labels and descriptions; drop the hover-preview wording
- [x] `src/content.config.ts` -- replace with two `galleryItems` arrays `.default([])`; update comments
- [x] `src/components/MediaGallery.astro` -- NEW: grid wrapper (`grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-7.5` + `class` prop) rendering `MediaGalleryItem`s; renders nothing when empty -- avoids duplicating the grid markup
- [x] `src/pages/[slug].astro` -- block 3 renders `galleryTop` with `mb-3 md:mb-7.5`, block 6 renders `galleryBottom`; the slices are removed. All other markup is unchanged
- [x] `src/content/projects/*.json` -- first 2 → `galleryTop`, rest → `galleryBottom` (omitted when empty), remove `mediaItems`, keep key order and formatting otherwise

**Acceptance Criteria:**
- Given any migrated project, when its detail page is built, then the HTML of the gallery sections matches the pre-migration build (same items, order, classes).
- Given the Keystatic project editor, when the client opens a test project, then both galleries show thumbnails; upload, drag reorder, keyboard reorder and remove all work and are saved to the JSON on Save.
- Given keyboard-only use, when tabbing through a gallery, then every button is reachable, has a visible focus ring and a descriptive name, and focus stays on the moved item after a move.

## Design Notes

Sequential uploads (not parallel) keep the append order deterministic and simplify the per-file status. The empty gallery serializes to `undefined`, so test projects saved without a gallery do not write empty keys. Keys for React items: `${publicId}-${occurrence}` (duplicates are possible).

## Verification

**Commands:**
- `pnpm build` -- expected: succeeds (zod validates the migrated content)
- `pnpm exec tsc --noEmit` (existing transitive binary, no install, no script added) -- expected: no new errors in the touched files
- Diff the gallery markup in `dist/` for every project before and after -- expected: identical
- Throwaway `node` checks of `gallery-items.ts` in the scratchpad, not committed

**Manual checks:**
- `pnpm dev`, `/keystatic`, a test project: upload 2-3 small images, including a GIF; drag reorder; keyboard reorder; remove; save; check the JSON, then revert the test-project changes before committing. Check all 4 detail pages on desktop and mobile widths.

## Suggested Review Order

**Content model and migration**

- Two independent arrays replace `mediaItems`; same item shape as `MediaGalleryItem` expects.
  [`content.config.ts:83`](../../src/content.config.ts#L83)

- Keystatic fields with the client-facing labels, both backed by the new custom field.
  [`keystatic.config.ts:193`](../../keystatic.config.ts#L193)

- Real project: only the key renamed (2 items → Gallery 1), nothing else touched.
  [`reel-intro.json:8`](../../src/content/projects/reel-intro.json#L8)

**Page rendering**

- Gallery 1 keeps the old first-pair spacing classes.
  [`[slug].astro:110`](../../src/pages/[slug].astro#L110)

- Gallery 2 replaces the "remaining items" grid.
  [`[slug].astro:149`](../../src/pages/[slug].astro#L149)

- Shared grid wrapper; renders nothing when empty (as before).
  [`MediaGallery.astro:15`](../../src/components/MediaGallery.astro#L15)

**Gallery field: data boundary**

- `unknown` → items; malformed entries dropped, rules mirror zod `cloudinaryId`.
  [`gallery-items.ts:39`](../../src/components/admin/gallery-items.ts#L39)

- Empty gallery omitted from the file; zod defaults it to `[]`.
  [`gallery-items.ts:50`](../../src/components/admin/gallery-items.ts#L50)

- Pure reorder used by both drag-and-drop and the buttons.
  [`gallery-items.ts:58`](../../src/components/admin/gallery-items.ts#L58)

- Type comes from Cloudinary's reported format, MIME as fallback.
  [`gallery-items.ts:76`](../../src/components/admin/gallery-items.ts#L76)

**Gallery field: UI behaviour**

- Typed `BasicFormField<GalleryItem[]>` factory wiring parse/serialize into Keystatic.
  [`cloudinary-gallery-field.tsx:564`](../../src/components/admin/cloudinary-gallery-field.tsx#L564)

- Sequential multi-upload with per-file status; stops if the field unmounts.
  [`cloudinary-gallery-field.tsx:242`](../../src/components/admin/cloudinary-gallery-field.tsx#L242)

- Latest-value ref so async uploads never append to a stale list.
  [`cloudinary-gallery-field.tsx:165`](../../src/components/admin/cloudinary-gallery-field.tsx#L165)

- Keyboard moves announce via live region and request focus restoration.
  [`cloudinary-gallery-field.tsx:212`](../../src/components/admin/cloudinary-gallery-field.tsx#L212)

- Focus restoration falls back to the upload button, then the group.
  [`cloudinary-gallery-field.tsx:190`](../../src/components/admin/cloudinary-gallery-field.tsx#L190)

- Desktop file drops upload instead of navigating away and losing edits.
  [`cloudinary-gallery-field.tsx:298`](../../src/components/admin/cloudinary-gallery-field.tsx#L298)

- Internal drags use a private MIME type so text fields ignore them.
  [`cloudinary-gallery-field.tsx:379`](../../src/components/admin/cloudinary-gallery-field.tsx#L379)

**Shared Cloudinary upload**

- XHR upload with progress, timeout/abort handling, response narrowed from `unknown`.
  [`cloudinary-upload.ts:115`](../../src/components/admin/cloudinary-upload.ts#L115)

- Same size message as before, plus an optional format check.
  [`cloudinary-upload.ts:73`](../../src/components/admin/cloudinary-upload.ts#L73)

- Single-file field now uses the helper; behaviour unchanged.
  [`cloudinary-field.tsx:105`](../../src/components/admin/cloudinary-field.tsx#L105)

- Now typed as `BasicFormField`; empty value omitted instead of `null` (fixes 6 type errors).
  [`cloudinary-field.tsx:308`](../../src/components/admin/cloudinary-field.tsx#L308)
