---
stepsCompleted: ["step-01-init", "step-02-discovery", "step-02b-vision", "step-02c-executive-summary", "step-03-success", "step-04-journeys", "step-05-domain", "step-06-innovation", "step-07-project-type", "step-08-scoping", "step-09-functional", "step-10-nonfunctional", "step-11-polish", "step-12-complete"]
inputDocuments: ["_bmad-output/brainstorming/brainstorming-session-2026-02-20.md"]
workflowType: 'prd'
classification:
  projectType: web_app
  domain: general
  complexity: low
  projectContext: greenfield
---

# Product Requirements Document - ivocorr

**Author:** Marc
**Date:** 2026-02-23T21:54:46+01:00

## Executive Summary

ivocorr is a bespoke, zero-cost portfolio platform designed specifically for high-caliber freelance motion animators. It solves the tension between needing a fast, agency-quality visual presentation and the ongoing financial burden of subscription website builders. By decoupling the content management from traditional database hosting, it provides a distraction-free, visually tailored environment for artists to display their work, while optimizing the viewing experience for potential clients looking to evaluate their creative capabilities and hire their services.

### What Makes This Special

The platform delivers complete ownership and personalized aesthetic control without the recurring costs of platforms like Webflow or Adobe Portfolio.

The core architectural insight is that high-performance motion portfolios do not require expensive server infrastructure. By combining static site generation (Astro) with external video encoding (framerate.tv) and a Git-backed headless CMS (Keystatic), the platform achieves instantaneous load times and secure content persistence at zero monthly cost. Furthermore, the UI is hyper-optimized for the Potential Client persona: static thumbnails load instantly, and heavy GIFs (via Cloudinary) only load on hover, presenting a seamless and immersive showcase of the animator's creativity without distraction.

## Project Classification

- **Project Type:** Web Application (Static Portfolio + Headless CMS)
- **Domain:** General (Creative Portfolio)
- **Complexity:** Low (Standard requirements, high media performance constraints)
- **Project Context:** Greenfield

## Success Criteria

### User Success (The Potential Client / Visitor)
- **Zero-Latency Playback:** The visitor experiences immediate, frictionless playback of motion work.
- **Creative Immersion:** The visitor is immediately immersed in the artist's creative capabilities and visual style without distraction, encouraging them to reach out for freelance assignments.

### Business Success (The Motion Animator / Client)
- **Cost Elimination:** The client achieves a $0 monthly hosting run-rate by eliminating subscription website builders.
- **Bespoke Differentiation:** The client possesses a completely personalized portfolio design that stands out from template-driven platforms, elevating their professional brand.
- **Frictionless Management:** The client can update their portfolio quickly and safely, without dealing with code or complex Markdown formatting.

### Technical Success
- **High-Performance Delivery:** The website is statically generated, ensuring near-instantaneous load times and maximum scalability.
- **Figma-Perfect Implementation:** The frontend code perfectly reflects the personalized Figma designs provided by the UX/UI phase.

### Measurable Outcomes
- Page load speed consistently scores 90+ on Google Lighthouse.
- The client successfully publishes their first piece of content independently via the Keystatic admin panel without requiring technical support from the developer.

## Project Scoping & Phased Development

### MVP Strategy & Philosophy
**MVP Approach:** An "Experience MVP." The priority is delivering a flawless, premium visual experience for the Potential Client visitor and a frictionless, zero-code editing experience for the Animator, rather than building complex backend features.
**Resource Requirements:** 1 Frontend/CMS Developer (Marc) and 1 UX/UI Designer (providing Figma files).

### Phase 1: MVP Feature Set
**Core User Journeys Supported:**
- Journey 1: The Freelance Motion Animator (Adding a project via Keystatic)
- Journey 2: The Potential Client (Viewing the portfolio and hovering for motion previews)
- Journey 3: The Animator Edge Case (Being blocked from uploading files >15MB)

