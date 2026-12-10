# Deferred Work

Items surfaced during review that are pre-existing issues not caused by the current change.

- `framerateId` required in Keystatic (`min: 1`) but optional in Zod (`.optional()`) — inconsistency means hand-edited JSON can lack framerateId without Zod catching it
- Zod `http-check` is narrow — the `framerateId` validator's `.refine` only catches strings starting with `http`; doesn't catch protocol-relative URLs or other malformed inputs
- `document.addEventListener('astro:page-load', ...)` in `<script>` tags accumulates duplicate listeners across View Transition navigations. Affects: ThemeToggle.astro, InfoModal.astro, ContactModal.astro, AnimatedLogo.astro, ProjectVideoPlayer.astro. Fix: add `.hasAttribute('data-bound')` guard inside bind functions (like BaseLayout's `bindInfoTrigger` already does). ThemeToggle specifically: each navigation adds 1 `astro:page-load` listener → `bindThemeToggle` adds 1 click handler to the toggle button → after N navigations, 1 click triggers N theme flips (visible as toggle not working).
- source_spec: none
  summary: Keystatic's `description` field help text for the projects collection ("Brief description shown in the portfolio grid") is inaccurate — `project.data.description` is only rendered on the project detail page (`[slug].astro`), never in the grid/thumbnail components.
  evidence: Confirmed via grep across `ProjectThumbnail.astro`/`index.astro` — no references to `description` there. Surfaced during the "Short Description" line-break rendering fix; unrelated to that change.
- source_spec: `_bmad-output/implementation-artifacts/spec-about-modal-social-links.md`
  summary: The LinkedIn/Instagram/Behance social links in the About modal footer (and the mailto contact link) use `target="_blank"` with no `aria-label` indicating they open in a new tab.
  evidence: Pre-existing pattern in `InfoModal.astro`, unchanged by the conditional-visibility fix for empty social URLs; not introduced by this change.

- source_spec: `_bmad-output/implementation-artifacts/spec-client-access-setup.md`
  summary: Remove the `entryBranch` spread from `keystatic.config.ts`; it is not a Keystatic 0.5.50 GitHub storage option and `PUBLIC_KEYSTATIC_ENTRY_BRANCH` is undocumented.
  evidence: `entryBranch` appears nowhere in `node_modules/@keystatic/core/dist`; same situation as the removed `allowedUsers`.
- source_spec: `_bmad-output/implementation-artifacts/spec-client-access-setup.md`
  summary: Document `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` and `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` in `.env.example`.
  evidence: Keystatic GitHub mode requires them and they exist in the local `.env`, but `.env.example` omits them.
- source_spec: `_bmad-output/implementation-artifacts/spec-client-access-setup.md`
  summary: Add a typecheck script (`astro check`) so invalid config keys like `allowedUsers` are caught.
  evidence: `allowedUsers` was never in Keystatic's types yet nothing flagged it; `package.json` has no typecheck or lint script.
- source_spec: `_bmad-output/implementation-artifacts/spec-client-access-setup.md`
  summary: Warn at build time when `PUBLIC_WEB3FORMS_KEY` is empty or a placeholder.
  evidence: `src/components/ContactModal.astro:4` falls back to `""`, so a misconfigured deploy renders a form that always fails.
- source_spec: `_bmad-output/implementation-artifacts/spec-project-video-mute.md`
  summary: Give the primary and secondary project videos distinct accessible names.
  evidence: `src/pages/[slug].astro` can render two `ProjectVideoPlayer`s, both titled "Project video" with identical "Mute video" buttons.
- source_spec: `_bmad-output/implementation-artifacts/spec-about-modal-avatar-crop-mobile.md`
  summary: Use `max-h-dvh` instead of `max-h-screen` on the About modal panel.
  evidence: `src/components/InfoModal.astro:33` relies on 100vh, which exceeds the visible area on iOS Safari with the toolbar shown; only `h-full` currently masks it.
- source_spec: `_bmad-output/implementation-artifacts/spec-about-modal-avatar-crop-mobile.md`
  summary: Rethink the About modal footer on short viewports (e.g. landscape phones).
  evidence: The footer at `src/components/InfoModal.astro:114` is outside the scroll area and stacks vertically on mobile, leaving a very small scrollable region on ~375px-tall screens.
- source_spec: `_bmad-output/implementation-artifacts/spec-editorial-new-double-italic.md`
  summary: Extract a shared pill button component for the Contact modal Send and Close buttons.
  evidence: `src/components/ContactModal.astro:97` and `:117` repeat nearly identical long class lists.
- source_spec: `_bmad-output/implementation-artifacts/spec-editorial-new-double-italic.md`
  summary: Grid thumbnail captions render in Editorial New via the global `h3` rule; Figma uses Neue Montreal (Cuerpo).
  evidence: `src/components/ProjectThumbnail.astro:99` has no font class, so `h1, h2, h3 { font-family: var(--font-display) }` in `src/styles/global.css` applies.
- source_spec: `_bmad-output/implementation-artifacts/spec-editorial-new-double-italic.md`
  summary: Align mobile side margins between the header (24px) and the project detail content (12px).
  evidence: `src/layouts/BaseLayout.astro:94` uses `left-6`/`right-6` while `src/pages/[slug].astro:81` uses `px-3`.

- source_spec: `_bmad-output/implementation-artifacts/spec-custom-favicon.md`
  summary: Add a site.webmanifest with 192/512 px icons and a theme-color meta for Android/PWA home-screen icons.
  evidence: Only favicon.svg/.ico and apple-touch-icon exist; Android "Add to Home screen" falls back to a low-resolution icon.

- source_spec: `_bmad-output/implementation-artifacts/spec-info-page.md`
  summary: HTML-escape CMS strings rendered with `set:html` on the Info page (headline, bio) and tighten the `_..._` bio trigger regex.
  evidence: `src/pages/info.astro` (ported unchanged from the old modal) injects `infoModalHeadline` and `bio` raw, bypassing the `allowHTML: false` stance; snake_case or emails with underscores turn into stray buttons.
- source_spec: `_bmad-output/implementation-artifacts/spec-info-page.md`
  summary: Guard optional `areasOfWork` / `selectedClients` on the Info page so an empty or missing list hides its row instead of breaking the build.
  evidence: `src/content.config.ts` marks both optional while `src/pages/info.astro` calls `.join` unconditionally.
- source_spec: `_bmad-output/implementation-artifacts/spec-info-page.md`
  summary: Rename the `infoModalHeadline` global setting now that Info is a page.
  evidence: The modal no longer exists; renaming touches the Keystatic schema and stored content, so it was kept out of this change.
- source_spec: `_bmad-output/implementation-artifacts/spec-info-page.md`
  summary: Return focus to the triggering element when `ContactModal` closes.
  evidence: `src/components/ContactModal.astro` focuses `#contact-name` on open but never restores focus, so keyboard users opening it from the Info bio land on `<body>`.
- source_spec: `_bmad-output/implementation-artifacts/spec-global-footer.md`
  summary: Derive the Info avatar's height budget from the real footer height instead of the hard-coded 24rem.
  evidence: `src/pages/info.astro` caps the avatar with `calc((100dvh-24rem)*415/504)`; text zoom, wrapped social links or a footer redesign would exceed the budget and push the footer below the fold again.
