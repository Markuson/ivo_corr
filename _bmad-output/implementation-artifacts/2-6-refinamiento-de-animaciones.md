# Story 2.6: Animations and Transitions Refinement

Status: review

## Story

As a Visitor,
I want transitions and animations to be completely fluid when interacting with the page,
So that the experience feels highly professional and polished.

## Acceptance Criteria

1. **AC1:** GIVEN the main Hero scroll-morph on the homepage WHEN the visitor scrolls down and the Hero container scrolls completely out of view (scrolling down past `200dvh`) THEN the video automatically resets to its initial small size (starting scale e.g., 40% on desktop, 80% on mobile, and starting translateY position). AND WHEN the visitor scrolls back up, the video appears coming back into view already in its initial small format, so that scrolling down again triggers the scroll-morph animation from the beginning.

2. **AC2:** GIVEN the Info and Contact modals WHEN they open or close THEN the transition must include fluid CSS animations (using classes instead of immediate, blocking JS inline styles) that eliminate abrupt visual jumps and allow the exit animations to fully complete.

3. **AC3:** GIVEN the homepage grid and a project detail page WHEN the user clicks on a thumbnail THEN the View Transition between the thumbnail and the video player on the detail page (`ProjectVideoPlayer`) executes flawlessly, smoothly morphing its size and position without blinking or layout shifting. AND returning to the homepage (via back navigation) maintains the scroll position and re-initializes all client-side scroll listeners and hover scripts perfectly.

## Tasks / Subtasks

### Review Follow-ups (AI)

_No pending review items._

---

- [x] Task 1: View Transitions Script Re-binding (AC: 3)
  - [x] 1.1 Refactor `HeroScrollMorph.astro` script: wrap init logic in `initScrollMorph()` function, call on direct load, register with `document.addEventListener('astro:page-load', initScrollMorph)`, clean up old scroll/resize listeners before re-binding to prevent memory leaks.
  - [x] 1.2 Refactor `ProjectThumbnail.astro` script: wrap init logic in `initThumbnails()` function, call on direct load, register with `document.addEventListener('astro:page-load', initThumbnails)`, guard against duplicate event listeners with a flag.
  - [x] 1.3 Verify back navigation restores scroll position and all client scripts work correctly without double-binding.

- [x] Task 2: HeroScrollMorph Reset on Scroll-Past Exit (AC: 1)
  - [x] 2.1 Detect when `scrollY > heroContainerHeight` (past the 200dvh container) and reset transform to initial scale + translateY values.
  - [x] 2.2 When scrolling back up into `< viewportH * 0.55` zone, re-enable scroll-morph progression so the animation starts fresh from initial scale.
  - [x] 2.3 Verify on desktop and mobile that reset behaves correctly: scrolling past bottom → reset, scrolling back up → starts from initial small scale.

- [x] Task 3: Modal CSS-Controlled Transitions (AC: 2)
  - [x] 3.1 Refactor `InfoModal.astro`: replace inline style manipulation (`overlay.style.opacity`, `panel.style.opacity`) with CSS class toggle (`is-open` on overlay container). Define open/close states entirely in CSS using `transition-opacity` matching `var(--transition-base)`. Use `transitionend` event or `setTimeout` matching duration before toggling `pointer-events-none`.
  - [x] 3.2 Refactor `ContactModal.astro`: same pattern — `.is-open` class controls overlay opacity + panel `translateX`, CSS handles all transitions. Wait for transition completion before removing `pointer-events-auto` on close.
  - [x] 3.3 Ensure ESC key close also waits for transition completion and doesn't cut off exit animation.

- [x] Task 4: View Transition Morph Alignment (AC: 3)
  - [x] 4.1 Verify that `ProjectThumbnail.astro` uses `transition:name` on the wrapping `<div>` (not just the `<img>`) to match `ProjectVideoPlayer.astro`'s wrapping `<div>` element.
  - [x] 4.2 Ensure both elements share the same aspect ratio (`aspect-video` / 16:9) and dimensions to prevent browser morph glitches.
  - [x] 4.3 Test with multiple projects that the morph between thumbnail grid position and detail page video player is smooth with no flicker or layout shift.

