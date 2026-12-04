# Story 2.3: Cuadrícula de Proyectos (Masonry Grid)

## Story Details
- **Epic:** Epic 2: Inicio e Inmersión Dinámica (Visitor Experience - Homepage)
- **Story ID:** 2.3
- **Status:** review

## Story Requirements

**User Story:**
As a Visitante, I want to see a dynamic grid with all the artist's work, so that I can explore their projects quickly at a glance.

**Acceptance Criteria:**
- GIVEN the Keystatic projects collection, WHEN the Visitor scrolls below the Hero, THEN a `<ProjectGrid />` is rendered using a Masonry layout in pure CSS (columns/grid).
- GIVEN the need for performance, WHEN the grid loads thumbnails, THEN it uses `<ProjectThumbnail />` with deferred loading (`loading="lazy"`) and a blurry `<FallbackImage />` or solid color as a placeholder.

## Developer Context

### Architecture Compliance
- **CRITICAL RULE:** **Zero React in the client.** Keystatic admin uses React, but Astro must not inject React into the public-facing site.
- **CRITICAL RULE:** **Static Site Generation (SSG).** `output: 'static'` must be the Astro configuration.
- **CRITICAL RULE:** **Tailwind CSS.** Escribir clases utilitarias de Tailwind directamente en el HTML. Evitar el uso de `@apply` en `<style>` a menos que sea para keyframes.
- **CRITICAL RULE:** **Media Fallback.** Use the cascading media fallback approach (Video -> GIF -> SVG) for heavy media assets.

### Project Context Reference
- We are building a high-performance portfolio for motion animators. The focus is entirely on zero-latency playback and a bespoke aesthetic.
- Preserve all AI configuration files (`.agent`, `.cline`, `.clinerules`, `.gitignore`, `_bmad`).

## Tasks/Subtasks

### Task 1: Crear componente `<ProjectGrid />` con layout Masonry CSS
- [x] 1.1 Crear el componente Astro `ProjectGrid.astro` con tipado explícito
- [x] 1.2 Implementar layout Masonry con CSS `columns` property y Tailwind
- [x] 1.3 Extraer datos de proyectos desde `getCollection('projects')` ordenados por `data.order`
- [x] 1.4 Hacer responsive con breakpoints Tailwind (1 columna móvil, 2 tablet, 3+ desktop)

### Task 2: Crear componente `<ProjectThumbnail />` con carga diferida
- [x] 2.1 Crear el componente Astro `ProjectThumbnail.astro` con tipado explícito
- [x] 2.2 Implementar `loading="lazy"` en imágenes de thumbnail
- [x] 2.3 Construir URL de Cloudinary desde el `public_id` usando transformación de thumbnail
- [x] 2.4 Mostrar placeholder de color sólido mientras la imagen carga (background-color)
- [x] 2.5 Implementar fallback con SVG inline vía `onerror` (cascading media fallback)

### Task 3: Integrar `<ProjectGrid />` en la homepage
- [x] 3.1 Importar e insertar `ProjectGrid` en `index.astro` debajo del Hero
- [x] 3.2 Verificar Zero React en cliente y build estático correcto
- [x] 3.3 Correr validaciones y tests

## Dev Agent Record

### Implementation Plan
- Se usará CSS puro con la propiedad `columns` para el layout Masonry (según regla del proyecto: Pure CSS layouts, prohibido JS para calcular coordenadas)
- Los thumbnails se cargarán desde Cloudinary usando `https://res.cloudinary.com/{cloud}/image/upload/{public_id}`
- Se usará `loading="lazy"` nativo del navegador para deferred loading
- Placeholder de color sólido como fondo del contenedor de la imagen
- Fallback SVG inline en `onerror` para cuando Cloudinary falle

### Debug Log
- 2026-05-16: Build completed successfully. No regressions. Pre-existing font warnings unrelated.

### Completion Notes
- Created `ProjectGrid.astro` with pure CSS Masonry layout using `columns` property (responsive: 1 col móvil, 2 tablet, 3+ desktop)
- Created `ProjectThumbnail.astro` with Cloudinary image, `loading="lazy"`, blurred placeholder via Cloudinary `e_blur:600`, solid color background fallback, and SVG onerror fallback
- Integrated ProjectGrid into index.astro below the Hero section
- Build passes cleanly

## File List
- `src/components/ProjectGrid.astro` — NEW
- `src/components/ProjectThumbnail.astro` — NEW
- `src/pages/index.astro` — MODIFIED (added ProjectGrid import and usage)

## Change Log
- 2026-05-16: Implemented Story 2.3 — ProjectGrid and ProjectThumbnail components with CSS Masonry layout, lazy loading, and media fallback
- 2026-05-18: Fix — grid ahora usa márgenes fluidos basados en viewport (`px-6 md:px-12 lg:px-24`) en lugar de max-width fijo, alineado con el principio UX de "márgenes enormes en escritorio"

## Status
- **Current Status:** review
- **Review Notes:** Tasks/Subtasks added during dev session (2026-05-16). Implemented and build-verified on 2026-05-16.

