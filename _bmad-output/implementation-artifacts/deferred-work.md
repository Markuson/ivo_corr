# Deferred Work

Items surfaced during review that are pre-existing issues not caused by the current change.

- `framerateId` required in Keystatic (`min: 1`) but optional in Zod (`.optional()`) — inconsistency means hand-edited JSON can lack framerateId without Zod catching it
- Zod `http-check` is narrow — the `framerateId` validator's `.refine` only catches strings starting with `http`; doesn't catch protocol-relative URLs or other malformed inputs
- `document.addEventListener('astro:page-load', ...)` in `<script>` tags accumulates duplicate listeners across View Transition navigations. Affects: ThemeToggle.astro, InfoModal.astro, ContactModal.astro, AnimatedLogo.astro, ProjectVideoPlayer.astro. Fix: add `.hasAttribute('data-bound')` guard inside bind functions (like BaseLayout's `bindInfoTrigger` already does). ThemeToggle specifically: each navigation adds 1 `astro:page-load` listener → `bindThemeToggle` adds 1 click handler to the toggle button → after N navigations, 1 click triggers N theme flips (visible as toggle not working).
