---
title: 'Optional Secondary Video for Projects'
type: 'feature'
created: '2026-05-15'
baseline_commit: '2797e2526ca3f57a5679afd482aadd2f0e8aa53a'
status: 'done'
context:
  - 'src/content.config.ts'
  - 'keystatic.config.ts'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Projects currently support only one framerate.tv video (`framerateId`). The client wants to optionally add a second video to the project CMS data.

**Approach:** Add an optional `secondaryFramerateId` field to the project schema (Keystatic + Zod) following the exact same pattern as `framerateId`. Rendering on the detail page will be handled later.

## Boundaries & Constraints

**Always:**
- Store only the framerate.tv video ID — never the full URL (same architecture as `framerateId`)
- Same Zod validation as `framerateId`: 1–200 chars, must not start with `http`
- Field must be optional — projects without a secondary video must validate and build without errors

**Never:**
- Do not change the existing `mediaItems`, `framerateId`, or any other existing field
- Do not add any rendering components or pages — CMS schema only

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| HAPPY_PATH | Valid framerate.tv video ID entered | Field stores the ID, Zod validation passes | N/A |
| EMPTY | Field left blank (optional) | Field absent from data, no validation error | N/A |
| INVALID_URL | Full URL pasted instead of ID | Zod validation rejects at build time | Build error with message "Must be a framerate.tv video ID, not a full URL." |

</frozen-after-approval>

## Code Map

- `keystatic.config.ts` — Projects collection: add `secondaryFramerateId` field after `framerateId`
- `src/content.config.ts` — Projects Zod schema: add `secondaryFramerateId: framerateId.optional()`

## Tasks & Acceptance

**Execution:**
- [x] `keystatic.config.ts` — Add `secondaryFramerateId` text field after `framerateId` block (optional, 1-200 chars, same label pattern)
- [x] `src/content.config.ts` — Add `secondaryFramerateId: framerateId.optional()` after `framerateId` line

**Acceptance Criteria:**
- Given a project JSON with a valid `secondaryFramerateId`, when Astro builds, then validation passes without errors
- Given a project JSON without `secondaryFramerateId`, when Astro builds, then no validation error occurs (field is optional)
- Given a project JSON where `secondaryFramerateId` contains a full URL, when Astro builds, then Zod validation rejects with "Must be a framerate.tv video ID, not a full URL."

## Verification

**Commands:**
- `pnpm astro check` — expected: no type errors
- `pnpm build` — expected: builds without Zod validation errors for valid data

## Suggested Review Order

**Schema definition**

- New optional `secondaryFramerateId` field follows same ID-only architecture as `framerateId`
  [`keystatic.config.ts:108`](../../keystatic.config.ts#L108)

**Validation consistency**

- Reuses existing `framerateId` validator for matching constraints and error messages
  [`src/content.config.ts:90`](../../src/content.config.ts#L90)
