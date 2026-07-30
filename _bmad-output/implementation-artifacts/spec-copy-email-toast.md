---
title: 'Copy email to clipboard with toast in About Me (Info) modal'
type: 'feature'
created: '2026-07-30'
status: 'done'
route: 'one-shot'
---

## Intent

**Problem:** In the Info ("About Me") modal footer, clicking the email address opened the user's mail client via `mailto:` instead of the client's preferred behavior of copying the address to the clipboard.

**Approach:** Intercept the click on the footer email link, copy the address via the Clipboard API, and show a small pill toast confirming "Email copied to clipboard" styled with the site's existing design tokens (accent green, font-body, tracking-wider). The `mailto:` href stays on the anchor as a fallback for browsers without Clipboard API support, for modifier-clicks (Cmd/Ctrl/Shift/middle-click — preserved to open in a new tab as usual), and as a fallback if the copy itself fails.

## Suggested Review Order

**Copy-to-clipboard interaction**

- Click handler: guards modifier-clicks, copies via `data-email`, falls back to mailto on failure.
  [`InfoModal.astro:369`](../../src/components/InfoModal.astro#L369)

- Link markup carries `data-email` so the copied value never depends on parsing `href`.
  [`InfoModal.astro:156`](../../src/components/InfoModal.astro#L156)

**Toast component**

- Toast markup lives outside `.info-modal-overlay` so it isn't clipped by the overlay's own opacity/pointer-events transition when the modal closes mid-toast.
  [`InfoModal.astro:167`](../../src/components/InfoModal.astro#L167)

- `showEmailToast`: resets `textContent` before re-setting it so `aria-live="polite"` re-announces on repeated consecutive copies, and manages the 2.5s auto-dismiss timer.
  [`InfoModal.astro:212`](../../src/components/InfoModal.astro#L212)

- Toast fade/slide transition, matching the modal's existing 0.2s-class transitions.
  [`InfoModal.astro:193`](../../src/components/InfoModal.astro#L193)
