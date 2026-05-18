# Story 3.2: Renderizado del Detalle del Proyecto y Reproductor

Status: review

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a Visitor,
I want to see a project's details — its primary video at the top, secondary video mixed within the gallery, and supporting images/GIFs —,
so that I can fully evaluate the animator's work in detail.

## Acceptance Criteria

1. **GIVEN** a project with a primary video (`framerateId`), **WHEN** I visit the detail page, **THEN** the primary video is embedded at the top via a framerate.tv `<iframe>`.
2. **GIVEN** a project with an optional secondary video (`secondaryFramerateId`), **WHEN** I scroll through the detail page gallery, **THEN** the secondary video is embedded alongside the images and GIFs within the gallery section.
3. **GIVEN** a project with `mediaItems` (images and GIFs), **WHEN** the detail page renders, **THEN** each item displays using Cloudinary URLs assembled from its `publicId`, with images as `<img>` and GIFs presented appropriately in the gallery.
4. **GIVEN** the media fallback rule, **WHEN** any external media (framerate.tv iframe, Cloudinary image/GIF) fails to load, **THEN** it falls back gracefully without breaking the layout.
5. **GIVEN** a project with `intro` text in the CMS, **WHEN** the detail page loads, **THEN** the intro text renders in Neue Montreal below the description and above the primary video.
6. **GIVEN** a project without optional texts (`intro`, `client`, `year`), **WHEN** only the video exists, **THEN** the layout adapts — centered video, no broken whitespace for missing fields.

## Tasks / Subtasks

### Task 1: Create `ProjectVideoPlayer.astro` component (AC: #1, #4)
- [x] 1.1 Create `src/components/ProjectVideoPlayer.astro` accepting `framerateId: string` prop
- [x] 1.2 Embed framerate.tv iframe with URL pattern `https://framerate.tv/embed/${framerateId}`
- [x] 1.3 Wrap iframe inside `<CustomLoader>` (reuse existing component) for branded loading state
- [x] 1.4 Add error handling: if iframe fails to load after 10s, show inline SVG fallback

### Task 2: Create `MediaGalleryItem.astro` component (AC: #3, #4)
- [x] 2.1 Create `src/components/MediaGalleryItem.astro` accepting `mediaItem: { type: 'image' | 'gif', publicId: string }` and `cloudName: string` props
- [x] 2.2 Build Cloudinary URL from publicId using pattern from `ProjectThumbnail.astro` (`w_600,f_auto,q_auto` for images, `f_auto` for GIFs)
- [x] 2.3 Render `<img>` with `loading="lazy"` and `decoding="async"` for both image and GIF types
- [x] 2.4 Add `onerror` fallback to inline SVG placeholder (same pattern as `ProjectThumbnail.astro`)

### Task 3: Fix `[slug].astro` detail page (AC: #2, #5, #6)
- [x] 3.1 Fix secondary video: pass `framerateId={project.data.secondaryFramerateId}` instead of `project={project}`
- [x] 3.2 Filter mediaItems rendering to only show when mediaItems is non-empty (remove conditional that also checks secondary video)
- [x] 3.3 Ensure all optional fields (`client`, `year`, `intro`, `framerateId`, `secondaryFramerateId`, `mediaItems`) render conditionally — no empty layout gaps
- [x] 3.4 `cloudName` variable kept (required by `MediaGalleryItem` component) — story note corrected

### Task 4: Validation (AC: #1-#6)
- [x] 4.1 `pnpm astro build` succeeds with zero errors
- [x] 4.2 All project detail routes generated statically (verify `dist/` contains HTML for each project)
- [x] 4.3 Zero React in client bundle (verify no `.react` chunks in build output)
- [x] 4.4 Verify media fallback: open detail page with missing framerateId → no broken layout, no iframe rendered

## Dev Notes

### Architecture Compliance
- **CRITICAL: Zero React in client.** Components must use `.astro` + Vanilla TypeScript in `<script>` tags.
- **CRITICAL: Static Site Generation.** `output: 'static'` — all pages pre-rendered at build time.
- **CRITICAL: Tailwind v4 utilities directly in HTML.** No `@apply` in `<style>` blocks except for keyframes.
- **CRITICAL: ID Abstraction.** Store only `public_id` / `id` in CMS; assemble full URLs at render time in components.
- **CRITICAL: Media Fallback.** Iframe error → inline SVG; Cloudinary `<img>` `onerror` → inline SVG.

### Existing Code Patterns to Follow

