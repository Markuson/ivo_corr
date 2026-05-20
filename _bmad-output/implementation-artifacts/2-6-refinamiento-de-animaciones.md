# Story 2.6: Animations and Transitions Refinement

## Story Details
- **Epic:** Epic 2: Inicio e Inmersión Dinámica (Visitor Experience - Homepage)
- **Story ID:** 2.6
- **Status:** backlog

## Story Requirements

**User Story:**
As a Visitor,
I want transitions and animations to be completely fluid when interacting with the page,
So that the experience feels highly professional and polished.

**Acceptance Criteria:**
- **GIVEN** the main Hero
  **WHEN** the video exits the viewport (scrolling down) and the user scrolls back up
  **THEN** the video container recovers its original size smoothly and animatedly

- **GIVEN** the Info and Contact modals
  **WHEN** they open or close
  **THEN** the transition must include fluid CSS animations that improve visual perception and eliminate abrupt jumps

- **GIVEN** the homepage grid
  **WHEN** the user clicks on a thumbnail
  **THEN** the View Transition between the thumbnail and the video on the detail page (`ProjectVideoPlayer`) executes flawlessly, smoothly morphing its size and position

## Developer Context

### Architecture Compliance
- **CRITICAL RULE:** **Zero React in the client.** Use Vanilla JS, CSS Transitions, or Astro View Transitions API for animations.
- **CRITICAL RULE:** **Performance:** Ensure animations use hardware-accelerated properties (`transform`, `opacity`) to maintain 60fps without layout thrashing.

## Completion Status
- **Review Notes:** Story added via correct-course / backlog grooming.
