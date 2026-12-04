---
project_name: 'ivocorr'
user_name: 'Marc'
date: '2026-05-07'
sections_completed:
  ['technology_stack', 'language_rules', 'framework_rules', 'testing_rules', 'quality_rules', 'workflow_rules', 'anti_patterns']
status: 'complete'
rule_count: 17
optimized_for_llm: true
---

# Project Context for AI Agents

_This file contains critical rules and patterns that AI agents must follow when implementing code in this project. Focus on unobvious details that agents might otherwise miss._

---

## Technology Stack & Versions

- **Framework Core:** Astro v4+ (Configurado en modo Static Site Generation)
- **CMS:** Keystatic (Latest, mediante Official Astro Starter)
- **Styling:** Tailwind CSS
- **Data Schema/Validation:** Zod (Astro Content Collections integradas con esquemas de Keystatic)
- **Client-Side Interactivity:** Vanilla TypeScript & Astro native scripts (Cero React en cliente)
- **Infrastructure:** Vercel (Hosting/CI/CD)
- **Data Layer:** GitHub API (Repositorio público/privado)
- **Media Delivery:** Cloudinary (Imágenes/GIFs) y framerate.tv (Video)

## Critical Implementation Rules

### Language-Specific Rules (Vanilla TypeScript)

- **Strict Zero-JS Policy:** Queda estrictamente prohibido enviar código React al cliente. Toda la interactividad (hovers, modales, etc.) debe escribirse en **Vanilla TypeScript** dentro de etiquetas `<script>` nativas en los componentes de Astro.
- **Event Listeners & Observers:** Para el rendimiento en móviles, no se pueden usar eventos `scroll` masivos. Toda la hidratación diferida de elementos multimedia debe usar `IntersectionObserver`.
- **Typing:** Se requiere Strict Mode. Todas las props de componentes y esquemas de colecciones deben tener interfaces TS explícitas.

### Framework-Specific Rules (Astro & Keystatic)

- **ID Abstraction (Vendor Lock-in Prevention):** Keystatic (`src/content/`) NUNCA debe almacenar URLs absolutas de medios. Solo guardará el identificador en crudo (`public_id` para Cloudinary, `id` para framerate.tv). Es responsabilidad del componente de Astro ensamblar la URL final.
- **Admin UI Custom Blocks:** Se debe implementar un componente React personalizado para la interfaz de Keystatic que permita al usuario previsualizar el medio basándose en el ID almacenado.
- **Pure CSS Layouts:** El layout Masonry del portafolio se construirá mediante CSS Puro (`columns` o `display: grid`). Se prohíbe el uso de Vanilla JS para calcular coordenadas o alturas absolutas. (Excepción: se permite un script JS de ejecución única "on-load" para ordenar los nodos cronológicamente de izquierda a derecha antes de aplicar CSS).
- **Security:** La integración de Astro Markdoc debe configurarse explícitamente con `allowHTML: false` para bloquear inyecciones XSS.

### Testing Rules
- **No Automated E2E Testing MVP:** Las pruebas End-to-End (Playwright/Cypress) quedan pospuestas para post-MVP. La validación principal será visual manual utilizando Vercel Preview Deployments.

### Code Quality & Style Rules
- **Formatting:** Es obligatorio el uso de Prettier con el plugin oficial de Tailwind (`prettier-plugin-tailwindcss`) para el ordenamiento automático de clases.
- **Naming Conventions:** Las colecciones de Astro y Keystatic DEBEN nombrarse en plural (ej. `projects`, no `project`). Los componentes de Astro en `PascalCase.astro`.

### Development Workflow Rules
- **Package Manager (CRITICAL):** Use `pnpm` exclusively for all package management tasks. Do not use `npm` or `yarn`.
- **Keystatic Storage:** En desarrollo local, Keystatic DEBE operar en modo `storage: 'local'` para no consumir la cuota gratuita de la API de GitHub.
- **Draft Branching:** En producción, Keystatic debe configurarse en modo "Branching" para que los borradores no lancen despliegues automáticos en Vercel por cada "Guardar".
- **Asset Caching:** Se debe configurar `vercel.json` o las cabeceras de Astro para inyectar `Cache-Control: public, max-age=31536000, immutable` a los assets estáticos locales.

### Critical Don't-Miss Rules (Anti-Patterns)
- **Cascading Media Fallback (CRITICAL):** NUNCA confíes ciegamente en un servicio externo. Si el iframe de video (`framerate.tv`) falla, muestra el GIF de Cloudinary. Todas las etiquetas `<img />` DEBEN tener un evento `onerror` en JS nativo que cargue un SVG local ligero si Cloudinary falla.
- **Secret Management (CRITICAL):** Queda terminantemente prohibido quemar credenciales (`KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_SECRET`) en los archivos de configuración. Deben inyectarse estrictamente por variables de entorno.

---

## Usage Guidelines

**For AI Agents:**

- Read this file before implementing any code
- Follow ALL rules exactly as documented
- When in doubt, prefer the more restrictive option
- Update this file if new patterns emerge

**For Humans:**

- Keep this file lean and focused on agent needs
- Update when technology stack changes
- Review quarterly for outdated rules
- Remove rules that become obvious over time

Last Updated: 2026-05-07