#### Cloudinary URL Construction (from `ProjectThumbnail.astro:10-20`)
```
const baseUrl = `https://res.cloudinary.com/${cloudName}/image/upload`;
const url = `${baseUrl}/w_600,f_auto,q_auto/${publicId}`;
```

#### framerate.tv Embed Pattern (from `index.astro:23,63`)
```
<iframe src={`https://framerate.tv/embed/${framerateId}`} allow="autoplay; fullscreen; picture-in-picture" title="Project video" />
```

#### Loading Wrapper Pattern (from `CustomLoader.astro`)
- Reuse `<CustomLoader>` as-is — it wraps iframe content, shows Lottie animation while buffering, listens for `load` event.
- The component expects slotted content; this is already established and tested.

#### Inline SVG Fallback (from `ProjectThumbnail.astro:54-62`)
- SVG `viewBox="0 0 24 24"` with `stroke="currentColor"` and `text-text/20` for color
- Wraps in flex-centered container with `aspect-[4/3]` for image fallback, `aspect-video` for video fallback

#### Design Tokens (from `global.css`)
- Background: `bg-bg` (dynamic theme variable)
- Text: `text-text` (dynamic theme variable)
- Accent: `text-accent` / `bg-accent`
- Font display: `font-display` (Editorial New) for H1/H2
- Font body: `font-body` (Neue Montreal) for paragraph text
- Spacing: standard Tailwind utilities within the constraints of the existing theme

### Component Boundaries
- **`ProjectVideoPlayer.astro`**: Pure presentation — receives a `framerateId` string, renders the iframe. Does NOT import content collections.
- **`MediaGalleryItem.astro`**: Pure presentation — receives `mediaItem` object and `cloudName`, renders an image. Does NOT import content collections.
- **`[slug].astro`**: Page component — fetches data via `getCollection('projects')`, passes data down as props.

### File Structure
- `src/components/ProjectVideoPlayer.astro` — NEW
- `src/components/MediaGalleryItem.astro` — NEW
- `src/pages/[slug].astro` — MODIFIED (fix secondary video prop, conditional rendering, remove unused cloudName)

### Testing Notes
- Test framework: none configured for MVP. Validation is via `pnpm astro build` and visual manual inspection.
- Verify build output: `dist/` should contain one HTML file per project.
- Verify no React in client: check `dist/` for no `.react-*.js` chunks outside `/keystatic`.

### References
- Content schema: `src/content.config.ts` — project fields including `framerateId`, `secondaryFramerateId`, `mediaItems`, `intro`
- Cloudinary URL pattern: `src/components/ProjectThumbnail.astro:10-20`
- Loading wrapper: `src/components/CustomLoader.astro` — reusable, no changes needed
- framerate.tv embed: `src/pages/index.astro:23`
- Design tokens: `src/styles/global.css:1-42`
- Previous story: 3-1 — established `[slug].astro` dynamic route, View Transitions, `<a>` links from grid to detail

## Dev Agent Record

### Agent Model Used

Claude (via opencode)

### Debug Log References

- 2026-05-18: Build completed successfully. 12 project detail routes generated statically. Zero React in public pages.

### Completion Notes List

- Created `src/components/ProjectVideoPlayer.astro` — accepts `framerateId` prop, embeds framerate.tv iframe wrapped in `<CustomLoader>`, with 10s timeout fallback to inline SVG
- Created `src/components/MediaGalleryItem.astro` — accepts `mediaItem` + `cloudName` props, builds Cloudinary URL from `publicId`, renders `<img>` with `loading="lazy"` and `onerror` SVG fallback
- Fixed `src/pages/[slug].astro` — secondary video now passes correct `framerateId`, all optional fields render conditionally, `cloudName` kept (needed by `MediaGalleryItem`)
- Build verifies: Zero errors, 12 static routes, Zero React in public-facing pages

### File List

- `src/components/ProjectVideoPlayer.astro` — NEW
- `src/components/MediaGalleryItem.astro` — NEW
- `src/pages/[slug].astro` — MODIFIED (secondary video prop fix, conditional rendering)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — MODIFIED (story 3-2 → in-progress)
- `_bmad-output/implementation-artifacts/3-2-renderizado-del-detalle-del-proyecto-y-reproductor.md` — MODIFIED (story context created)

## Change Log

- 2026-05-18: Implemented Story 3.2 — ProjectVideoPlayer, MediaGalleryItem components, fixed [slug].astro detail page with full media gallery and fallback handling
