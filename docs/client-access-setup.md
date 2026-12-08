# Client Access Setup

How to give the client access to the Keystatic admin and route contact-form
submissions to their inbox. The repository stays under the personal
`Markuson` GitHub account.

## Keystatic (GitHub storage)

Keystatic's GitHub storage has no user allowlist. The `storage` config in
`keystatic.config.ts` only accepts `kind`, `repo`, `pathPrefix` and
`branchPrefix`. Anyone who has **write access** to the repository and signs in
to `/keystatic` can edit content. Because the repository is public, other
GitHub users can sign in and browse content, but GitHub rejects their saves.

To grant the client access:

1. In GitHub, open the repo → **Settings → Collaborators** → **Add people**
   and invite the client's GitHub account. Collaborators on a personal
   repository always get push access; there is no role picker.
2. The client accepts the invitation (email or github.com/notifications).
3. The client opens `https://<production-domain>/keystatic`, signs in with
   GitHub and **authorizes the Keystatic GitHub App** when prompted.
4. The client edits a field, saves, and checks the commit appears on GitHub.

Things to know:

- Collaborator access is repository-wide: the client could also push code,
  not only content. Protect `main` if that is a concern.
- Every save is a commit to the default branch and triggers a Vercel
  production deploy.
- The Keystatic dashboard shows a **Current branch** section with a
  **Create branch** option. Keystatic always renders it in GitHub mode and has
  no setting to hide it. The client should ignore it and always edit on the
  default branch: content saved on another branch is not published.
- The GitHub App is owned by `Markuson` and must stay installed on this
  repository. If the client sees a "no access" screen, check
  **Account Settings → Applications → Installed GitHub Apps** and confirm the
  app includes this repo.

To revoke access, remove the client as a collaborator. The client can also
revoke the app under **Account Settings → Applications → Authorized GitHub
Apps**.

## Web3Forms (contact form)

The contact form posts to Web3Forms using `PUBLIC_WEB3FORMS_KEY`. Web3Forms
sends every submission to the email address the key was created with, so the
key must belong to the client's inbox.

1. Go to https://web3forms.com and create an access key **using the client's
   email address**. Confirm it from the client's inbox.
2. In Vercel → project → **Settings → Environment Variables**, set
   `PUBLIC_WEB3FORMS_KEY` to that key for both **Production** and **Preview**.
   Test messages sent from preview deployments will also reach the client.
3. Redeploy. The key is inlined into the static HTML at build time, so a new
   value only takes effect after a new build.
4. Send a test message from the live site and check it arrives in the
   client's inbox.

A placeholder or missing key makes the form render but every submission fails.
