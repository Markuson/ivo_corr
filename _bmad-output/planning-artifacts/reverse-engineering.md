# Reverse Engineering Analysis: Motion Animator Portfolio

This document captures the output of the "Reverse Engineering" advanced elicitation method, working backwards from the ideal launched portfolio.

## 1. End State: The Launched Portfolio
*   **The Go-Live Moment:** The site is live at `clientname.com`. A recruiter lands on the page and immediately sees a stunning, fast-loading 16:9 masonry grid of their best motion work (framerate.tv embeds + 15MB optimized GIFs). On hover, the videos play seamlessly. The site feels instantaneous (because it's statically generated).
*   **The CMS Workflow:** The client wants to add a new project. They go to `clientname.com/keystatic`. They log in with their GitHub account (or a simple email/password if using an identity provider). They click "New Project", type a title, paste a framerate.tv URL, drag & drop 3 GIFs, write 2 sentences of context, and click "Save". 2 minutes later, the new project is live on the site.

## 2. Steps Backward: The Implementation Path

### Phase 3: The Deployment & Hosting Layer
*   To enable the 2-minute auto-updates, we need continuous deployment connected to the Git repository.
*   **Actionable Items:**
    *   Set up a free Vercel or Netlify account.
    *   Connect the account to the GitHub repository holding the Astro code.
    *   Configure the build command (`pnpm run build`) and output directory (`dist`).
    *   Set up custom domain DNS records.

### Phase 2: The CMS & Media Layer (The Hard Part)
*   To enable the simple "New Project" workflow without hosting a traditional backend, we need Keystatic integrated into the frontend code.
*   To handle the 15MB GIFs without blowing up the Git repository, we need an external media pipeline.
*   **Actionable Items:**
    *   Install `@keystatic/astro` and configure the `keystatic.config.ts`.
    *   Define the `Project` schema: Title (string), Description (rich text), Main Video (URL), Gallery (Array of Images).
    *   *Crucial Decision point resolved:* Integrate Cloudinary API. Configure Keystatic to upload images directly to Cloudinary instead of saving them in the `src/assets` folder. This keeps the Git repo tiny and fast.
    *   Set up GitHub OAuth app for Keystatic authentication so the client can log in securely.

### Phase 1: The Frontend Foundation (Astro)
*   To achieve the instantaneous load times and masonry grid, we need a flexible, static-first framework.
*   **Actionable Items:**
    *   `pnpm create astro@latest ./` (empty template).
    *   Set up TailwindCSS for rapid styling (if you prefer, or vanilla CSS).
    *   Create the `src/content/projects` collection configuration in Astro to match the Keystatic schema.
    *   Build the `ProjectCard` component (handling the framerate.tv iframe aspect ratio and lazy-loading Cloudinary GIFs).
    *   Build the `Index` page masonry layout.
    *   Build the `[project].astro` dynamic route for individual project pages.

## 3. Path Forward: Immediate Next Actions for the PRD

Based on this reverse engineering, the PRD *must* explicitly define:
1.  **The Media Strategy:** We cannot just say "CMS". The PRD must specify *Keystatic + Cloudinary*. This is the only way to support 15MB GIFs cost-effectively without a traditional server.
2.  **The Authentication Flow:** The PRD must specify how the client logs in (GitHub OAuth via Keystatic) since there is no standard database.
3.  **The Content Schema:** We need the exact data model for a "Project" documented so the CMS build goes smoothly.
