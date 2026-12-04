---
title: 'Client access setup for Keystatic and Web3Forms'
type: 'chore'
created: '2026-12-04'
status: 'done'
route: 'one-shot'
---

# Client access setup for Keystatic and Web3Forms

## Intent

**Problem:** `keystatic.config.ts` used `allowedUsers` to gate editors, but Keystatic 0.5.50's GitHub storage has no such option (only `kind`, `repo`, `pathPrefix`, `branchPrefix`), so adding the client there would do nothing. The Web3Forms key setup for the client's inbox was also undocumented.

**Approach:** Remove the inert `allowedUsers` key and document that access comes from repo write access plus GitHub App authorization (repo stays under `Markuson`). Document that `PUBLIC_WEB3FORMS_KEY` must be a real key tied to the client's inbox, set in Vercel for Production and Preview, and that a redeploy is needed.

## Suggested Review Order

**Keystatic access**

- Inert allowlist removed; comment points to the access doc.
  [`keystatic.config.ts:9`](../../keystatic.config.ts#L9)

- Collaborator + GitHub App flow, caveats and revocation.
  [`client-access-setup.md:7`](../../docs/client-access-setup.md#L7)

**Web3Forms**

- Client-inbox key, Vercel Production + Preview, redeploy and test.
  [`client-access-setup.md:40`](../../docs/client-access-setup.md#L40)

- Env example comments now state the same requirements.
  [`.env.example:22`](../../.env.example#L22)
