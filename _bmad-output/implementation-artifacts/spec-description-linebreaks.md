---
title: 'Preserve line breaks in project Short Description'
type: 'bugfix'
created: '2026-07-30'
status: 'done'
route: 'one-shot'
---

# Preserve line breaks in project Short Description

## Intent

**Problem:** The CMS "Short Description" field allows multiline input, but the project detail page rendered it inside a plain `<p>`, so HTML collapsed all line breaks — editor formatting was invisible on the live page. The raw (un-collapsed) value also leaked into the SEO `<meta description>` and JSON-LD, which expect single-line text.

**Approach:** Render the description with `whitespace-pre-line` (matching the existing pattern already used for the `intro`/long-description field) so line breaks display, trim stray leading/trailing blank lines, and derive a separate single-line, whitespace-collapsed value for the meta description and JSON-LD so those stay clean regardless of editor formatting.

## Suggested Review Order

**Visual rendering**

- Newlines now render as line breaks instead of being collapsed by HTML.
  [`[slug].astro:100-102`](../../src/pages/[slug].astro#L100)

**SEO/structured-data isolation**

- New single-line, whitespace-collapsed value keeps meta description and JSON-LD clean even when editors use line breaks.
  [`[slug].astro:34-42`](../../src/pages/[slug].astro#L34)