## Dev Notes

### Architecture Compliance (CRITICAL)

- **Zero React in the client.** All scripts are Vanilla TypeScript/JavaScript inside `.astro` `<script>` tags.
- **Compositor-only animations.** Animate only `transform` and `opacity` — never `height`, `width`, `top`, `left`, `margin`, or `padding`. This ensures 60fps without layout thrashing.
- **View Transitions integration.** All client scripts MUST bind using both direct execution AND the `astro:page-load` event listener. Without this, interactivity breaks when users navigate between pages and return.
- **pnpm** for all package management.

### Source Files to Modify

| File | Action | Notes |
|------|--------|-------|
| `src/components/HeroScrollMorph.astro` | MODIFY | Tasks 1.1, 2.1, 2.2 |
| `src/components/ProjectThumbnail.astro` | MODIFY | Tasks 1.2, 4.1, 4.2 |
| `src/components/InfoModal.astro` | MODIFY | Task 3.1, 3.3 |
| `src/components/ContactModal.astro` | MODIFY | Task 3.2, 3.3 |
| `src/components/ProjectVideoPlayer.astro` | INSPECT ONLY | Verify `transition:name` on `<div>`, not `<img>` — check alignment with Task 4 |

### Tailwind v4 Notes

Project uses Tailwind v4 via `@tailwindcss/vite` with `@theme` directives (not `tailwind.config.mjs`). CSS custom properties are declared in `src/styles/global.css`:
- `--color-bg`, `--color-text`, `--color-accent`
- `--font-body` (Neue Montreal), `--font-display` (Editorial New)
- `--transition-base` (already used by modals: `0.3s`)

### Testing Approach

- Run `pnpm run build` to verify no build errors
- Run `pnpm run dev` and manually verify:
  - Scroll past Hero → video resets → scroll back up → morph restarts from small scale
  - Info/Contact modals open/close with smooth transitions, no visual jumps
  - Click thumbnail → smooth morph to detail page → back navigation → scripts alive
- Check for console errors (double-bound listeners, stale refs)
- Test with `prefers-reduced-motion: reduce` enabled

### Key Constraints

- **CSS `columns` Masonry layout must remain untouched** — Tasks don't change grid layout
- **Do NOT change `var(--transition-base)` duration** — it's already `0.3s`, which is standard
- **No new npm dependencies** — all changes use existing Vanilla JS and CSS capabilities

## Dev Agent Record

### Agent Model Used

OpenCode + DeepSeek V4 Pro

### Debug Log References

- `pnpm run build` passed cleanly after all modifications (no regressions)
- **Bug fix #1 (2026-05-21):** `<style>` blocks in `InfoModal.astro` and `ContactModal.astro` were scoped by Astro's default behavior, preventing `.is-open` CSS rules from applying. Fixed by adding `is:global` attribute to both `<style>` blocks.
- **Bug fix #2 (2026-05-21):** Even with `is:global`, the `.is-open` rules failed because Tailwind utilities (`opacity-0`, `translate-x-full`) are in the `utilities` cascade layer which takes precedence over global styles. Root cause: CSS cascade layers. Fix: Moved ALL state control into `<style is:global>` — both default hidden state (opacity: 0, pointer-events: none, translateX: 100%) and open state (.is-open). Removed competing Tailwind utility classes from HTML (`opacity-0`, `transition-opacity`, `translate-x-full`, `transition-transform`). Also removed JS `pointer-events-none` manipulation and setTimeout delays since CSS now handles all timing.
- **Bug fix #3 (2026-05-21):** `HeroScrollMorph.astro` scroll-past-exit reset lacked a re-entry guard (`wasPastHero` flag). Without it, when scrolling back into the hero zone (scrollY between 0.55×viewportH and 2×viewportH), the normal progress computation immediately set scale to 1.0 instead of maintaining the reset initial scale. Fixed by adding `wasPastHero` flag that preserves `startScale` and `translateY(0px)` until re-entering the active morph zone (`scrollY < 0.55×viewportH`).

