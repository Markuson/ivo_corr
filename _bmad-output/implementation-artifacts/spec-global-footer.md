---
title: 'Site-wide footer and Info page fitting the viewport'
type: 'feature'
created: '2026-12-10'
status: 'done'
baseline_commit: '6ff729f38d6ae5bcf9b5b47c7c968fa910bd902a'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The footer (name ©year, SOCIAL, CONTACT) only exists on `/info`, and there it is cut off below the fold on most desktop viewports. Measured at 1792×1039, the page is 1052px tall. The cause is layout, not content: the avatar's width-driven height (677px) plus the Back row under it push the footer down.

**Approach:** Extract the footer into a shared component rendered by `BaseLayout` on every page, pinned to the viewport bottom when a page is shorter than the viewport. On `/info` at `lg+`, cap the avatar so avatar + Back + footer fit in the viewport while keeping its aspect ratio. The footer then only drops below the fold when the text column itself is taller.

## Boundaries & Constraints

**Always:**
- The footer looks the same as today on `/info`: same markup, grid, typography, social links, email copy-to-clipboard and toast. It is a `<footer>` landmark outside `<main>`.
- Home: the footer goes right after the project grid. Project detail: it goes after the Back link, and the page's existing bottom spacing (`pb-16`) is unchanged.
- Avatar on `/info` at `lg+` keeps its 415/504 aspect ratio, with no cropping or letterboxing. Its width is the smaller of the column width and what fits the viewport height, with a sensible minimum on very short screens.
- The Back position from the previous spec is unchanged: under the avatar at `lg+`, last item on mobile, directly above the footer.
- Vanilla TS, rebound on `astro:page-load`, guarded against double binding.

**Ask First:**
- Any change to the home hero scroll-morph or the project grid spacing beyond appending the footer.

**Never:**
- Change footer content or styling.
- Make the footer `position: fixed` or sticky.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Info, desktop | `/info` at 1792×1039, 1440×900, 1366×768 | Whole footer visible without scrolling | N/A |
| Info, tall text | Text column taller than the viewport | Footer follows content below the fold | N/A |
| Info, mobile | `< lg` | Content stacks; footer after Back | N/A |
| Home | Scroll to end | Footer after the last project thumbnail | N/A |
| Project | Scroll to end | Footer after Back | N/A |
| Copy email | Click footer email on any page | Copies and shows toast | No clipboard / rejection → `mailto:` |
| View Transitions | `/` → project → `/info` → `/` | One footer per page; email copy works once per click | N/A |

</frozen-after-approval>

## Code Map

- `src/pages/info.astro` -- holds the footer markup, toast, email-copy script and bio-trigger script; `min-h-dvh` wrapper; avatar grid cell
- `src/layouts/BaseLayout.astro` -- body: fixed header, `<slot />`, `ContactModal`
- `src/pages/index.astro`, `src/pages/[slug].astro` -- pages that will now get the footer through the layout

## Tasks & Acceptance

**Execution:**
- [x] `src/components/SiteFooter.astro` -- new component: move the footer markup, the toast, the toast/email-copy CSS and the email-copy script out of `info.astro`. Root is `<footer class="mt-auto px-6 md:px-7.5 pb-6 md:pb-7.5">`. Query the email link from inside the footer -- single source for every page
- [x] `src/layouts/BaseLayout.astro` -- wrap `<slot />` and `<SiteFooter />` in `<div class="min-h-dvh flex flex-col">`, with the slot content inside a plain block `<div>` so page flow is not affected -- footer on every page, pinned to the bottom on short pages
- [x] `src/pages/info.astro` -- remove the footer, toast and email-copy code, but keep the bio-trigger script. The page root becomes `<main>`, with the current padding and grid and without `min-h-dvh`. Avatar cell at `lg`: `lg:w-[min(100%,max(12rem,calc((100dvh-24rem)*415/504)))]`, keeping `aspect-[415/504]`. The 24rem reserves space for the top padding, the gap, the Back row, the bottom padding and the footer. Text column `lg:row-span-2` and Back `lg:self-end`, so a text column taller than the avatar does not stack the Back row under it -- fixes the cut-off

**Acceptance Criteria:**
- Given `/info` at 1792×1039, 1440×900 or 1366×768, when the page loads, then `footer.getBoundingClientRect().bottom <= innerHeight`.
- Given any page, then there is exactly one `contentinfo` landmark, and email copy works.

## Spec Change Log

## Verification

**Commands:**
- `pnpm build` -- expected: succeeds

**Manual checks (if no CLI):**
- In the dev server on port 4399, resize to each matrix viewport and measure the footer bottom against `innerHeight` on `/info`. Scroll `/` and a project page to the end in both themes, at mobile and desktop widths.

## Suggested Review Order

**Site-wide footer**

- Column wrapper pins the footer to the bottom on short pages; slot stays in a plain block.
  [`BaseLayout.astro:128`](../../src/layouts/BaseLayout.astro#L128)

- Single footer instance rendered for every page.
  [`BaseLayout.astro:132`](../../src/layouts/BaseLayout.astro#L132)

- Footer markup moved verbatim from `/info`; `mt-auto` does the pinning.
  [`SiteFooter.astro:7`](../../src/components/SiteFooter.astro#L7)

- Email copy scoped to the footer, rebound on `astro:page-load`.
  [`SiteFooter.astro:116`](../../src/components/SiteFooter.astro#L116)

**Info page fits the viewport**

- Avatar width capped by viewport height so avatar + Back + footer fit.
  [`info.astro:33`](../../src/pages/info.astro#L33)

- Text spans both rows so tall text doesn't stack the Back row beneath it.
  [`info.astro:42`](../../src/pages/info.astro#L42)

- Back bottom-aligned in the left column, directly above the footer.
  [`info.astro:79`](../../src/pages/info.astro#L79)

**Peripherals**

- Toast moved with the footer.
  [`SiteFooter.astro:75`](../../src/components/SiteFooter.astro#L75)
