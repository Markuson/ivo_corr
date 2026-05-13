# Risk Analysis and Mitigation Plan

This document captures the output of the "Identify Potential Risks" advanced elicitation method regarding the portfolio and CMS project architecture.

## Category A: Media & Storage
*   **Risk:** The client uploads too many 15MB GIFs, exceeding GitHub's 1GB repository limit or LFS bandwidth limits, causing deployments to fail or costing unexpected money.
    *   **Mitigation:** We will implement strict file size validation in the CMS (Keystatic) to block uploads >15MB. We will also configure Keystatic to push media to an external provider like Cloudinary instead of Git LFS, eliminating the Git storage risk entirely.
*   **Risk:** The site becomes very slow to load because multiple 15MB GIFs try to play at once on the portfolio grid.
    *   **Mitigation:** We will ensure the frontend uses `loading="lazy"` for off-screen GIFs, and we will explore auto-converting GIFs to highly optimized `<video>` tags (mp4/webm) during the build process or via the external media provider to save bandwidth.

## Category B: Client Experience (CMS Usability)
*   **Risk:** The client finds the CMS confusing and accidentally deletes a project or breaks the Markdown formatting.
    *   **Mitigation:** We will configure the CMS with a strict, restricted schema. No raw Markdown editing if possible—only specific fields (Title, Video URL, Description, Gallery). We will ensure the UI is "distraction-free" so they cannot break the layout.
*   **Risk:** The client forgets how to log in or deploy changes because it is a Git-based CMS rather than a traditional WordPress login.
    *   **Mitigation:** We will create a simple, 1-page "Client Handover Document" explaining the `/keystatic` login route and how "saving" automatically triggers a deployment on the hosting provider (e.g., Vercel/Netlify) that takes 1-2 minutes.

## Category C: Technical Architecture
*   **Risk:** The framerate.tv embeds don't play well with Astro's View Transitions or responsive layouts on mobile.
    *   **Mitigation:** We will build a dedicated, responsive wrapper component specifically for framerate.tv iframes to ensure they maintain the correct aspect ratio (e.g., 16:9) and perform consistently across all devices.
