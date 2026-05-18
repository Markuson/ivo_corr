---
title: 'Fix ProjectGrid masonry grid — missing centering and margins'
type: 'bugfix'
created: '2026-05-18'
status: 'done'
baseline_commit: '15038d319f5da4771ce30384f0859daaa91c2222'
context: ['_bmad-output/planning-artifacts/ux-design-specification.md']
---

<frozen-after-approval>

## Intent

**Problem:** The ProjectGrid masonry grid renders flush to the left edge of the viewport with no visible margins, violating the UX Design Specification ("márgenes enormes en computadoras de escritorio para enmarcar el contenido como si fuera la pared de una galería").

**Approach:** Add `max-w-7xl mx-auto` to the `<section>` element in `ProjectGrid.astro` so the grid content is constrained to 80rem and horizontally centered, while retaining the responsive padding (`px-6 md:px-12 lg:px-24`) for interior breathing room.

## Boundaries & Constraints

**Always:**
- Use Tailwind utility classes directly in HTML (no `@apply`, no custom CSS)
- Zero React in client
- Static Site Generation (`output: 'static'`)
- Pure CSS masonry layout (`columns` property) — no JS for positioning

**Never:**
- Add new wrapper elements or structural changes beyond class adjustments
- Use fixed pixel widths or margins
- Change the masonry column-count breakpoints

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Desktop viewport (≥1280px) | Section renders with `max-w-7xl mx-auto` | Grid centered with ~6rem (px-24) padding on each side, max 80rem total | N/A |
| Mobile viewport (<768px) | Section renders with same classes but no padding | Grid full-bleed (edge-to-edge) matching UX spec mobile behavior | N/A |
| Empty projects collection | No projects in CMS | Section not rendered (existing guard: `projects.length > 0`) | No-op |
| Screen wider than 80rem | Viewport > 1280px | Grid capped at 80rem, centered, with empty space on both sides | N/A |

</frozen-after-approval>

## Code Map

- `src/components/ProjectGrid.astro` — grid layout component; needs `max-w-7xl mx-auto` added to `<section>`
- `src/styles/global.css` — universal reset (`* { margin: 0; padding: 0 }`) strips browser defaults; fixed with explicit centering classes

## Tasks & Acceptance

**Execution:**
- [x] `src/components/ProjectGrid.astro` — Add `max-w-7xl mx-auto` to the `<section>` element's class list — Section must be constrained and centered so it doesn't render full-bleed

**Acceptance Criteria:**
- Given a viewport wider than 80rem (desktop), when the grid renders, then the section is horizontally centered with equal empty space on both sides
- Given a mobile viewport (<768px), when the grid renders, then the section is full-bleed (edge-to-edge) per UX spec "de borde a borde en dispositivos móviles"
- Given any viewport, when the grid renders, then the masonry columns flow naturally within the constrained container

## Verification

**Commands:**
- `pnpm run build` — expected: build succeeds with no errors
- `pnpm run preview` — expected: visit homepage, grid is centered with visible margins on both sides

## Spec Change Log

### Loopback 1 (specLoopIteration: 1)
- **Finding:** Acceptance auditor flagged that `px-6` at base/mobile breakpoint contradicts UX spec "colapsando elegantemente en diseños más ajustados, de borde a borde (full-bleed) en dispositivos móviles"
- **Amended:** Removed `px-6` from base level; padding now starts at `md:` breakpoint (`md:px-12 lg:px-24`). Mobile I/O entry and AC #2 updated to full-bleed. Removed empty inner `<div>` wrapper (blind hunter patch).
- **Avoids:** Mobile viewports getting 1.5rem padding sides when UX spec mandates full-bleed
- **KEEP:** `max-w-7xl mx-auto` on `<section>` for desktop centering; responsive padding from tablet upward; no new wrapper elements

## Suggested Review Order

- Entry point: section gets `max-w-7xl mx-auto` for centering, padding shifted to tablet+ breakpoints, dead `<div>` removed
  [`ProjectGrid.astro:10`](../../src/components/ProjectGrid.astro#L10)
