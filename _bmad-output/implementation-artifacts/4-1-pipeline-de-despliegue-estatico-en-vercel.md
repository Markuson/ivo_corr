# Story 4.1: Pipeline de Despliegue Estático en Vercel

## Story Details
- **Epic:** Epic 4: Operaciones y Despliegue (Admin Experience)
- **Story ID:** 4.1
- **Status:** review

## Story Requirements

**User Story:**
Como Administrador del Sistema,
Quiero configurar el despliegue automático en Vercel conectado a nuestro repositorio de GitHub,
Para que cada vez que el Editor publique contenido, el sitio estático se reconstruya sin intervención.

**Acceptance Criteria:**
- **Dado** el repositorio en GitHub
  **Cuando** el Administrador lo enlaza a un nuevo proyecto en Vercel
  **Entonces** las configuraciones de build de Astro se detectan automáticamente
- **Dado** el CMS configurado
  **Cuando** el Editor pulsa "Publicar" en Keystatic
  **Entonces** Vercel detecta el webhook de GitHub y lanza una reconstrucción

## Developer Context

### Technical Requirements
- Configurar Astro para SSG (`output: 'static'`) y el adaptador estático de Vercel si es estrictamente necesario, aunque Astro compila por defecto a estático.
- En `keystatic.config.ts`, configurar el `storage` de Keystatic para usar el modo "github" (`kind: 'github'`) en el entorno de producción (Vercel) y usar el modo "local" (`kind: 'local'`) en el entorno de desarrollo local.
- Configurar el repositorio objetivo para el modo GitHub (ej. `owner/repo`).
- Definir variables de entorno requeridas por Keystatic (como cliente OAuth de GitHub si se requiere para el login en la vista de admin en producción) a nivel documentación para que el dev las use.

### Architecture Compliance
- **CRITICAL RULE:** **Static Site Generation (SSG).** `output: 'static'` debe usarse en la configuración de Astro.
- **CRITICAL RULE:** **Separación de Entornos.** El desarrollo local fuerza Keystatic a operar en modo `storage: 'local'` para no consumir cuota de la API de GitHub ni romper el entorno en vivo.

### Project Context Reference
- Estamos construyendo un portafolio de alto rendimiento. El enfoque es latencia cero mediante la pre-generación estática total servida por un Edge CDN (Vercel).
- Todos los datos se gestionan mediante Astro Content Collections.
- Preservar todos los archivos de configuración de IA (`.agent`, `.cline`, `.clinerules`, `.gitignore`, `_bmad`).

### Testing Requirements
- Confirmar que `npm run build` o `pnpm build` es exitoso.
- Verificar que Keystatic arranca localmente y guarda archivos en el sistema local, sin requerir credenciales de GitHub durante desarrollo.

## Completion Status
- **Review Notes:** Ultimate context engine analysis completed - comprehensive developer guide created.

## Dev Agent Record
**Completion Notes:**
- Se configuró la distinción de entornos en `keystatic.config.ts`. Ahora usa 'github' en producción (cuando `import.meta.env.MODE === 'production'`) y 'local' en desarrollo.
- Se ha validado la compilación de `astro build` exitosamente usando `@astrojs/vercel`.
- Vercel requerirá la variable de entorno `PUBLIC_KEYSTATIC_GITHUB_REPO` para apuntar al repositorio correcto.

## File List
- `keystatic.config.ts` (modified)

## Change Log
- **2026-05-14:** Updated Keystatic config for Vercel/GitHub integration and marked story for review.
