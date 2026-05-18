# Story 2.5: Navbar y Modales Interactivos

## Story Details
- **Epic:** Epic 2: Inicio e Inmersión Dinámica (Visitor Experience - Homepage)
- **Story ID:** 2.5
- **Status:** ready-for-dev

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

## Completion Status
- **Review Notes:** Story added via correct-course.
