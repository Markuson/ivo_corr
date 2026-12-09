---
title: 'Info page replaces Info modal; fix navbar Info link colors'
type: 'feature'
created: '2026-12-09'
status: 'done'
baseline_commit: '6bb6071506c17d89d8a069843c0246c4cf36a1e1'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The navbar "Info" link has its colors inverted versus Figma (full text color at rest, dimmed on hover) in both themes, and the About content lives in a full-screen modal that hides the navbar, while Figma shows it as a regular page with the navbar on top.

**Approach:** Turn the Info modal into a static `/info` page rendered inside `BaseLayout` (navbar visible), reuse the project-detail `BackNavigation` above a page-only footer, and make the navbar Info a real link: dimmed at rest, full text color on hover and when it is the current page.

## Boundaries & Constraints

**Always:**
- Info link at rest is `text-text` at ~50% opacity (Figma grey); hover/focus-visible and `aria-current="page"` render full `text-text`. Same rule in light and dark (driven by theme tokens).
- `/info` keeps the modal's content and layout 1:1: avatar GIF, headline, bio with `_..._` contact triggers opening `ContactModal`, Areas of work, Selected clients, footer (name ©year, SOCIAL, CONTACT with copy-email toast).
- Footer belongs only to `/info` (not added to `BaseLayout`) and sits at the bottom of the viewport when content is short.
- Back (`BackNavigation`, links to `/`) sits directly above the footer: on `lg+` in the left column under the avatar; below `lg` after all content.
- Vanilla TS in Astro `<script>`, bindings re-run on `astro:page-load` (View Transitions), no React on client.

**Ask First:**
- Adding a "Work" nav link (shown in Figma, absent in code).
- Changing `BackNavigation` styling or behavior for the project page.

**Never:**
- Keep any modal behavior for Info (overlay, scroll lock, focus trap, close X, ESC).
- Add a site-wide footer.
- Touch `ContactModal` or the `__ivocorr_modals` manager.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Navigate to info | Click navbar "Info" on any page | Navigates to `/info` with navbar visible; Info link full color, `aria-current="page"` | N/A |
| Direct load | Open `/info` URL | Same page rendered statically | N/A |
| Bio contact trigger | Click underlined bio text | `ContactModal` opens over the page | N/A |
| Copy email | Plain left click email | Copies to clipboard, toast shows | No clipboard API / rejection → falls back to `mailto:` |
| Return | Click Back | Navigates to `/` | N/A |
| Re-visit via View Transitions | `/` → `/info` → `/` → `/info` | Triggers and email copy work, no duplicated handlers | N/A |

</frozen-after-approval>

## Code Map

- `src/layouts/BaseLayout.astro` -- header nav with `#info-trigger` button, mounts `InfoModal`, `bindInfoTrigger` script
- `src/components/InfoModal.astro` -- current modal: content, footer, email toast, modal JS
- `src/components/BackNavigation.astro` -- reusable Back link (used by `src/pages/[slug].astro`)
- `src/pages/[slug].astro` -- reference for page structure inside `BaseLayout`
- `_docs/figma screenshots/info modal & contact form modal.png` -- target layout and nav color states

## Tasks & Acceptance

**Execution:**
- [x] `src/pages/info.astro` -- create page in `BaseLayout` (title/description for About) porting markup from `InfoModal.astro`: `<main>` as `min-h-dvh flex flex-col` with top padding clearing the fixed header (`pt-18 md:pt-26`), content grid, then `BackNavigation` as a grid item (`lg:col-span-4 lg:row-start-2`) so it lands under the avatar on desktop and last on mobile, then footer pushed down with `mt-auto`; headline becomes `h1`; port toast markup/CSS and only the bio-trigger + email-copy JS (bound on `astro:page-load`, guarded by data attributes) -- page replaces modal
- [x] `src/layouts/BaseLayout.astro` -- replace `#info-trigger` button with `<a href="/info">` using `text-text/50 hover:text-text focus-visible:text-text transition-colors`, plus `aria-current="page"` and `text-text` when `Astro.url.pathname` is `/info` or `/info/`; remove `InfoModal` import/mount and the `bindInfoTrigger` script -- nav colors per Figma, modal gone
- [x] `src/components/InfoModal.astro` -- delete -- no longer used

**Acceptance Criteria:**
- Given light or dark theme on `/`, when the navbar renders, then "Info" is grey at rest and full text color on hover.
- Given `/info`, when viewed at `lg+`, then Back is under the avatar in the left column directly above the footer; below `lg` it is after Selected clients directly above the footer.
- Given `/info` with short content on a tall viewport, then the footer sits at the viewport bottom.
- Given the codebase, when searching for `info-modal` / `open-info-modal`, then no references remain.

## Spec Change Log

## Verification

**Commands:**
- `pnpm build` -- expected: succeeds and emits `/info` route
- `pnpm astro check` -- expected: no new errors in touched files

**Manual checks (if no CLI):**
- `pnpm dev`: check `/`, `/info`, a project page in both themes at mobile and desktop widths; tab through `/info` (Back, bio triggers, social links, email all reachable).

## Suggested Review Order

**Navbar Info link**

- Real link replaces the modal trigger; grey at rest, full color on hover/current page.
  [`BaseLayout.astro:114`](../../src/layouts/BaseLayout.astro#L114)

- Active-state detection tolerates trailing slash.
  [`BaseLayout.astro:26`](../../src/layouts/BaseLayout.astro#L26)

- InfoModal mount removed; ContactModal stays global for the bio triggers.
  [`BaseLayout.astro:128`](../../src/layouts/BaseLayout.astro#L128)

**Info page layout**

- Page wrapper: min-height viewport column so the footer sits at the bottom.
  [`info.astro:27`](../../src/pages/info.astro#L27)

- Back as a grid item: row 2 left column on desktop, last item on mobile.
  [`info.astro:81`](../../src/pages/info.astro#L81)

- Page-only footer, outside `<main>` so it is a contentinfo landmark.
  [`info.astro:86`](../../src/pages/info.astro#L86)

- Headline promoted to the page `h1`; sub-headings became `h2`.
  [`info.astro:45`](../../src/pages/info.astro#L45)

**Behavior ported from the modal**

- Bio contact triggers and email copy, rebound on `astro:page-load`.
  [`info.astro:197`](../../src/pages/info.astro#L197)

- Copy-email toast markup.
  [`info.astro:155`](../../src/pages/info.astro#L155)