**Must-Have Capabilities:**
- Statically generated Astro frontend matching Figma designs.
- Keystatic headless CMS integration with GitHub OAuth.
- "Project" data schema with mandatory title/description fields.
- Native framerate.tv iframe embedding.
- Git-based storage for optimized thumbnail GIFs.

### Phase 2: Growth Features
- **External Media Pipeline (Cloudinary):** Migration of heavy GIF/image assets from the Git repository to Cloudinary to solve Git storage limits if the media library grows too large.

### Phase 3: Vision / Expansion
- **Content Expansion (Blog):** Adding a Blog or Long-form Case Study format utilizing Keystatic's rich text document fields without requiring a massive rebuild.

### Risk Mitigation Strategy
**Technical Risks:** Git repository bloat from heavy GIFs. *Mitigation:* Enforce strict file size limits (e.g., 15MB) in the CMS for Phase 1, and plan a Cloudinary migration for Phase 2.
**Market Risks:** Site fails to impress design-conscious agency clients. *Mitigation:* Frontend will be a pixel-perfect implementation of the provided Figma designs, prioritizing instant load times and smooth hover-play interactions over complex JS frameworks.
**Resource Risks:** Developer operates as a solo team. *Mitigation:* Utilize Astro and Keystatic to eliminate backend infrastructure maintenance, ensuring developer focuses solely on frontend UI rather than database management.

## User Journeys

### Journey 1: The Freelance Motion Animator (The Client / Editor) - The Happy Path
**Situation:** The Animator just finished a highly creative C4D render for a major brand. They want it on their portfolio *now* to showcase their artistic capability before pitching a new client tomorrow.
**Action:** They go to the CMS admin panel (`/keystatic`) and log in via GitHub OAuth. They click "New Project". 
**Climax:** The CMS interface is perfectly tailored to them. They paste their framerate.tv main video link, drag and drop 3 looping GIFs for the gallery, write a short, punchy description about the creative concept, and click "Save".
**Resolution:** Within 2 minutes, the static site generator rebuilds the site. They refresh their live portfolio and the new project is beautifully integrated into their custom layout defined by the Figma designs. They feel empowered and fully in control of their brand without touching any code.

### Journey 2: The Potential Client (The Priority Visitor)
**Situation:** A creative director at an agency needs a freelance motion designer with a specific, high-end aesthetic for an upcoming campaign. They receive a link to the Animator's portfolio.
**Action:** They open the site on their laptop. 
**Climax:** The page loads instantaneously. They see a stunning, bespoke visual layout that perfectly matches the provided Figma designs. As they interact with the project layout, the high-quality GIFs or videos play seamlessly, showcasing the motion dynamics.
**Resolution:** Completely immersed in the creativity and quality of the work, and impressed by the premium feel of the site, they easily locate the contact information and send an email inquiring about availability for their new assignment.

### Journey 3: The Animator (Editor) - The Edge Case (File Size Error)
**Situation:** The Animator is rushing to update their portfolio and accidentally tries to upload a massive 150MB `.mp4` file directly into the GIF gallery field via Keystatic.
**Action:** They drag the massive file into the image uploading field.
**Climax:** Before they can even hit "Save", the Keystatic UI immediately rejects the file with a clear, friendly error message: *"File too large. Please upload optimized GIFs under 15MB. For large videos, use framerate.tv."*
**Resolution:** The Animator is prevented from breaking their Git repository or blowing up their LFS quota. They convert the file, upload the correct format, and proceed successfully.

### Journey 4: The Developer / Admin
**Situation:** The client’s portfolio has been running smoothly for a year, but a major security patch is released for Astro.
**Action:** The developer pulls the latest repository directly from GitHub.
**Climax:** Because the content (Markdown/Markdoc files) is completely decoupled from the Astro framework logic, the developer can update NPM packages and test the core architecture locally without disrupting the client's content or needing to download a messy database dump.
**Resolution:** The developer pushes the framework update. The site rebuilds, staying secure and fast, all without the client ever knowing maintenance occurred.

## Web Application Specific Requirements

