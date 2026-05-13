# Story 1.4: Cloudinary Direct-Upload Field (Admin UI)

## Story Details
- **Epic:** Epic 1: Base Platform & Content Management
- **Story ID:** 1.4
- **Status:** ready-for-dev

## Story Requirements

**User Story:**
As Ivan (the Editor), I want to drag-and-drop a GIF or image directly into the CMS, so that it uploads to Cloudinary automatically and I never have to leave the admin panel or manually copy-paste any IDs.

**Acceptance Criteria:**
- [x] GIVEN the Keystatic admin panel, WHEN Ivan opens a Project entry, THEN he sees a custom "Upload to Cloudinary" field for Thumbnail and GIF gallery instead of a plain text input.
- [ ] GIVEN the custom upload field, WHEN Ivan drags a GIF file onto it, THEN the Cloudinary Upload Widget activates, uploads the file directly from the browser to Cloudinary, and captures the returned `public_id` automatically into the Keystatic field.
- [ ] GIVEN a successfully uploaded file, WHEN the upload completes, THEN the field shows a visual preview of the image (reconstructed from the `public_id`) so Ivan can verify it before saving.
- [ ] GIVEN a file larger than 15MB, WHEN Ivan tries to upload it, THEN the Cloudinary Upload Widget rejects it client-side with a clear error message before any upload occurs.
- [ ] GIVEN the stored `public_id`, WHEN Keystatic saves the entry, THEN the JSON file contains only the Cloudinary `public_id` string (e.g. `"portfolio/my-project-thumb"`), NOT a full URL — preserving the ID-abstraction architecture.

## Developer Context

### Architecture Compliance
- **CRITICAL RULE:** Zero React in the client. This React component is ONLY rendered inside `/keystatic` admin routes. It must NOT be imported or used anywhere in the public Astro pages.
- **CRITICAL RULE:** `output: 'static'` with Vercel adapter — unchanged.
- **CRITICAL RULE:** Vanilla CSS for public site. The admin component may use inline styles or scoped CSS-in-JS since it is purely within the Keystatic admin UI.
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

**Integration with `keystatic.config.ts`:**
- Replace `fields.text` for `thumbnailId` and `gifIds` array items with a `fields.text` that uses a custom `ui` renderer pointing to the `CloudinaryUploadField` component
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
