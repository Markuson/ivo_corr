---
title: 'Hero video starts reduced under the title on desktop'
type: 'bugfix'
created: '2026-12-09'
status: 'done'
review_loop_iteration: 0
baseline_commit: 'c38e4232b7764fe8646c782c08fac850aa0d2734'
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The client reports that on opening the site the hero video appears full-size instead of reduced under the title. On desktop the reduced state (`translateY(50vh) scale(0.4)`) is only applied by a deferred module script, so the first paint shows a full-viewport media box covering the title; and with `prefers-reduced-motion` the script returns early and `motion-reduce:transform-none!` keeps the video full-size permanently.

**Approach:** Give the desktop media its reduced initial state in CSS so it is correct before JS runs; under `prefers-reduced-motion` on desktop, show the existing static stacked layout (title above, video below) instead of the scroll-scrub layout.

## Boundaries & Constraints

**Always:**
- Desktop scroll-scrub behaviour once JS runs stays unchanged (0.4 → 1.0 scale, mute button counter-scale).
- Only `transform`/`opacity` animate; vanilla TS in Astro `<script>`, no new dependencies.
- Mobile portrait layout (< 768px) stays unchanged.

**Ask First:**
- Changing the scroll-morph math, the scroll-restoration behaviour, or the hero media markup in `index.astro`.

**Never:**
- Use Tailwind `translate-*`/`scale-*` utilities for the initial state: they set the individual `translate`/`scale` properties, which would compose with the inline `transform` the script writes and double the effect.
- Touch the iframe embed URL, `CustomLoader`, `ProjectGrid` or routing.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Desktop first paint | ≥ 768px, JS not yet run | Media already at `translateY(50dvh) scale(0.4)`, title visible | N/A |
| Desktop after JS | ≥ 768px, scrollY 0 | Same position, scrub works on scroll | N/A |
| Desktop reduced motion | ≥ 768px, `prefers-reduced-motion: reduce` | Static layout: title above, 16:9 video below, both fit the viewport; no scrub, no scroll hint | N/A |
| Mobile portrait | < 768px | Unchanged static layout | N/A |
| Restored scroll on reload | ≥ 768px, scrollY > 0 | JS sets the scale for that scroll position (expected) | N/A |

</frozen-after-approval>

## Code Map

- `src/components/HeroScrollMorph.astro` -- both layouts (mobile static, desktop scroll-scrub) and the scrub script; the only file changed.
- `src/components/VideoMuteButton.astro` -- reads `--hero-media-scale` to counter-scale; needs the initial value 0.4 set in CSS too.
- `src/components/ScrollHint.astro` -- already `motion-reduce:hidden`; no change.

## Tasks & Acceptance

**Execution:**
- [x] `src/components/HeroScrollMorph.astro` -- add `[transform:translateY(50dvh)_scale(0.4)]` and `[--hero-media-scale:0.4]` to `.hero-scroll-morph__media` -- correct first paint and mute button size before JS.
- [x] `src/components/HeroScrollMorph.astro` -- show the static layout on desktop under reduced motion (`md:motion-reduce:flex`) and hide the scroll-scrub layout there (`md:motion-reduce:hidden`); cap the static video width on desktop so title + video fit in `100dvh` -- reduced-motion users get the reduced composition instead of a full-size video.
- [x] `src/components/HeroScrollMorph.astro` -- update the header comment and the reduced-motion branch of the script to match.

**Acceptance Criteria:**
- Given desktop with JS throttled/slow, when the page first paints, then the title is visible and the video sits reduced below it.
- Given desktop with reduced motion, when the page loads, then the title is above a reduced 16:9 video and the page scrolls normally to the grid.

## Verification

**Commands:**
- `pnpm build` -- expected: no errors.

**Manual checks:**
- Desktop, DevTools CPU throttling 6x: no full-size flash at load; scrub unchanged.
- DevTools → Rendering → emulate `prefers-reduced-motion: reduce` at 1440×900 and 1280×720: static stacked layout, no overflow.
- 390px portrait: unchanged.

## Suggested Review Order

**Correct first paint on desktop**

- Reduced state lives in CSS now; arbitrary `transform` so the script's inline transform replaces it.
  [`HeroScrollMorph.astro:39`](../../src/components/HeroScrollMorph.astro#L39)

**Reduced motion on desktop**

- Static stacked layout also shows on md+ when reduced motion is on.
  [`HeroScrollMorph.astro:14`](../../src/components/HeroScrollMorph.astro#L14)

- Video width capped so title + 16:9 video fit in 100dvh on desktop.
  [`HeroScrollMorph.astro:18`](../../src/components/HeroScrollMorph.astro#L18)

- Scroll-scrub layout hidden under reduced motion.
  [`HeroScrollMorph.astro:24`](../../src/components/HeroScrollMorph.astro#L24)

- Script's reduced-motion branch just returns; nothing visible to scrub.
  [`HeroScrollMorph.astro:64`](../../src/components/HeroScrollMorph.astro#L64)
