# Story 2.6: Animations and Transitions Refinement

## Story Details
- **Epic:** Epic 2: Inicio e Inmersión Dinámica (Visitor Experience - Homepage)
- **Story ID:** 2.6
- **Status:** ready-for-dev

## Story Requirements

**User Story:**
As a Visitor,
I want transitions and animations to be completely fluid when interacting with the page,
So that the experience feels highly professional and polished.

**Acceptance Criteria:**
- **GIVEN** the main Hero scroll-morph on the homepage
  **WHEN** the visitor scrolls down and the Hero container scrolls completely out of view (scrolling down past `200dvh`)
  **THEN** the video automatically resets to its initial small size (starting scale e.g., 40% on desktop, 80% on mobile, and starting translateY position).
  **AND WHEN** the visitor scrolls back up, the video appears coming back into view already in its initial small format, so that scrolling down again triggers the scroll-morph animation from the beginning.
- **GIVEN** the Info and Contact modals
  **WHEN** they open or close
  **THEN** the transition must include fluid CSS animations (using classes instead of immediate, blocking JS inline styles) that eliminate abrupt visual jumps and allow the exit animations to fully complete.
- **GIVEN** the homepage grid and a project detail page
  **WHEN** the user clicks on a thumbnail
  **THEN** the View Transition between the thumbnail and the video player on the detail page (`ProjectVideoPlayer`) executes flawlessly, smoothly morphing its size and position without blinking or layout shifting.
  **AND** returning to the homepage (via back navigation) maintains the scroll position and re-initializes all client-side scroll listeners and hover scripts perfectly.

## Developer Context

### Architecture Compliance
- **CRITICAL RULE: Zero React in the client.** Use Vanilla TypeScript/JavaScript inside `.astro` `<script>` tags only.
- **CRITICAL RULE: Performance first.** Ensure all animations animate only compositor-thread properties (`transform`, `opacity`) to guarantee 60fps without layout thrashing. Avoid animating properties that cause page reflow (`height`, `width`, `top`, `left`, etc.).
- **CRITICAL RULE: View Transitions Integration.** All scripts must properly bind using both direct execution AND the `astro:page-load` event listener. Neglecting this breaks client-side interactivity completely when the user navigates between pages and back.

---

### Technical Breakdown & Required Refinements

#### 1. HeroScrollMorph & Thumbnail Hover Script Re-binding (View Transitions Bug)
Currently, `HeroScrollMorph.astro` and `ProjectThumbnail.astro` client scripts are written inside basic `<script>` tags that run only on initial page load. When navigating to the project detail page and returning via back navigation, **these scripts do not re-run**, leaving the scroll-morph dead/static and thumbnail hover GIFs broken.
* **Task:** Refactor the scripts in `HeroScrollMorph.astro` and `ProjectThumbnail.astro` to:
  1. Wrap the initialization logic in an `init()` function.
  2. Call `init()` on direct load.
  3. Register `init()` with `document.addEventListener('astro:page-load', init)`.
  4. Ensure any existing event listeners are cleaned up properly before re-binding to prevent memory leaks.

#### 2. HeroScrollMorph Reset and Recovery Logic
The scroll calculations in `HeroScrollMorph.astro` must be refined to support an automatic format reset when the Hero container exits the viewport:
* **Task:** Refactor the scroll calculations in `HeroScrollMorph.astro` to implement this automatic reset:
  * When `scrollY` exceeds the Hero container height (scrolling down past `200dvh`), automatically reset the video's transform styles back to the initial starting scale (e.g., `0.4` on desktop, `0.8` on mobile) and starting translateY position.
  * This guarantees that when the user scrolls back up, the video container is already in its initial small format.
  * As the scroll returns within the scroll morph boundary (`scrollY < viewportH * 0.55`), the morph progress should animate again seamlessly when going back down.

