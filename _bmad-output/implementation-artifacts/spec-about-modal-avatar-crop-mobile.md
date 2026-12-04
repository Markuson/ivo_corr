---
title: 'Fix about modal avatar cropped on mobile'
type: 'bugfix'
created: '2026-12-04'
status: 'done'
route: 'one-shot'
---

# Fix about modal avatar cropped on mobile

## Intent

**Problem:** On mobile the About modal content is taller than the viewport; the scroll container centered it with `align-items: center`, so it overflowed upwards out of the scrollable area and the top of the avatar GIF was cut off.

**Approach:** Drop `items-center` from the scroll container and center the grid with `m-auto` instead (auto margins center only when there is free space and fall back to top alignment on overflow). Add mobile-only top padding so the close button no longer overlaps the now fully visible avatar.

## Suggested Review Order

**Overflow-safe centering**

- Container no longer uses `items-center`, which pushed overflow above the scroll origin.
  [`InfoModal.astro:56`](../../src/components/InfoModal.astro#L56)

- `m-auto` centers when content fits, top-aligns when it overflows.
  [`InfoModal.astro:59`](../../src/components/InfoModal.astro#L59)

**Close button clearance**

- `pt-18` on mobile clears the 40px close button sitting at `top-6`.
  [`InfoModal.astro:56`](../../src/components/InfoModal.astro#L56)
