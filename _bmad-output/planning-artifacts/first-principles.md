# First Principles Analysis: Motion Animator Portfolio

This document captures the output of the "First Principles Analysis" advanced elicitation method, breaking down the project into its fundamental truths to ensure our solution is built on reality, not assumptions.

## 1. Stripping Away Assumptions

*   **Assumption:** A portfolio needs a database (like MySQL) to store projects.
    *   **Truth:** A portfolio only needs data *persistence*. The site is static. Data can persist just as easily in structured plain-text files (Markdown) as it can in a database.
*   **Assumption:** CMS platforms (like WordPress or Webflow) are required for non-technical users to edit websites.
    *   **Truth:** Non-technical users just need a graphical interface (GUI) with forms. The backend technology powering that GUI is irrelevant to them as long as the "Save" button works.
*   **Assumption:** High-quality motion design requires hosting large video files directly on your website server.
    *   **Truth:** Video delivery is a specialized infrastructure problem. Standard web hosts are terrible at it. Dedicated platforms (Vimeo, framerate.tv) have solved this. The website only needs to *display* the video, not host it.
*   **Assumption:** Recruiters want to read about the artist's creative process on the homepage.
    *   **Truth:** Recruiters have 10 seconds to evaluate a candidate. They want to see the final visual output instantly, followed immediately by what software was used and the specific role the artist played.

## 2. Rebuilding from Fundamental Truths (The Core Approach)

Based on these fundamental truths, we can define the absolute core requirements for our architecture and PRD:

### Truth 1: Content is Static Data
*   **Approach:** We must separate the *content* from the *display*. The content will live as Markdown files in the Git repository. We will use Keystatic purely as a GUI over these Markdown files so the client doesn't have to touch code.

### Truth 2: Video is External
*   **Approach:** Our frontend (Astro) will act purely as a presentation layer. It will embed framerate.tv iframes for the hero videos. For the grid thumbnails (the 15MB GIFs), we will rely on an external media pipeline (Cloudinary) to serve optimized webp/mp4 files, never hosting them in our Git repository.

### Truth 3: The Recruiter's Time is the Metric
*   **Approach:** The UI/UX must be optimized for speed and scanning. The most prominent elements must be the visual thumbnails, the artist's role, and the software used. Everything else (long descriptions, process) is secondary or belongs entirely on an "About" page.

### The First Principles Conclusion
The project is not a "website." It is a highly optimized, statically generated presentation layer for external media, managed via a Git-backed GUI. The PRD must focus heavily on the constraints of this specific architecture (e.g., build times, external media reliance, static forms).