### Technical Architecture Considerations
- **Architecture Type:** Multi-Page Application (MPA) utilizing Astro's native routing and View Transitions for smooth, SPA-like page navigations.
- **Browser Matrix:** Target modern browsers only (last 2 versions of Chrome, Safari, Firefox, Edge) to fully leverage modern CSS, WebP images, and efficient HTML5 video playback without heavy polyfills.
- **Performance Targets:** 100% static delivery. No server-side rendering (SSR) required. Deliver via edge CDN for rapid Time to First Byte (TTFB).

### Implementation Considerations
- **SEO Strategy:** Strong baseline SEO implementation. Focus on semantic HTML, standard meta tags (Open Graph for sharing links), and automatic XML sitemap generation.
- **Accessibility (a11y):** Standard semantic web practices are sufficient (proper heading hierarchy, mandatory `alt` tags for all images in the CMS). Strict WCAG AAA compliance is not required, keeping the focus on pure visual delivery.
- **Responsive Design:** The bespoke layout must smoothly adapt from mobile to extra-large desktop displays, ensuring media aspect ratios (especially 16:9 videos) are preserved perfectly across all breakpoints, matching the Figma designs.

## Functional Requirements

### 1. Content Management (The Editor)
- **FR1.1:** The Editor can log into the CMS via a third-party Identity Provider (GitHub OAuth).
- **FR1.2:** The Editor can edit their global contact details and the "About Me" section text via the CMS.
- **FR1.3:** The Editor can create, edit, and delete standard "Project" entries.
- **FR1.4:** The Editor can input text content for a Project (Title, Description).
- **FR1.5:** The Editor can upload static image files (WebP/JPG/PNG) to serve as project thumbnails.
- **FR1.6:** The Editor can input a third-party video URL (framerate.tv) to act as the primary project media.
- **FR1.7:** The Editor can upload animated GIF files to serve as hover-preview or gallery media.
- **FR1.8:** The CMS must reject uploaded files that exceed a predefined file size limit (e.g., 15MB) with a clear error message.

### 2. Portfolio Presentation (The Visitor)
- **FR2.1:** The Visitor can view a gallery/layout of available Projects on the homepage.
- **FR2.2:** The Visitor can view the title, description, and the visual result of the work for each Project.
- **FR2.3:** The Visitor can trigger motion playback (GIF or Video) by interacting with (e.g., hovering over) a project's static thumbnail.
- **FR2.4:** The Visitor can click into a Project to view its dedicated detail page.
- **FR2.5:** The Visitor can view the primary third-party video (framerate.tv) embedded on the Project detail page.
- **FR2.6:** The Visitor can read the Editor's "About Me" bio and access contact information to initiate a hiring conversation.

### 3. System Operations (The Admin)
- **FR3.1:** The Admin can trigger a static site rebuild when content is published or updated in the CMS.
- **FR3.2:** The Admin can update framework dependencies locally without altering production user-generated content.

## Non-Functional Requirements

### Performance
- **Visual Load Speed:** The First Contentful Paint (FCP) of the homepage grid must occur within 1.5 seconds on a standard 4G mobile connection.
- **Media Delivery:** All static thumbnail images must be delivered in next-gen formats (WebP/AVIF) via an edge CDN.
- **Motion Interaction:** Hover-triggered animations (GIF or MP4) must begin playback within 300ms of the user hover event to ensure a premium, tactile feel.
- **Lighthouse Score:** The site must achieve a Google Lighthouse Performance score of 90+ out of the box.

### Reliability
- **Uptime:** The statically compiled frontend hosted on Vercel/Netlify must maintain 99.9% uptime.
- **Graceful Failure:** If a third-party resource (e.g., framerate.tv embed) fails to load, the UI must degrade gracefully without breaking the rest of the page layout.

### Maintainability
- **Decoupled Content:** 100% of user data and content structure must be cleanly separated from the UI component logic, allowing the Astro frontend to be entirely rewritten in the future without data migration.
