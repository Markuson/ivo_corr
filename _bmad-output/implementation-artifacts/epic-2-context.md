# Epic 2 Context: Inicio e Inmersión Dinámica (Visitor Experience - Homepage)

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Deliver a fast, immersive homepage experience where visitors are captivated by a cinematic scroll-driven hero animation, then explore a masonry grid of projects with hover-triggered motion previews. This epic establishes ivocorr's visual identity — the dual theme, typography, and core interaction patterns — and provides access to Ivan's "About Me" and contact information.

## Stories

- Story 2.1: Base Design System and Theme Switcher
- Story 2.2: HeroScrollMorph Component and Lottie Loader
- Story 2.3: Project Grid (Masonry Grid)
- Story 2.4: Thumbnail Interactivity and Global Accessibility

## Requirements & Constraints

**Performance:**
- First Contentful Paint (FCP) of the home grid under 1.5 seconds on 4G mobile.
- Hover-triggered motion (GIF/MP4) must begin playback within 300ms of the hover event.
- Lighthouse performance score of 90+.

**Media Delivery:**
- All static thumbnail images delivered in WebP/AVIF via Edge CDN.
- Cascading media fallback: framerate.tv iframe → Cloudinary GIF → inline SVG.
- `IntersectionObserver` plus `loading="lazy"` required for all media grid elements.

**Content Separation:**
- 100% of user data and content structure must be cleanly separated from UI component logic. Components receive data via Props; pages fetch with `getCollection`.

**Graceful Degradation:**
- If any third-party resource (framerate.tv, Cloudinary) fails to load, the UI degrades without breaking the layout. Visual fallbacks (CSS skeletons or neutral-color boxes) are mandatory for all externally-loaded media components.

**Accessibility:**
- Respect `@media (prefers-reduced-motion: reduce)` — disable scroll-morph and fall back to simple cross-fades.
- `focus-visible:` outlines for keyboard navigation through the project grid.

**Mobile:**
- Hero container uses `100dvh` to prevent layout jumps on mobile browsers.
- Masonry grid collapses to a single column on mobile viewports.

## Technical Decisions

**Frontend interactivity:** Vanilla TypeScript only, colocated in `.astro` `<script>` tags. No React allowed outside `/keystatic`. All scroll-driven animations use the compositor thread exclusively — only `transform` and `opacity` are animated.

**Masonry layout:** Pure CSS (`columns` or `display: grid`). JavaScript must not calculate column heights or absolute positions. A single lightweight script is permitted solely for DOM node reordering to maintain horizontal chronological flow; actual rendering is delegated to CSS.

**Data layer:** Pages fetch project data via Astro `getCollection('projects')`, validated through Zod schemas in `src/content/config.ts`. Components are data-agnostic — they receive their data as props.

**Component conventions:** `.astro` components in PascalCase. Plural collection names. Tailwind utility classes directly in HTML markup; avoid `@apply` unless necessary for keyframes or complex animations.

**External media URLs:** Strict Zod regex enforces that media fields point only to `cloudinary.com` or `framerate.tv` domains. Keystatic stores only the `public_id` or video `id`, not full URLs. A custom Keystatic field component (React, admin-only) reconstructs preview URLs inside the admin panel.

**Security:** Markdoc configured with `allowHTML: false` to mitigate XSS. Cloudinary and framerate.tv origin/referrer restrictions configured to prevent hotlinking.

## UX & Interaction Patterns

**Dual theme system:** Dark (`#000000` background, `#FFFFFF` foreground) and Light (inverted). Accent color `#25AC5F` used sparingly for interactive states. Theme defaults to OS preference (`prefers-color-scheme`), switchable via a toggle in the top-right corner, persisted to `localStorage`.

**Typography:** *Neue Montreal* for body, project titles, and UI labels. *Editorial New* reserved for the hero H1.

**HeroScrollMorph:** The defining interaction. A sticky `<h1 class="mix-blend-difference">` sits above an absolutely-positioned `<iframe>` (framerate.tv video). A passive scroll listener maps `window.scrollY` delta to `transform: scale()` on the iframe via `requestAnimationFrame`. The H1 remains legible across both themes due to `mix-blend-difference` plus a `text-shadow` contrast guard. At scale 100%, the page unlocks vertical scroll and triggers an Astro View Transition morphing the hero video into the first project thumbnail.

**LottieLoader (two-stage loading):** An inline SVG logo renders instantly, then transitions to a Lottie animation (`animation.json`) while the framerate.tv iframe buffers. Listens for the `loadeddata` event on the iframe, then fades out and destroys the Lottie instance.

**ProjectGrid & ProjectThumbnail:** CSS masonry layout for tightly-packed project thumbnails regardless of aspect ratio. The first `<ProjectThumbnail>` carries a `transition:name` attribute as the View Transition morph target. Thumbnails use lazy loading with blurred or solid-color fallback placeholders.

**Thumbnail interactivity:** On hover: `scale-105` CSS transform plus immediate GIF playback. No traditional buttons — thumbnails are the primary interactive elements. Text links use an animated underline or color shift to the accent green on hover.

**No navigation chrome:** The homepage has no traditional navigation bar. UI elements (contact, etc.) fade in only after the core hero-to-gallery experience completes. An empty Keystatic state renders a typographic message in Editorial New instead of a broken grid.

## Cross-Story Dependencies

- **Story 2.1 must precede all others:** Typography, color tokens in `tailwind.config.mjs`, and `@font-face` declarations are foundations for every visual component in this epic.
- **Story 2.2 depends on Story 2.1:** The HeroScrollMorph and LottieLoader require the theme system and typography to be in place.
- **Story 2.3 depends on Story 2.1:** The masonry grid needs dual-theme colors and Neue Montreal typography.
- **Story 2.4 depends on Stories 2.2 and 2.3:** Thumbnail hover interactivity requires ProjectThumbnail to exist; accessibility rules (reduced-motion) apply to both HeroScrollMorph and thumbnail hovers.
- **Epic 1 must be complete:** This epic requires Keystatic content collections, Zod schemas, and the "About Me" singleton to be operational. Project data is consumed via `getCollection('projects')`.
