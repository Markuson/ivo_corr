---
title: 'Match Figma typography and layout in About modal and project detail'
type: 'bugfix'
created: '2026-12-08'
status: 'done'
route: 'one-shot'
---

# Match Figma typography and layout in About modal and project detail

## Intent

**Problem:** The Editorial New file is the Italic cut but was declared upright, and the `italic` utility on top produced a synthesized double slant. Type sizes, margins and columns in the About modal, project detail page and navbar also diverged from the Figma design (1366px frames, 30px margins, 12-column grid with 30px gutters).

**Approach:** Declare the font as italic under an honest filename, add the Figma text styles (Cuerpo 20, Destacados 25, Subtítulos 35, Títulos 45/110) as fluid Tailwind tokens, and rebuild the About modal, project detail and navbar typography and layout against the Figma frames.

## Suggested Review Order

**Font declaration**

- Editorial New declared as the italic face it really is.
  [`fonts.css:23`](../../src/fonts/fonts.css#L23)

- Display text requests italic so fallback fonts match while loading.
  [`global.css:124`](../../src/styles/global.css#L124)

**Type scale**

- Figma text styles as fluid tokens, mobile size up to the 1366px frame size.
  [`global.css:38`](../../src/styles/global.css#L38)

**About modal**

- 12-column grid from `lg`; portrait 415×504 like the Figma.
  [`InfoModal.astro:59`](../../src/components/InfoModal.astro#L59)

- Footer in three columns with label above value.
  [`InfoModal.astro:112`](../../src/components/InfoModal.astro#L112)

- Whole panel scrolls on mobile; close button keeps a background chip.
  [`InfoModal.astro:33`](../../src/components/InfoModal.astro#L33)

**Project detail**

- 30px margins and gutters, Títulos title, Cuerpo year and description.
  [`[slug].astro:81`](../../src/pages/[slug].astro#L81)

- New `lead` intro (Destacados, left) beside the long description (Cuerpo, right).
  [`[slug].astro:133`](../../src/pages/[slug].astro#L133)

- `lead` field in Keystatic and the content schema; `intro` relabelled as long description.
  [`keystatic.config.ts:221`](../../keystatic.config.ts#L221)

- Back link at Títulos size; opacity instead of color (global `a` reset wins over color utilities).
  [`BackNavigation.astro:3`](../../src/components/BackNavigation.astro#L3)

**Navbar**

- Cuerpo size, regular weight, no tracking, 30px desktop margins.
  [`BaseLayout.astro:94`](../../src/layouts/BaseLayout.astro#L94)

- Theme toggle as the Figma 28×14 pill; padding keeps a larger tap target.
  [`ThemeToggle.astro:4`](../../src/components/ThemeToggle.astro#L4)
