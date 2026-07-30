---
title: 'Hide empty social links in About modal'
type: 'bugfix'
created: '2026-07-30'
status: 'done'
route: 'one-shot'
---

# Hide empty social links in About modal

## Intent

**Problem:** The About modal footer always rendered LinkedIn, Instagram, and Behance links (falling back to `href="#"`) even when `globalSettings` had no URL configured for them, and always showed the "SOCIAL" label regardless.

**Approach:** Render each social link only when its URL is set, and render the "SOCIAL" label plus its wrapper only when at least one of the three URLs is set — so missing links disappear without leaving dead `#` links or an empty-looking label, and the flex footer reflows cleanly with fewer items.

## Suggested Review Order

- Conditional render guards individual links and the whole "SOCIAL" block based on which URLs are actually set.
  [`InfoModal.astro:123`](../../src/components/InfoModal.astro#L123)
