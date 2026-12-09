---
title: 'Custom brand favicon'
type: 'feature'
created: '2026-12-09'
status: 'done'
route: 'one-shot'
---

# Custom brand favicon

## Intent

**Problem:** The site still shipped Astro's default favicon (SVG and ICO), not the brand logo.

**Approach:** Replace `favicon.svg` with a cleaned-up copy of the brand logo SVG, regenerate `favicon.ico` (16/32/48) and add a 180×180 `apple-touch-icon.png` from it, and link all three in the base layout.

## Suggested Review Order

**Icon links**

- ICO first with `sizes="32x32"` so modern browsers prefer the SVG; apple-touch-icon added.
  [`BaseLayout.astro:34`](../../src/layouts/BaseLayout.astro#L34)

**Assets**

- Brand logo, stripped of Illustrator metadata; green gradient works on light and dark tabs.
  [`favicon.svg:1`](../../public/favicon.svg#L1)

- Real multi-size ICO (PNG frames) for legacy browsers and `/keystatic`.
  [`favicon.ico`](../../public/favicon.ico)

- Opaque white background with padding, as iOS requires.
  [`apple-touch-icon.png`](../../public/apple-touch-icon.png)
