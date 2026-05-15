# Story 2.1: Sistema de Diseño Base y Theme Switcher

## Story Details
- **Epic:** Epic 2: Inicio e Inmersión Dinámica (Visitor Experience - Homepage)
- **Story ID:** 2.1
- **Status:** review

## Story Requirements

**User Story:**
As a Visitante, I want to see a site with a premium design and the ability to toggle between light and dark mode, so that I have a pleasant visual experience tailored to my preferences.

**Acceptance Criteria:**
- GIVEN the first visit of a user, WHEN the application loads, THEN it implements the dual palette: `#000000` (dark), `#FFFFFF` (light), and `#25AC5F` (accent), AND the default theme adjusts to the OS preference (`prefers-color-scheme`).
- GIVEN the desire to change the theme, WHEN the Visitor clicks the switch (top right corner), THEN the site toggles immediately between dark and light mode, AND saves the preference locally (e.g. `localStorage`).
- GIVEN the need for branding, WHEN the app renders text, THEN it uses *Neue Montreal* for body/titles and *Editorial New* for the main H1.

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

### Task 1: Configurar paleta CSS y design tokens
- [x] Definir custom properties CSS con colores `#000000`, `#FFFFFF`, `#25AC5F`
- [x] Implementar detección de `prefers-color-scheme` para tema por defecto
- [x] Crear variables semánticas `--color-bg`, `--color-text`, `--color-text-inverse`
- [x] Agregar reset CSS básico y estilos de base
- [x] Crear layout base (`BaseLayout.astro`) con import de estilos globales

### Task 2: Implementar Theme Switcher
- [x] Crear componente `ThemeToggle.astro` con botón toggle (top-right)
- [x] Implementar conmutación inmediata dark/light vía `data-theme` attribute
- [x] Persistir preferencia en `localStorage` con clave `ivocorr-theme`
- [x] Incluir script crítico inline en `<head>` para prevenir FOUC (flash de tema)
- [x] Iconos SVG de sol/luna con transiciones CSS

### Task 3: Configurar tipografía
- [x] Crear `fonts.css` con declaraciones `@font-face` para Neue Montreal (Regular, Medium, Bold)
- [x] Crear `@font-face` para Editorial New (Regular)
- [x] Referenciar fallbacks en `global.css` (`--font-body`, `--font-heading`, `--font-display`)
- [x] Crear directorios `public/fonts/neue-montreal/` y `public/fonts/editorial-new/` para archivos de fuentes

### Task 4: Aplicar diseño base en página principal
- [x] Actualizar `src/pages/index.astro` para usar `BaseLayout`
- [x] Verificar compilación exitosa (`pnpm run build`)

## Dev Agent Record

### Implementation Plan
1. **CSS Design Tokens**: Created `src/styles/global.css` with CSS custom properties for the dual palette (#000000 dark, #FFFFFF light, #25AC5F accent), semantic theme variables, spacing scale, type scale, and a minimal CSS reset. Theme detection uses `prefers-color-scheme` media query with `:root:not([data-theme])` selector for OS-level default, and `[data-theme="dark/light"]` for explicit user override.
2. **Theme Switcher**: Built `ThemeToggle.astro` with fixed-position button (top-right). Uses vanilla JS in a `<script>` tag (zero React). Reads/writes `localStorage` key `ivocorr-theme`. Includes a critical inline `is:inline` script in `BaseLayout.astro`'s `<head>` to apply the stored/preferred theme synchronously before first paint, eliminating FOUC. SVG sun/moon icons switch via CSS opacity/transform.
3. **Typography**: `src/fonts/fonts.css` declares `@font-face` for Neue Montreal (Regular 400, Medium 500, Bold 700) and Editorial New (Regular 400). Actual font files must be placed in `public/fonts/` by the designer. Fallback stacks are defined in `global.css`.
4. **Layout**: `BaseLayout.astro` wraps all pages, imports global CSS and font CSS, includes the ThemeToggle, and provides a `<slot>` for page content. `index.astro` updated to use it.

### Project Context Compliance
- ✅ Zero React in client — ThemeToggle uses native `<script>`, no React imports
- ✅ SSG — `output: 'static'` unchanged
- ✅ Vanilla CSS — no Tailwind, no PostCSS
- ✅ `pnpm` package manager
- ✅ No automated E2E tests (post-MVP per project rules)

### Debug Log
- Build completed successfully with no errors
- Client JS bundle includes ThemeToggle script (tree-shaken correctly)
- Critical inline script runs synchronously in `<head>`, preventing theme flash

### Completion Notes
Story 2.1 implemented: design tokens, theme switcher, typography scaffolding, and base layout. 
**UPDATE:** Refactored `ThemeToggle.astro` to use Tailwind v4 utility classes instead of Vanilla CSS to comply with PRD. Tailwind successfully configured via `@tailwindcss/vite` and `@theme` directives in `global.css`.

## File List
- `src/styles/global.css` — New: design tokens, theme variables, reset
- `src/fonts/fonts.css` — New: @font-face declarations
- `src/components/ThemeToggle.astro` — New: theme toggle button with inline JS
- `src/layouts/BaseLayout.astro` — New: base HTML layout with critical theme script
- `src/pages/index.astro` — Modified: uses BaseLayout instead of raw HTML
- `public/fonts/neue-montreal/.gitkeep` — New: placeholder for font files
- `public/fonts/editorial-new/.gitkeep` — New: placeholder for font files

## Change Log
- 2026-05-15: Implemented design tokens (Task 1), theme switcher (Task 2), typography setup (Task 3), layout + index page (Task 4). Full build verification passed.
- 2026-05-16: Refactored Vanilla CSS to Tailwind CSS v4 in `ThemeToggle.astro` and `global.css`.

## Status
- **Current Status:** review
- **Next Steps:** All tasks complete — ready for review

