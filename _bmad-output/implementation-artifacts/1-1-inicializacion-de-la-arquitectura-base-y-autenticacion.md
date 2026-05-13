# Story 1.1: Base Architecture Initialization and Authentication

## Story Details
- **Epic:** Epic 1: Base Platform & Content Management
- **Story ID:** 1.1
- **Status:** ready-for-dev

## Story Requirements

**User Story:**
As an Editor, I want to initialize the base architecture with Keystatic and Astro, so that I have a secure, headless CMS integrated with a static site generator.

**Acceptance Criteria:**
- GIVEN a clean workspace, WHEN the initialization script is run, THEN a base Astro project with Keystatic integration is created.
- GIVEN the Keystatic config, WHEN accessed locally, THEN the admin UI loads at `/keystatic` using `local` storage mode.
- GIVEN the project configuration, WHEN deployed, THEN Astro builds a completely static site (SSG) with no Server-Side Rendering (SSR).
- GIVEN the tech stack, WHEN examining the client bundle, THEN zero React code is shipped to the frontend (React is strictly isolated to the Keystatic Admin UI).
- GIVEN the environment setup, WHEN `.env` is configured, THEN `PUBLIC_GITHUB_REPO` and related OAuth variables are correctly mapped for production `github` storage mode.

## Developer Context

This is the foundational story for the `ivocorr` project. It establishes the critical baseline: Astro for the blazing-fast static frontend and Keystatic for the Git-backed CMS. The primary objective is to set up this scaffolding correctly so subsequent stories can build the data schema and UI components.

### Technical Requirements
- **Framework:** Astro (Latest).
- **CMS:** Keystatic (Astro integration).
- **Package Manager:** `pnpm`.
- **Initialization:** Use `pnpm create astro@latest ./` (choose "Empty" or "Basics", with TypeScript). Then use `pnpm dlx astro add react markdoc @keystatic/astro`.
- **Environment Variables:** Setup `.env` for `PUBLIC_GITHUB_REPO` (e.g. `Markuson/ivo_corr`), but default `keystatic.config.ts` storage to `kind: 'local'` when `process.env.NODE_ENV === 'development'`.

### Architecture Compliance
- **CRITICAL RULE:** **Zero React in the client.** The Keystatic admin UI uses React, but you must ensure Astro does not inject React into the public-facing site.
- **CRITICAL RULE:** **Static Site Generation (SSG).** `output: 'static'` must be the Astro configuration. No SSR adapters.
- **CRITICAL RULE:** **Markdoc Security.** Disable HTML rendering in Markdoc config (`allowHTML: false`) to prevent XSS.
- **CRITICAL RULE:** **Vanilla CSS.** Do not install Tailwind CSS. Use Vanilla CSS for all styling as dictated by the architecture document.

### File Structure Requirements
- `keystatic.config.ts`: Must be at the root. Start with an empty collections object or a dummy one just to verify it compiles.
- `astro.config.mjs`: Must include `@keystatic/astro` and `react()`.
- `src/pages/keystatic/[...params].astro`: Required for Keystatic admin mounting.

### Testing Requirements
- **Manual Verification:** Start the dev server (`pnpm run dev`) and navigate to `http://localhost:4321/keystatic`. The Keystatic admin dashboard must load successfully.
- **Build Verification:** Run `pnpm run build` and ensure it completes successfully, outputting to the `dist/` directory.

### Project Context Reference
- We are building a high-performance portfolio for motion animators. The focus is entirely on zero-latency playback and a bespoke aesthetic.
- Ensure all AI configuration files (`.agent`, `.cline`, `.clinerules`, `.gitignore`, `_bmad`) are preserved and NOT overwritten by Astro initialization. Run the `create-astro` command in a non-destructive way.

## Completion Status
- **Review Notes:** Ultimate context engine analysis completed - comprehensive developer guide created.
