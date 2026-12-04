---
title: 'Fix Theme Toggle'
type: 'bugfix'
created: '2026-05-20'
status: 'done'
baseline_commit: '7dea11eaee48e8bbe3248c5cd1a78f338e32c662'
context: ['_bmad-output/project-context.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The theme toggle button has two bugs: (1) clicking the toggle produces no visible change because a double event listener binds two click handlers — they cancel each other out by toggling the theme twice per click; (2) the sun/moon icon visibility is inverted — sun shows in dark mode and moon shows in light mode, when the user expects the opposite (state indicator pattern: moon = dark, sun = light).

**Approach:** Remove the redundant direct `bindThemeToggle()` call in ThemeToggle.astro that races with `astro:page-load`, keeping only the Astro lifecycle event listener. Swap the `opacity` classes on the sun and moon SVGs to match the state-indicator convention. The `dark:` CSS variant and Tailwind v4 setup are correctly configured and do not need changes.

## Boundaries & Constraints

**Always:**
- Use only Vanilla TypeScript in `<script>` tags (zero React in client)
- Tailwind v4 `@custom-variant dark` approach must be preserved
- `localStorage` key `ivocorr-theme` and `data-theme` attribute mechanism remain unchanged
- Critical inline FOUC-prevention script in BaseLayout.astro must not be modified

**Ask First:**
- None

**Never:**
- Do not rewrite the theme system or switch to a different theme mechanism
- Do not add React or third-party libraries
- Do not modify the global.css `@custom-variant` definition or CSS variables
- Do not change the BaseLayout.astro FOUC script

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Click toggle in light mode | `data-theme="light"`, local storage key `ivocorr-theme="light"` | `data-theme` becomes `"dark"`, knob slides right 22px, moon icon fades in (opacity 100), sun fades out (opacity 30), localStorage updated to `"dark"` | N/A |
| Click toggle in dark mode | `data-theme="dark"`, local storage key `ivocorr-theme="dark"` | `data-theme` becomes `"light"`, knob slides left to original position, sun icon fades in (opacity 100), moon fades out (opacity 30), localStorage updated to `"light"` | N/A |
| Navigate via View Transition after toggling | Theme was set to `"dark"` on previous page | Toggle re-binds after `astro:page-load`, single click handler works, theme persists correctly | If toggle element missing, silently skip binding |

</frozen-after-approval>

## Code Map

- `src/components/ThemeToggle.astro` — Theme toggle button with click handler and sun/moon SVGs; root cause of both bugs
- `src/layouts/BaseLayout.astro` — Wraps all pages, includes critical FOUC-prevention inline script (not to be modified)
- `src/styles/global.css` — Tailwind v4 `@custom-variant dark` definition and CSS theme variables (not to be modified)

## Tasks & Acceptance

**Execution:**
- [x] `src/components/ThemeToggle.astro` — Remove the direct `bindThemeToggle()` call on line 41, keeping only `document.addEventListener('astro:page-load', bindThemeToggle)` — Eliminates double event listener that causes toggle to cancel itself
- [x] `src/components/ThemeToggle.astro` — Swap sun icon class from `opacity-30 dark:opacity-100` to `opacity-100 dark:opacity-30` — Shows sun in light mode (current state indicator)
- [x] `src/components/ThemeToggle.astro` — Swap moon icon class from `opacity-100 dark:opacity-30` to `opacity-30 dark:opacity-100` — Shows moon in dark mode (current state indicator)

**Acceptance Criteria:**
- Given the page is in light mode (`data-theme="light"`), when the user clicks the theme toggle, then the theme switches to dark, the knob slides right, and the moon icon becomes visible while the sun fades out
- Given the page is in dark mode (`data-theme="dark"`), when the user clicks the theme toggle, then the theme switches to light, the knob slides left, and the sun icon becomes visible while the moon fades out
- Given View Transitions are active, when the user navigates between pages after toggling the theme, then the theme persists and the toggle continues to function with a single click

## Design Notes

**Current icon visibility (buggy — action indicator pattern):**
```
Sun:  opacity-30 dark:opacity-100  → visible in dark  (shows "click to go light")
Moon: opacity-100 dark:opacity-30  → visible in light (shows "click to go dark")
```

**Fixed icon visibility (state indicator pattern):**
```
Sun:  opacity-100 dark:opacity-30  → visible in light (indicates light mode is active)
Moon: opacity-30 dark:opacity-100  → visible in dark  (indicates dark mode is active)
```

## Verification

**Commands:**
- `pnpm run build` — expected: builds without errors

**Manual checks:**
- Open the site, click the theme toggle. Verify theme changes on first click, knob moves, correct icon shows for current theme
- Navigate to another page (if View Transitions are wired up). Verify toggle still works after navigation and theme persists

## Suggested Review Order

**Click handler fix (root cause)**

- Removed synchronous `bindThemeToggle()` call that raced with `astro:page-load` causing double-bind and self-canceling toggle
  [`ThemeToggle.astro:41`](../../src/components/ThemeToggle.astro#L41)

- Single `astro:page-load` listener now binds one click handler per page load
  [`ThemeToggle.astro:42`](../../src/components/ThemeToggle.astro#L42)

**Visual state indicator fix**

- Sun icon now visible in light mode (`opacity-100`, dims to `opacity-30` in dark)
  [`ThemeToggle.astro:10`](../../src/components/ThemeToggle.astro#L10)

- Moon icon now visible in dark mode (`dark:opacity-100`, dims to `opacity-30` in light)
  [`ThemeToggle.astro:16`](../../src/components/ThemeToggle.astro#L16)

- Knob translation aligns with icon positions: left in light (covers sun), right in dark (covers moon)
  [`ThemeToggle.astro:7`](../../src/components/ThemeToggle.astro#L7)
