# Story 2.5: Navbar y Modales Interactivos

## Story Details
- **Epic:** Epic 2: Inicio e Inmersión Dinámica (Visitor Experience - Homepage)
- **Story ID:** 2.5
- **Status:** review

## Story Requirements

**User Story:**
As a Visitor,
I want to access information about the artist and contact details through a global navbar,
So that I can reach out without navigating away from the visual experience.

**Acceptance Criteria:**
- **GIVEN** the global layout
  **WHEN** the user clicks "Info" in the navbar
  **THEN** the Info Modal opens, strictly following the design in `_docs/figma screenshots/info modal & contact form modal.png`
- **GIVEN** the Info Modal open
  **WHEN** the user clicks "Contact"
  **THEN** the Contact Modal opens
- **GIVEN** any open modal
  **WHEN** the user clicks the close button or presses ESC
  **THEN** the modal closes gracefully

## Developer Context

### Architecture Compliance
- **CRITICAL RULE:** **Zero React in the client.** Keystatic admin uses React, but Astro must not inject React into the public-facing site. Use Vanilla JS for the modal interactivity.
- **CRITICAL RULE:** **Static Site Generation (SSG).** `output: 'static'` must be the Astro configuration.
- **CRITICAL RULE:** **Tailwind CSS.** Escribir clases utilitarias de Tailwind directamente en el HTML.

### Project Context Reference
- We are building a high-performance portfolio for motion animators.
- **CRITICAL REQUIREMENT:** The UI must be pixel-perfect based on the Figma screenshot located at `_docs/figma screenshots/info modal & contact form modal.png`. The developer MUST look at this screenshot before implementing.

### UI Design Specification (From Figma Screenshot)
**1. Info Modal (`<InfoModal />`)**
- **Layout:** A full-screen view with a white background (in light mode).
- **Top Navbar:** Contains "Ivan Correyero" (with a logo/icon) on the left. On the right: "Work", "Info" (active/bold), and a theme toggle switch.
- **Content Grid (2 Columns):**
  - **Left Column:** A large square portrait illustration of Ivan on a solid green background.
  - **Right Column:** 
    - **Hero Text:** "Hi! I'm Ivan, a freelance Motion Designer and Video Editor based in Barcelona." (Serif *Editorial New* italics).
    - **Body Text:** Sans-serif paragraphs (*Neue Montreal*). The text "send me an email :)" must be an underlined link.
    - **Info Grid:** "Areas of work" and "Selected clients" labels are in green serif italics. The actual data is in sans-serif regular.
- **Footer:** 
  - Left: "Ivan Correyero ©2026"
  - Center: "SOCIAL" (LinkedIn, Behance)
  - Right: "CONTACT" (icorreyero@gmail.com)

**2. Contact Form Modal (`<ContactModal />`)**
- **Layout:** A sliding drawer or modal on the right side over a dark overlay.
- **Background:** Solid green (accent color `#25AC5F`).
- **Close Button:** A simple "X" icon in the top right.
- **Title:** "Let's talk!" in white serif italics (*Editorial New*).
- **Form Fields:** "Name", "Email", and "Message" are styled as completely transparent inputs with only a thin white bottom border.
- **Submit Button:** An oval/pill-shaped button with a translucent green background. The text "Send" is in serif italics.

## Tasks/Subtasks

- [x] 1. Create InfoModal component (Astro + Vanilla JS)
  - [x] Full-screen overlay with white background (light) / dark background (dark mode)
  - [x] Top navbar: logo + artist name, "Work" link, "Info" (active/bold), ThemeToggle
  - [x] 2-column content grid: left portrait illustration, right bio text
  - [x] Footer with copyright, social links, email, "Contact" link
  - [x] Vanilla JS: open on trigger, close on X button, close on ESC key
  - [x] Animated enter/exit transitions (fade + slide-in)
  - [x] Prevent body scroll when modal is open

- [x] 2. Create ContactModal component (Astro + Vanilla JS)
  - [x] Sliding drawer from right side over dark overlay
  - [x] Green accent background (#25AC5F)
  - [x] "X" close button in top right
  - [x] "Let's talk!" title in white serif italics
  - [x] Form fields (Name, Email, Message) with transparent style + white bottom border
  - [x] "Send" pill-shaped submit button with translucent green bg
  - [x] Vanilla JS: open on trigger, close on X/Escape, basic form handling

- [x] 3. Update BaseLayout.astro to integrate modals
  - [x] Change "Info" nav link from anchor to button triggering InfoModal
  - [x] Include InfoModal and ContactModal components in layout
  - [x] Pass globalSettings data to modals

- [x] 4. Validate acceptance criteria
  - [x] AC1: Click "Info" in navbar opens InfoModal following Figma design
  - [x] AC2: Click "Contact" in InfoModal opens ContactModal
  - [x] AC3: Close button or ESC closes any open modal gracefully
  - [x] Run `pnpm build` to ensure no compilation errors
  - [x] Verify dark mode compatibility

## Dev Agent Record

### Implementation Plan
- InfoModal: Full-screen overlay with sub-navbar, 2-column grid (portrait + text), footer. Vanilla JS for open/close/ESC with fade transitions.
- ContactModal: Sliding drawer from right with green accent bg, transparent-input form, mailto: action. Vanilla JS with translate-x transition.
- Modal stack: Global `window.__ivocorr_modals` manager (is:inline in BaseLayout) tracks open modals and handles ESC key to close topmost only.
- Custom events (`open-info-modal`, `open-contact-modal`, `close-info-modal`, `close-contact-modal`) for inter-component communication.
- View Transitions support: Element-specific bindings re-attach on `astro:page-load`; global listeners attach once via guard flags.

### Debug Log
- Build succeeded on first attempt. No compilation errors.
- Fixed: Refactored from closure-captured overlay references to fresh `document.getElementById()` lookups to prevent stale DOM references after View Transitions.
- Fixed: Added global modal stack to ensure ESC closes only the topmost modal, not all open modals at once.

### Completion Notes
- Created `src/components/InfoModal.astro` (294 lines) with full Figma-derived layout: sub-navbar, portrait placeholder on accent green bg, hero/bio text, areas of work + selected clients grid, footer with copyright/social/contact
- Created `src/components/ContactModal.astro` (194 lines) with sliding drawer, transparent form inputs, pill "Send" button, mailto: form action
- Updated `src/layouts/BaseLayout.astro` (131 lines): "Info" nav link → button, modal components inclusion, global modal stack manager (is:inline), info trigger binding script
- All Vanilla JS, zero React to client. Follows existing patterns (astro:page-load, data-attribute guards, CustomEvents)
- Body scroll locked when modals open, unlocked on close, with scrollbar width compensation

## File List
- `src/components/InfoModal.astro` (new)
- `src/components/ContactModal.astro` (new)
- `src/layouts/BaseLayout.astro` (modified)

## Change Log
- 2026-05-19: Implemented InfoModal and ContactModal components with vanilla JS interactivity, global modal stack for ESC handling, and BaseLayout integration. Story 2.5 complete.