### Completion Notes List

- ✅ **Task 1:** Refactored `HeroScrollMorph.astro` to wrap script in `initScrollMorph()` with `astro:page-load` binding and listener cleanup via `cleanupFns` array. Refactored `ProjectThumbnail.astro` to wrap script in `initThumbnails()` with `thumbnailsBound` guard and `astro:page-load` re-init. All View Transitions re-binding complete.
- ✅ **Task 2:** Added scroll-past-exit reset logic in `HeroScrollMorph.astro` — when `scrollY > viewportH * 2`, video resets to initial `startScale` + `startY` position. Added `wasPastHero` flag so that when scrolling back up, the video stays at `startScale` with `translateY(0px)` until re-entering the active morph zone (`scrollY < 0.55×viewportH`), then normal morph resumes.
- ✅ **Task 3:** Refactored `InfoModal.astro` and `ContactModal.astro` to use CSS class toggle (`.is-open`) instead of inline style manipulation. Added `<style is:global>` blocks with `.is-open` rules. Open/close transitions use `var(--transition-base)` duration. Close adds `pointer-events-none` after 300ms timeout. ESC key close inherits same transition-safe behavior via `close*Modal()` functions. Initialization sets `pointer-events-none` guard on non-open overlays.
- ✅ **Task 4:** Moved `transition:name` and `transition:animate` from `<img>` to wrapping `<div>` in `ProjectThumbnail.astro`, added `aspect-video` class for 16:9 ratio matching `ProjectVideoPlayer.astro`. Updated fallback placeholder from `aspect-[4/3]` to `w-full h-full` for consistent sizing.
- ✅ **Bug fixes:** (1) Added `is:global` to `<style>` blocks. (2) Moved ALL modal state to global CSS — removed competing Tailwind utilities (`opacity-0`, `translate-x-full`) from HTML since Tailwind's cascade layer takes precedence over global styles. CSS now controls both default hidden state and `.is-open` visible state entirely. (3) Added `wasPastHero` re-entry guard in `HeroScrollMorph.astro`.

### File List

- `src/components/HeroScrollMorph.astro` — MODIFIED: Wrapped init in `initScrollMorph()` with cleanup array, `astro:page-load` binding, scroll-past-exit reset logic with `wasPastHero` re-entry guard
- `src/components/ProjectThumbnail.astro` — MODIFIED: Moved `transition:name`/`transition:animate` to wrapper `<div>`, added `aspect-video`, wrapped script in `initThumbnails()` with `astro:page-load` re-init
- `src/components/InfoModal.astro` — MODIFIED: CSS class toggle (`.is-open`) replacing inline style manipulation, `<style is:global>` block, `pointer-events-none` guard on init, 300ms delay on close
- `src/components/ContactModal.astro` — MODIFIED: CSS class toggle (`.is-open`) replacing inline style + class manipulation, `<style is:global>` block, `pointer-events-none` guard on init, 300ms delay on close
- `src/components/ProjectVideoPlayer.astro` — INSPECTED ONLY: Verified `transition:name` on `<div>` (correct, matches Task 4 alignment)

## Change Log

- 2026-05-21: Implemented all 4 tasks — View Transitions re-binding, HeroScrollMorph reset on scroll-past exit (with wasPastHero re-entry guard), Modal CSS-controlled transitions (with is:global fix), View Transition morph alignment
- 2026-05-21: Fixed critical bugs — Astro scoped styles blocking modal `.is-open` rules (added `is:global`), HeroScrollMorph missing re-entry guard (`wasPastHero` flag)

## Status

- **Review Notes:** review
