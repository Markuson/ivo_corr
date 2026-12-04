# Story 1.2: Global Profile Configuration (About Me)

## Story Details
- **Epic:** Epic 1: Base Platform & Content Management
- **Story ID:** 1.2
- **Status:** review

## Story Requirements

**User Story:**
As an Editor, I want to edit my contact details and biography in the CMS, so that visitors can read about me and start a hiring conversation.

**Acceptance Criteria:**
- [x] GIVEN the Keystatic panel, WHEN the Editor navigates to the "Global Settings" singleton, THEN they see fields for "About Me" (name, role, bio) and "Contact Info" (email, LinkedIn, Instagram, Vimeo).
- [x] GIVEN saved global profile data, WHEN the configuration is saved, THEN the data is persisted correctly using Astro Content Collections with Zod validation at build time.

## Developer Context

### Architecture Compliance
- **CRITICAL RULE:** Zero React in the client. Keystatic admin uses React, but Astro must not inject React into the public-facing site.
- **CRITICAL RULE:** `output: 'static'` with Vercel adapter in `astro.config.mjs`.
- **CRITICAL RULE:** **Tailwind CSS.** Escribir clases utilitarias de Tailwind directamente en el HTML. Evitar el uso de `@apply` en `<style>` a menos que sea para keyframes.
- **CRITICAL RULE:** Media Fallback pattern (Video → GIF → SVG).

### Key Implementation Notes
- **Content config location:** Astro 5 uses `src/content.config.ts` (NOT `src/content/config.ts` — the old path is deprecated).
- **Collection key must match directory name exactly:** `'global-settings'` (with hyphen) maps to `src/content/global-settings/`.
- **Singleton access pattern:** `await getEntry('global-settings', 'index')` in Astro pages.
- **Nullable optional URLs:** Keystatic stores empty URL fields as `null`, so Zod must use `.nullable().optional()`.
- **Keystatic singleton path:** Must match the directory: `path: 'src/content/global-settings/'` with `format: { data: 'json' }`.

### Project Context Reference
- Portfolio for motion animators. Preserve all BMad/AI config files.

## Dev Agent Record

### Implementation Notes
- Defined `globalSettings` singleton in `keystatic.config.ts` using `@keystatic/core` `singleton()` and `fields.*` helpers.
- Created `src/content.config.ts` (Astro 5 correct location) with Zod schema matching the Keystatic field structure.
- Created seed data file `src/content/global-settings/index.json` with placeholder content for Ivan to replace via the admin UI.
- Fixed the deprecated `src/content/config.ts` → moved to `src/content.config.ts` (Astro 5 requirement).
- Fixed collection key to `'global-settings'` (must match directory name, not camelCase).

### File List
- `keystatic.config.ts` (modified — added `globalSettings` singleton)
- `src/content.config.ts` (new — Astro Zod schema for globalSettings)
- `src/content/global-settings/index.json` (new — seed data file)

### Change Log
- 2026-05-13: Story 1.2 implemented — globalSettings Keystatic singleton + Astro Zod schema + seed data. Build passes (exit 0). Keystatic admin confirms 200.
