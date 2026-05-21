# Story 4.2: Optimización de Edge CDN y Caché Local

Status: review

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a System Administrator,
I want to configure aggressive cache rules for local resources,
so that the web delivery is globally instantaneous and meets the 90+ Lighthouse goal.

## Acceptance Criteria

1. **GIVEN** the production environment
   **WHEN** the website is deployed
   **THEN** `vercel.json` configures `Cache-Control: public, max-age=31536000, immutable` for `/assets/*` and `/fonts/*`

2. **GIVEN** external media domains
   **WHEN** they are rendered in the HTML
   **THEN** Astro injects `preconnect` links in `<head>` for framerate.tv and Cloudinary

## Tasks / Subtasks

- [x] Task 1: Create `vercel.json` with aggressive cache headers (AC: 1)
  - [x] Create `vercel.json` at project root with headers config for `/assets/*` and `/fonts/*` paths
  - [x] Set `Cache-Control: public, max-age=31536000, immutable` for both path patterns
  - [x] Run `pnpm build` to verify the build completes without errors

- [x] Task 2: Inject preconnect links for external media domains (AC: 2)
  - [x] Add `<link rel="preconnect">` for `https://framerate.tv` in BaseLayout.astro `<head>`
  - [x] Add `<link rel="preconnect">` for `https://res.cloudinary.com` in BaseLayout.astro `<head>`
  - [x] Verify preconnect links appear in rendered HTML output

## Dev Notes

### Architecture Compliance
- **CRITICAL: Static Site Generation (SSG).** `output: 'static'` is already set in `astro.config.mjs`.
- **CRITICAL: Vercel adapter.** `@astrojs/vercel` v8.2.11 is the configured adapter. Static deployment uses Vercel's Edge CDN.
- **CRITICAL: Zero React in client.** This story only touches server-side config and HTML `<head>`, not client JS.

### Files to Modify
- **NEW:** `vercel.json` (project root) — Vercel routing and headers configuration
- **UPDATE:** `src/layouts/BaseLayout.astro` — Add preconnect `<link>` tags in `<head>`

### Technical Details

#### vercel.json Headers
- Use the `headers` array in `vercel.json` with `source` glob patterns
- Paths: `/assets/*` (static assets like SVG fallbacks), `/fonts/*` (woff2 font files)
- Header value: `Cache-Control: public, max-age=31536000, immutable`
- The `/fonts/*` path covers font files loaded from `public/fonts/` (Neue Montreal, Editorial New)

#### preconnect Links
- Add BEFORE any external resource references in `<head>` for early DNS resolution
- Domains: `https://framerate.tv` (video iframes), `https://res.cloudinary.com` (GIF/images)
- Use the standard `<link rel="preconnect" href="..." />` HTML tag
- These must appear inside BaseLayout.astro's `<head>` section since all pages use this layout

### Testing
- Run `pnpm build` to ensure Vercel config does not break the build
- Verify rendered HTML contains the preconnect links in `<head>` (check `dist/index.html` after build)
- Confirm `vercel.json` is valid JSON and properly structured

### References
- [Source: architecture.md — Infrastructure & Deployment, line 154] Cache-Control rule specified
- [Source: project-context.md — Media Delivery] Cloudinary and framerate.tv are the external media providers
- [Source: previous story 4-1] @astrojs/vercel adapter already configured, Keystatic storage mode split

### Project Context
- **Package Manager:** pnpm (required)
- **Build Command:** `pnpm build` (runs `astro build`)
- **Fonts:** Located in `public/fonts/` — Neue Montreal and Editorial New (woff2), served from `/fonts/` URL path
- **Static Assets:** Located in `public/assets/` — served from `/assets/` URL path

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List
- Created `vercel.json` with headers config setting `Cache-Control: public, max-age=31536000, immutable` for `/assets/*` and `/fonts/*` path patterns
- Added `<link rel="preconnect">` tags for `https://framerate.tv` and `https://res.cloudinary.com` in `BaseLayout.astro` `<head>`
- Build verified successful with `pnpm build`; preconnect links confirmed present in all rendered HTML pages
- No regressions — build output identical to previous state aside from added preconnect links

### File List
- `vercel.json` (new)
- `src/layouts/BaseLayout.astro` (modified)