#### 3. Info and Contact Modals CSS Transitions
In `InfoModal.astro` and `ContactModal.astro`, JavaScript is modifying inline styles directly (e.g. `overlay.style.opacity = '0';` or `panel.classList.add('translate-x-full');`) and immediately toggling `pointer-events-none` on close. This immediately hides the modal or cuts off the slide-out animation, leading to abrupt visual jumps.
* **Task:** 
  * Refactor transitions to be controlled entirely by a single CSS class (e.g., `.is-open` or `.active`) applied to the modal container.
  * Define state transitions in CSS (using HSL colors and hardware-accelerated transition properties).
  * Use a short timeout (`setTimeout` matching the CSS transition duration) or a `transitionend` event listener in JavaScript before toggling visibility class or `pointer-events-none` to allow the slide-out/fade-out animations to complete in full.
  * Modal drawer sliding must be smooth: ease-out cubic or bezier curve transitions for premium feel.

#### 4. View Transition Morph Alignment
Astro View Transitions morphs matching `transition:name` elements between pages. Currently:
* In `ProjectThumbnail.astro`, the `transition:name` is on the `<img>` element.
* In `ProjectVideoPlayer.astro`, the `transition:name` is on the wrapping `<div>` element.
This mismatched element type (image vs div wrapper) can cause browser resizing glitches or flicker during morphing.
* **Task:** Align the transition tags or adjust the morph transitions. Ensure both elements have perfect matching dimensions (such as standard 16:9 aspect-video) and smooth layout scaling so the browser performs a clean, hardware-accelerated morph during transition.

---

## Tasks/Subtasks

- [ ] **1. Refactor HeroScrollMorph script for View Transitions and automatic size reset**
  - [ ] Wrap logic inside `initHeroScrollMorph` function.
  - [ ] Add listener for `astro:page-load` to re-bind on navigation.
  - [ ] Clean up scroll and resize listeners on `astro:before-swap` to prevent memory leaks.
  - [ ] Implement size reset logic: if scroll exceeds the Hero height (past `200dvh`), reset the video to its initial starting scale (e.g., `0.4` or `0.8`) and starting translateY position.
  - [ ] Verify that scrolling back up displays the video in its initial format, and scrolling down triggers the morph again.

- [ ] **2. Refactor ProjectThumbnail script for View Transitions compatibility**
  - [ ] Wrap hover-GIF loading logic inside `initThumbnails` function.
  - [ ] Bind `initThumbnails` on `astro:page-load` to ensure thumbnail hover GIFs work when returning to the homepage.
  - [ ] Respect `@media (prefers-reduced-motion: reduce)` by disabling hovers cleanly.

- [ ] **3. Refine Info and Contact Modal Exit Transitions**
  - [ ] Convert inline style mutations to class-driven CSS transitions (e.g., adding `.is-open` to the modal container).
  - [ ] Implement deferred toggling of `pointer-events-none` using `transitionend` or `setTimeout` (e.g., 300ms) to allow the exit animation (fade-out for Info, slide-out for Contact) to complete.
  - [ ] Calibrate easing functions (e.g., `cubic-bezier(0.16, 1, 0.3, 1)`) for premium, high-end feel.

- [ ] **4. Polish View Transition Morph between Grid and Detail**
  - [ ] Ensure `transition:name` elements scale and morph smoothly without shifting or blinking.
  - [ ] Verify that back navigation from `[slug].astro` to `/` retains the precise scroll position and doesn't flicker.
  - [ ] Test the full loop (Home -> Click Project -> Morph to Detail -> Scroll down -> Back to Home -> Morph back to Grid -> Hover thumbnails -> Click Info).

- [ ] **5. Validate & Verify**
  - [ ] Run `pnpm build` to guarantee zero static build compilation issues.
  - [ ] Double-check mobile responsively and reduced-motion fallbacks.

## Completion Status
- **Review Notes:** Enriched story context added with specific automatic scroll reset. Fully aligned with dual-theme, zero-React requirements, and corrected major View Transition event binding issues. Ready for developer execution!
