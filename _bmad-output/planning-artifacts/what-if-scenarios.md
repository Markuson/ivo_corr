# What If Scenarios: Motion Animator Portfolio

This document captures the output of the "What If Scenarios" advanced elicitation method, exploring alternative realities to stress-test our current product plan.

## Scenario 1: What if the client wants to switch from framerate.tv to self-hosting all videos?
*   **Implication:** Currently, our plan relies on framerate.tv to handle the heavy lifting of video encoding and streaming. If we self-host, we lose that. A standard web server (or Vercel) is not designed to stream large video files efficiently to hundreds of users.
*   **Impact on PRD:** We need a contingency. If they self-host, the architecture must change to include a dedicated video CDN (like Mux or Cloudflare Stream). 
*   **Insight:** We must mandate in the PRD that *primary videos must be hosted on a dedicated video platform (framerate.tv, Vimeo, YouTube)*. Self-hosting primary videos is out of scope for the Vercel/Astro/Keystatic setup without incurring massive bandwidth costs.

## Scenario 2: What if the client wants to start writing long-form blog posts or case studies?
*   **Implication:** Keystatic handles Markdown wonderfully. Astro handles Markdown wonderfully. Our current data model (Project: Title, Video, Description, GIFs) is too rigid for a blog.
*   **Impact on PRD:** We should design the "Project" schema in Keystatic to use their `document` field (a rich text editor that outputs structured Markdown) instead of just a simple text `string` for the description. This allows the client to write 3 paragraphs, insert an image, write another paragraph, etc., giving them layout flexibility without needing a new "Blog" collection immediately.
*   **Insight:** The "Description" field in the CMS must be a Rich Text / Document field, not a plain text area, to future-proof the content structure.

## Scenario 3: What if the client gets 20,000 visitors in one day because a project goes viral?
*   **Implication:** If we were using a traditional WordPress/MySQL setup, this might crash a cheap shared server. 
*   **Impact on PRD:** Because we chose Astro (Static Site Generation/SSG), the HTML is already built. Vercel/Netlify's edge network will serve the static files seamlessly. The only bottleneck is the external media (framerate.tv and Cloudinary).
*   **Insight:** Our chosen architecture (SSG + Edge Network) perfectly mitigates this risk. We should explicitly state in the PRD that the site must be statically generated (SSG) and NOT server-side rendered (SSR) to ensure maximum scalability at zero cost.

## Scenario 4: What if Keystatic shuts down or the client hates it?
*   **Implication:** Vendor lock-in.
*   **Impact on PRD:** Keystatic saves data as standard Markdown (`.md` or `.mdx`) files directly in the Git repository. If Keystatic dies, the data is entirely safe and readable. We could easily swap to Decap CMS or even have the client edit Markdown files directly in VS Code.
*   **Insight:** The PRD should emphasize the "Content as Data" principle. The site's content must live as Markdown in the repository, making the CMS completely interchangeable.
