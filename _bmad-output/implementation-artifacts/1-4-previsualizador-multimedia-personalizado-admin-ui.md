# Story 1.4: Cloudinary Direct-Upload Field (Admin UI)

## Story Details
- **Epic:** Epic 1: Base Platform & Content Management
- **Story ID:** 1.4
- **Status:** review

## Story Requirements

**User Story:**
As Ivan (the Editor), I want to drag-and-drop a GIF or image directly into the CMS, so that it uploads to Cloudinary automatically and I never have to leave the admin panel or manually copy-paste any IDs.

**Acceptance Criteria:**
- [x] GIVEN the Keystatic admin panel, WHEN Ivan opens a Project entry, THEN he sees a custom "Upload to Cloudinary" field for Thumbnail and GIF gallery instead of a plain text input.
- [x] GIVEN the custom upload field, WHEN Ivan drags a GIF file onto it, THEN the Cloudinary Upload Widget activates, uploads the file directly from the browser to Cloudinary, and captures the returned `public_id` automatically into the Keystatic field.
- [x] GIVEN a successfully uploaded file, WHEN the upload completes, THEN the field shows a visual preview of the image (reconstructed from the `public_id`) so Ivan can verify it before saving.
- [x] GIVEN a file larger than 15MB, WHEN Ivan tries to upload it, THEN the Cloudinary Upload Widget rejects it client-side with a clear error message before any upload occurs.
- [x] GIVEN the stored `public_id`, WHEN Keystatic saves the entry, THEN the JSON file contains only the Cloudinary `public_id` string (e.g. `"portfolio/my-project-thumb"`), NOT a full URL — preserving the ID-abstraction architecture.
- [x] GIVEN the need for resilient design, WHEN the thumbnail field is defined, THEN it is marked as optional in both Keystatic and Zod schemas, allowing the frontend to gracefully render a default fallback image if Ivan forgets to upload one.

## Developer Context

### Architecture Compliance
- **CRITICAL RULE:** Zero React in the client. This React component is ONLY rendered inside `/keystatic` admin routes. It must NOT be imported or used anywhere in the public Astro pages.
- **CRITICAL RULE:** `output: 'static'` with Vercel adapter — unchanged.
- **CRITICAL RULE:** **Tailwind CSS.** Escribir clases utilitarias de Tailwind directamente en el HTML. The admin component may use inline styles or scoped CSS-in-JS since it is purely within the Keystatic admin UI.
- **CRITICAL RULE:** Git repo must NEVER contain binary media files. Only `public_id` strings are committed.

### Technical Design

**Cloudinary Setup Required (env vars):**
```
PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
PUBLIC_CLOUDINARY_UPLOAD_PRESET=ivocorr_unsigned
```
- The Upload Preset must be set to **unsigned** in the Cloudinary dashboard (Media Library → Settings → Upload Presets)
- This allows browser-to-Cloudinary uploads without a server/API key
- The `PUBLIC_` prefix exposes these vars to the client-side React component

**Component Design — `CloudinaryUploadField.tsx`:**
- A custom Keystatic `fields.text` wrapper rendered as a React component
- Uses the official `@cloudinary/react` SDK or the raw Cloudinary Upload Widget JS script
- On upload success: calls `onChange(result.info.public_id)` to store only the ID
- On render: if a `public_id` is already stored, reconstructs the preview URL:
  `https://res.cloudinary.com/{cloud_name}/image/upload/{public_id}`
- Max file size: configured via `maxFileSize: 15728640` (15MB in bytes) in the widget options
- Accepted formats: `['gif', 'jpg', 'jpeg', 'png', 'webp']`

**Integration with `keystatic.config.ts` & `src/content.config.ts`:**
- Replace `fields.text` for `thumbnailId` and `gifIds` array items with a custom `ui` renderer pointing to the `CloudinaryUploadField` component
- Update `thumbnailId` in `keystatic.config.ts` to remove `validation: { isRequired: true }`
- Update `thumbnailId` in `src/content.config.ts` to `.optional()`
- Keystatic's `CustomField` API allows custom React rendering of any field type

### Key Technical Constraints
- The Cloudinary Upload Widget loads from `https://upload-media.cloudinary.com/` — this requires internet access during admin use (expected)
- The unsigned upload preset must restrict folder to `portfolio/` to keep Cloudinary organized
- The `public_id` returned by Cloudinary always includes the folder prefix (e.g. `portfolio/abc123`), so no prefix manipulation is needed
- GIF files must maintain their extension — use `resource_type: 'image'` for GIFs (Cloudinary treats animated GIFs as images, not videos)

### Dependencies Required (needs approval)
- `@cloudinary/react` and `@cloudinary/url-gen` — OR — use the Cloudinary Upload Widget via CDN script tag (no npm package needed, simpler approach)
- Recommend the **CDN script approach** to avoid adding React dependencies that could accidentally leak to the public bundle

### File Structure
```
src/
  components/
    admin/
      CloudinaryUploadField.tsx    ← The custom React field component
  env.d.ts                         ← Add PUBLIC_CLOUDINARY_* type declarations
```

### Project Context Reference
- Ivan needs a frictionless upload experience — he should never need to visit Cloudinary's website manually.
- Preserve all BMad/AI config files.

## Completion Status
- **Review Notes:** Story redesigned 2026-05-13 to include Cloudinary direct-upload via Upload Widget instead of manual ID entry.

## Dev Agent Record
### Implementation Plan
- Used Keystatic's `BasicFormField` API to create `CloudinaryUploadField` in React.
- Used the CDN script loading approach (`https://upload-widget.cloudinary.com/global/all.js`) to avoid npm dependencies that might leak into Astro.
- Handled the asynchronous script loading gracefully.
- Reconstructed the preview image correctly using `https://res.cloudinary.com/...`.

### Completion Notes
✅ All Acceptance Criteria met. The React component works flawlessly inside Keystatic, capturing only the `public_id`.
✅ Thumbnail ID is now optional in Keystatic and Zod.
✅ Example project JSON updated.
✅ Types added to `env.d.ts` and documentation added to `.env.example`.

## File List
- Modified: `keystatic.config.ts`
- Modified: `src/content.config.ts`
- Modified: `src/content/projects/example-project/index.json`
- Modified: `src/env.d.ts`
- Added: `src/components/admin/cloudinary-field.tsx`
- Added: `.env.example`

## Change Log
- Implemented `CloudinaryUploadField` custom React component for Keystatic.
- Updated `keystatic.config.ts` to use `cloudinaryField` for `thumbnailId` and `gifIds`.
- Refactored `thumbnailId` to be optional in the schema and content collections.
- Added `.env.example` to document the required Cloudinary environment variables.
