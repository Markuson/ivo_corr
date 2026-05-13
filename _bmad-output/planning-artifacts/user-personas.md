# User Persona Focus Group: Motion Animator Portfolio

This document captures the output of the "User Persona Focus Group" advanced elicitation method, exploring how the Motion Animator (Editor) and the Recruiter (Visitor) react to our current plans.

## 1. Persona Reactions & Concerns

### Persona A: The Motion Animator (Client / Editor)
*   **Reaction to the Plan:** "I love that I don't have to pay a monthly fee for Webflow or WordPress hosting. Integrating with framerate.tv is great because that's where I keep my high-res masters anyway. But I am not technical."
*   **Frustrations/Fears:** "I'm terrified of breaking the site. If it's this 'Git' thing, what if I delete the repository? I just want to upload my 3 looping GIFs for the thumbnail previews and paste a link. I don't want to see code. I don't want to write markdown tags."
*   **Top Priority:** A completely fool-proof, distraction-free interface where they just fill out a form (Title, Link, Upload GIFs) and hit a big green "Publish" button. 

### Persona B: The Senior Recruiter (Visitor)
*   **Reaction to the Plan:** "A fast-loading masonry grid sounds perfect. I review 50 portfolios a day. If a site takes 4 seconds to load its massive videos, I close the tab."
*   **Frustrations/Fears:** "My biggest pet peeve is when I can't figure out what the person actually did on the project. Did they just light it? Did they animate the whole thing? If I don't see their specific role and the software they used immediately, I move on. The videos are great, but context is mandatory."
*   **Top Priority:** Snappy performance, hovering over a grid item to instantly see a looping GIF preview, and clicking through to see their *exact role* (e.g., "Lead Animator") and *software used* (e.g., "Cinema4D, After Effects").

## 2. Empathy Map Synthesis & 3. Actionable Priorities

Based on these reactions, our PRD needs specific functional requirements to address these emotional and practical needs.

### Mandatory additions for the PRD:
1.  **"Role" and "Software" Schema Fields:** The Recruiter desperately needs context. We must add "My Role" (e.g., Lead Animator, Lighting Match) and "Software Used" (e.g., C4D, Redshift, AE) as mandatory short-text fields in the CMS Keystatic schema. It cannot just be buried in a generic description.
2.  **Hover-to-Play Grid UX:** The Recruiter's top priority is speed and scanning. The frontend grid *must* implement a system where static WebP thumbnails load instantly, and the 15MB GIFs only begin playing/loading when the user hovers over the specific grid card.
3.  **CMS UI Lockdown:** The Animator is afraid of breaking things. We must configure Keystatic to hide the raw Markdown view entirely. They should only see the visual form editor.

### Discarded idea:
*   *We originally thought about just having a big generic "Description" rich text field.* The Recruiter persona proved this was bad UX. We need structured data (Role, Software) so we can display it consistently across all projects.
