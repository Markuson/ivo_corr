# Deferred Work

Items surfaced during review that are pre-existing issues not caused by the current change.

- `framerateId` required in Keystatic (`min: 1`) but optional in Zod (`.optional()`) — inconsistency means hand-edited JSON can lack framerateId without Zod catching it
- Zod `http-check` is narrow — the `framerateId` validator's `.refine` only catches strings starting with `http`; doesn't catch protocol-relative URLs or other malformed inputs
