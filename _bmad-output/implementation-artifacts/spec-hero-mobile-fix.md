---
title: 'Hero Scroll Morph – Mobile Fix + Video/Text Overlap'
type: 'bugfix'
created: '2026-06-08'
status: 'done'
baseline_commit: 'dced64eff5e5b45526177d1233c61bab085ea74e'
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** On mobile, two issues: (1) the scroll-morph animation looks broken (scale/position feels wrong); and (2) at page load the video iframe overlaps the H1 text, partially hiding it. Both bugs are mobile-only — desktop is unaffected.

**Approach:** Replace the mobile scroll-morph with a static autoplay video (no scroll scrubbing — the UX spec explicitly allows this fallback); as part of that same mobile path, position the video correctly below the H1 so no overlap occurs at load.

## Boundaries & Constraints

**Always:**
- Only `transform` and `opacity` may be animated (never `width`, `height`, `margin`) — compositor-thread only.
- Use `100dvh` for viewport height references.
- Passive scroll listeners with `requestAnimationFrame`.
- Desktop behavior (scroll scrub) must remain **unchanged**.
- `prefers-reduced-motion` branch must still be respected.

**Ask First:**
- If the autoplay static fallback on mobile also looks bad (e.g., video doesn't fill viewport cleanly), ask before trying a different approach.

**Never:**
- Add React or any JS framework to the client.
- Touch `ProjectGrid.astro`, routing, or any other component.
- Change the hero video source or iframe embed URL.
- Introduce new npm dependencies.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Desktop initial load | `scrollY === 0`, viewport ≥ 768px | Video starts at `scale(0.4)` centered below H1; H1 fully visible | — |
| Desktop scroll | User scrolls down | Video scales from 0.4 → 1.0; H1 gradually covered; no layout shift | — |
| Mobile portrait initial load | `scrollY === 0`, viewport < 768px | Video displayed as static autoplay (no scroll scrub); H1 fully visible above it, no overlap | — |
| Mobile landscape | viewport < 768px && width > height | Treat as desktop scrub path (existing behavior) | — |
| `prefers-reduced-motion` | System setting active | No transform applied; video shown static at full opacity | — |
| Video not available | `heroVideoId` is null/undefined | Fallback `<div class="hero-fallback">` shown; no JS error | — |

</frozen-after-approval>

## Code Map

- `src/components/HeroScrollMorph.astro` — the single file responsible for scroll scrub logic, layout, and the mobile/desktop branch. Both bugs live here.
- `src/pages/index.astro` -- renders `<HeroScrollMorph>`; passes `slot="text"` (H1) and `slot="media"` (video iframe). Read-only reference.

## Tasks & Acceptance

**Execution:**

- [x] `src/components/HeroScrollMorph.astro` -- **Mobile portrait path: disable scroll scrub AND fix video position**. On portrait mobile (`window.innerWidth < 768 && window.innerHeight > window.innerWidth`): skip attaching the scroll listener entirely; apply a fixed CSS layout that places the video visually below the H1 (no overlap at load). The video should fill the lower portion of the viewport in a static autoplay state. This single path fixes both bugs simultaneously on mobile.

- [x] `src/components/HeroScrollMorph.astro` -- **Remove the desktop overlap task** — Marc confirmed the text/video overlap is mobile-only. Desktop `startY = viewportH * 0.5` with `scale(0.4)` already clears the H1 correctly. No change needed for desktop.

**Acceptance Criteria:**

- Given **desktop** at `scrollY === 0`, when the page loads, then the H1 is fully readable and desktop scroll scrub is unaffected (no regression).
- Given **desktop**, when the user scrolls down, then the video scales smoothly from its initial size to full-viewport without layout jumps.
- Given a **portrait mobile device** (`width < height, width < 768px`), when the page loads, then: (a) the scroll-morph animation is NOT active; (b) the video is displayed in a static autoplay state positioned below the H1 with no overlap.
- Given a portrait mobile device, when the user scrolls, then the page scrolls normally (no scroll scrubbing, no locked Y-axis).
- Given `prefers-reduced-motion` is active, when the page loads on any device, then no transform animation runs; the video renders at full opacity without movement.
- Given `heroVideoId` is null, when the page loads, then no JS error is thrown and the fallback element is rendered.

## Design Notes

The UX spec (section "Estrategia de Plataforma") explicitly states: *"Si el escalado por scroll en el móvil es entrecortado, retrocede a paralaje por giroscopio o reproducción automática estática."* We choose **static autoplay** as the simplest and most performant degradation. This single switch also resolves the text/video overlap since the static layout can place the video cleanly below the H1 without the transform math that caused the overlap during scroll-scrub mode.

## Verification

**Commands:**
- `pnpm build` -- expected: zero errors, zero type errors

**Manual checks:**
- Open on desktop: H1 fully visible at load; video below it; smooth scale on scroll — **must be unchanged**.
- Open on a 390px wide mobile browser (or DevTools mobile simulation, portrait): no scroll scrub; video plays statically below the H1; H1 fully readable.
- Enable `prefers-reduced-motion` in OS: no animation; video visible.

## Suggested Review Order

**Mobile portrait branch — core fix**

- Entry point: `isPortraitMobile()` guard + early-return that activates the static path.
  [`HeroScrollMorph.astro:99`](../../src/components/HeroScrollMorph.astro#L99)

- State reset at the top of each init — prevents stale `is-mobile-static` across orientation changes and SPA nav.
  [`HeroScrollMorph.astro:90`](../../src/components/HeroScrollMorph.astro#L90)

- `onResize` calls full `initScrollMorph()` (not just `updateScale`) so branch re-evaluates on resize/rotation.
  [`HeroScrollMorph.astro:163`](../../src/components/HeroScrollMorph.astro#L163)

**CSS static layout — text/video stacking**

- Root flex-column layout activated by `.is-mobile-static`; replaces the `200dvh` scroll-scrub container.
  [`HeroScrollMorph.astro:69`](../../src/components/HeroScrollMorph.astro#L69)

- Semantic class `hero-scroll-morph__video-wrapper` replaces fragile `:last-child` selector.
  [`HeroScrollMorph.astro:37`](../../src/components/HeroScrollMorph.astro#L37)

**Landscape-mobile regression fix**

- `startY = viewportH * 0.4` preserved for landscape-mobile; desktop keeps `0.5`.
  [`HeroScrollMorph.astro:142`](../../src/components/HeroScrollMorph.astro#L142)

**Edge-case guards**

- `>=` in portrait check covers square viewports (`width === height`).
  [`HeroScrollMorph.astro:97`](../../src/components/HeroScrollMorph.astro#L97)

- `if (!viewportH) return` guards division-by-zero in headless/zero-height context.
  [`HeroScrollMorph.astro:133`](../../src/components/HeroScrollMorph.astro#L133)
