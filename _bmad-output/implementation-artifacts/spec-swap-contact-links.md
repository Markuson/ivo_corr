---
title: 'Swap contact modal / mailto links in Info modal'
type: 'bugfix'
created: '2026-06-08'
status: 'done'
route: 'one-shot'
---

## Intent

**Problem:** In the Info modal, clicking the email address in the footer opened the contact form instead of the user's mail client, while the `_underscored_` text in the biography linked to `mailto:` instead of opening the contact form.

**Approach:** Swap the two behaviors — footer email becomes a plain `<a href="mailto:...">` link, and the `_text_` pattern in the biography generates a `<button>` that dispatches `open-contact-modal`.

## Suggested Review Order

- [`../../src/components/InfoModal.astro:7`](../../src/components/InfoModal.astro) — `parseBioWithLinks`: now emits `<button type="button" class="bio-contact-trigger">` instead of `<a href="mailto:">`, removes unused `email` parameter
- [`../../src/components/InfoModal.astro:153`](../../src/components/InfoModal.astro) — footer CONTACT section: `<button.info-contact-trigger>` → `<a href="mailto:">` plain link
- [`../../src/components/InfoModal.astro:317`](../../src/components/InfoModal.astro) — `bindInfoModalElements` JS: removed dead `.info-contact-trigger` block, added `.bio-contact-trigger` loop with `data-bio-contact-bound` idempotency guard
