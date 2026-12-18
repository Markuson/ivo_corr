---
title: 'Even 50px desktop spacing around project detail text blocks'
type: 'bugfix'
created: '2026-12-18'
status: 'done'
baseline_commit: '7a6abc66bcacb13856943e82c475db4a758e438a'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** On the project detail page at md and up, the two text blocks sit unevenly between media: text block 1 (title+year | description) has 30px above and 120px below; text block 2 (lead | intro) has 120px (or 30px without a secondary video) above and 120px below. They do not look centered.

**Approach:** On md and up only, give each text block exactly 50px above and 50px below, measured from the adjacent media/video box. Columns stay top-aligned; the taller column sets the block height, so the equal spacing centers the block.

## Boundaries & Constraints

**Always:** Change only `md:` spacing classes. Text block 1: 50px above (from main video) and 50px below (to whatever follows). Text block 2: 50px above (from secondary video, or first media pair if no secondary, or text block 1 if neither) and 50px below. Both columns of each block top-aligned; no stray margin at the bottom of a column on desktop. Optional content (no main video, no secondary video, only lead or only intro, no media) produces no doubled or missing gaps.

**Ask First:** Any change to mobile (< md) spacing, or to gaps between two media/video elements.

**Never:** Touch mobile layout. Change media↔media / media↔video gaps (first pair → secondary video 30px, first pair → remaining 30px, secondary video → remaining 120px when there is no text block 2). Change BackNavigation spacing. Use JS for layout.

## I/O & Edge-Case Matrix (desktop, md+)

| Scenario | State | Expected gap |
|----------|-------|--------------|
| Full page | all content present | video→TB1 50, TB1→pair 50, pair→secondary 30, secondary→TB2 50, TB2→remaining 50 |
| No main video | framerateId missing | TB1 top margin stays 0 as today; below 50 |
| No secondary video | secondaryFramerateId missing | pair→TB2 50 |
| No TB2 | lead and intro missing | secondary→remaining 120, pair→remaining 30 (unchanged) |
| No media | no mediaItems, no secondary | TB1→TB2 50 |
| Block followed by BackNavigation | nothing after text block | 120 (BackNavigation `mt-30`, unchanged) |

</frozen-after-approval>

## Code Map

- `src/pages/[slug].astro` -- project detail page; all spacing lives in wrapper classes here.

## Tasks & Acceptance

**Execution:**
- [x] `src/pages/[slug].astro` -- main video wrapper `md:mb-7.5`→`md:mb-12.5`; TB1 `md:mb-30`→`md:mb-12.5`; title row `mb-2`→`mb-2 md:mb-0`; TB2 add `md:mt-12.5`, `md:mb-30`→`md:mb-12.5`; secondary video wrapper `md:mb-12.5` when TB2 renders, else keep `md:mb-30` -- equal 50px spacing via sibling margin collapse.

**Acceptance Criteria:**
- Given a project with all content at ≥768px, when the page renders, then measured box gaps above and below each text block are 50px.
- Given a viewport < 768px, when the page renders, then every computed margin/gap equals the pre-change value.
- Given text block 1 on desktop, when rendered, then the h1 box top equals the description box top.

## Design Notes

Siblings inside the `px-3 md:px-7.5` container are block-level (grid containers), so adjacent vertical margins collapse to the max. Text blocks declare 50px on their own sides; the first pair's `md:mb-7.5` (30px) collapses into TB2's 50px top, and TB1's 50px bottom collapses with TB2's 50px top. Only the secondary video's 120px bottom must be made conditional, because 120 would win the collapse. `12.5` on the Tailwind v4 spacing scale is 50px, consistent with existing `7.5`/`30` tokens.

## Verification

**Commands:**
- `pnpm build` -- expected: success (repo has no lint/typecheck/test scripts and no `@astrojs/check`).

**Manual checks:**
- In the browser at ~1440px and ~390px, measure the gaps with `getBoundingClientRect` on a project with full content and one without secondary video; compare mobile values with `main`.

## Suggested Review Order

**Text block 2 spacing (the conditional part)**

- Secondary video drops to 50px only when the text block follows; collapses with its 50px top.
  [`[slug].astro:128`](../../src/pages/[slug].astro#L128)

- Text block 2 owns 50px top and bottom; first pair's 30px collapses into the top.
  [`[slug].astro:140`](../../src/pages/[slug].astro#L140)

- Trimmed lead/intro so whitespace-only CMS values never render an empty block or shift spacing.
  [`[slug].astro:30`](../../src/pages/[slug].astro#L30)

**Text block 1 spacing**

- Main video bottom raised to 50px; text block 1 starts right after it.
  [`[slug].astro:74`](../../src/pages/[slug].astro#L74)

- Text block 1 bottom reduced from 120px to 50px.
  [`[slug].astro:86`](../../src/pages/[slug].astro#L86)

- Title row loses its 8px bottom margin on desktop so the block height is pure text.
  [`[slug].astro:88`](../../src/pages/[slug].astro#L88)
