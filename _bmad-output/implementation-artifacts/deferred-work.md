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
