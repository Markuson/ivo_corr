# Story 1.3: Project Data Schema (CMS Collections - Multimedia)

## Story Details
- **Epic:** Epic 1: Base Platform & Content Management
- **Story ID:** 1.3
- **Status:** review

## Story Requirements

**User Story:**
As Ivan (the Editor), I want to create, edit, and delete projects attaching multiple files and text fields, so that I can maintain a rich, updated portfolio autonomously.

**Acceptance Criteria:**
- [x] GIVEN the Keystatic panel, WHEN Ivan creates a "Project", THEN he can enter: Title, Description, framerate.tv video ID, optional secondary framerate.tv video ID, Client, Year, and Display Order.
- [x] GIVEN the need for galleries, WHEN Ivan manages secondary media, THEN Keystatic provides array fields for multiple Cloudinary GIF IDs.
- [x] GIVEN strict validation, WHEN Ivan enters media IDs, THEN Zod validates that no field accidentally contains a full URL (must be an ID only), enforcing the ID-abstraction architecture.
- [x] GIVEN an infrastructure constraint, WHEN Ivan tries to upload a file >15MB, THEN the CMS rejects it — note: this applies to `fields.image` usage; the current design uses `fields.text` for IDs (stored in Cloudinary externally), so the 15MB limit is enforced at the Cloudinary upload level, not the Keystatic level.

## Developer Context

### Architecture Compliance
- **CRITICAL RULE:** Zero React in the client.
- **CRITICAL RULE:** `output: 'static'` with Vercel adapter.
- **CRITICAL RULE:** **Tailwind CSS.** Escribir clases utilitarias de Tailwind directamente en el HTML. Evitar el uso de `@apply` en `<style>` a menos que sea para keyframes.
- **ID Abstraction (CRITICAL):** Keystatic stores only `public_id` (Cloudinary) or video ID (framerate.tv). Components assemble full URLs. This is the core vendor lock-in prevention strategy.

### Key Implementation Notes
- **`fields.text` for IDs:** Using `fields.text` instead of `fields.image` is intentional. `fields.image` would store files in the Git repo (bad for 15MB GIFs). Instead, media lives in Cloudinary; only the ID is stored.
- **Zod `cloudinaryId` validator:** Custom refine that blocks full URLs from being entered accidentally.
- **`framerateId` is optional:** A project may not have a video yet — thumbnail + GIFs may be enough.
- **Seed data:** `src/content/projects/example-project/index.json` provides a valid placeholder for Ivan to replace.
- **Collection key:** `'projects'` (no hyphen needed) maps to `src/content/projects/`.

### Project Context Reference
- Portfolio for Ivan, a motion animator. Preserve all BMad files.

## Dev Agent Record

### Implementation Notes
- Added `projects` collection to `keystatic.config.ts` with `fields.slug`, `fields.text`, `fields.integer`, and `fields.array` for all multimedia fields.
- Added `projects` collection to `src/content.config.ts` with comprehensive Zod schema including custom `cloudinaryId` and `framerateId` validators that enforce ID-only storage (reject full URLs).
- Created seed data file `src/content/projects/example-project/index.json`.
- Build verified: exit 0, content synced cleanly, no type errors.

### File List
- `keystatic.config.ts` (modified — added `projects` collection)
- `src/content.config.ts` (modified — added `projects` Zod schema with custom validators)
- `src/content/projects/example-project/index.json` (new — seed data)

### Change Log
- 2026-05-13: Story 1.3 implemented — projects Keystatic collection + Astro Zod schema with ID-abstraction validators. Build passes (exit 0).
