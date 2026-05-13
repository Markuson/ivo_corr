---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - /Users/marc/Development/personal/ivocorr/_bmad-output/planning-artifacts/prd.md
  - /Users/marc/Development/personal/ivocorr/_bmad-output/planning-artifacts/first-principles.md
  - /Users/marc/Development/personal/ivocorr/_bmad-output/planning-artifacts/reverse-engineering.md
  - /Users/marc/Development/personal/ivocorr/_bmad-output/planning-artifacts/risk-analysis.md
  - /Users/marc/Development/personal/ivocorr/_bmad-output/planning-artifacts/user-personas.md
  - /Users/marc/Development/personal/ivocorr/_bmad-output/planning-artifacts/what-if-scenarios.md
  - /Users/marc/Development/personal/ivocorr/_bmad-output/brainstorming/brainstorming-session-2026-02-20.md
workflowType: 'architecture'
project_name: 'ivocorr'
user_name: 'Marc'
date: '2026-05-07'
lastStep: 8
status: 'complete'
completedAt: '2026-05-07'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
El sistema es fundamentalmente un gestor de contenido estático basado en Git (Keystatic) acoplado a un frontend de alto rendimiento (Astro). La arquitectura no necesita manejar autenticación compleja (GitHub OAuth para el CMS es suficiente) ni bases de datos transaccionales, enfocándose en la lectura rápida de datos Markdown/Markdoc para renderizar la UI.

**Non-Functional Requirements:**
La arquitectura está gobernada por el objetivo de "Costo Cero" y rendimiento extremo. Esto requiere:
- Generación de sitios estáticos (SSG) servidos desde un Edge CDN (Vercel/Netlify).
- Ausencia total de renderizado del lado del servidor (SSR).
- Desacoplamiento estricto: la lógica del framework UI no debe mezclarse con la estructura de contenido de usuario.

**Scale & Complexity:**
El sistema tiene una lógica de negocio simple pero exigencias visuales premium.

- Primary domain: Frontend Web (Static Site Generation)
- Complexity level: Low (Business Logic) / High (Frontend Performance & Media Handling)
- Estimated architectural components: ~4 (CMS integration, Media pipeline, Routing/Transitions, UI presentation layer)

### Technical Constraints & Dependencies

- **CMS basado en Git:** Keystatic obliga a que los despliegues dependan de commits en el repositorio, lo que dictamina un flujo de CI/CD estático.
- **Dependencias de terceros para medios:** El rendimiento depende en gran medida de `framerate.tv` para videos principales y `Cloudinary` para GIFs de previsualización. El frontend debe manejar caídas o latencia de estos servicios de forma elegante.

### Cross-Cutting Concerns Identified

- **Gestión de Recursos Multimedia:** Estrategias de carga diferida (lazy loading), hidratación de componentes visuales solo cuando sean necesarios.
- **Navegación e Interrupciones de Estado:** Manejo adecuado del ciclo de vida de View Transitions de Astro junto con iframes y scripts externos.
- **Seguridad y Actualizaciones:** Mantener el framework actualizado de manera aislada sin afectar el contenido del usuario.

## Starter Template Evaluation

### Primary Technology Domain

Frontend Web (Static Site Generation / Astro) based on project requirements analysis

### Starter Options Considered

1. **Astro + Keystatic Starter (`pnpm create @keystatic@latest`)**: This official starter template directly integrates Keystatic into an Astro project, pre-configuring the `keystatic.config.ts`, Tailwind CSS, and necessary integrations (React and Markdoc).
2. **Blank Astro Starter (`pnpm create astro@latest`)**: A completely empty Astro project where we would manually install `@keystatic/astro`, configure Markdoc, and set up Tailwind.

### Selected Starter: Keystatic Official Astro Starter

**Rationale for Selection:**
Given that the architecture strictly relies on Astro and Keystatic to achieve the "zero cost" requirement, the official Keystatic Astro template provides the most direct and reliable path. It eliminates the boilerplate configuration of `keystatic.config.ts` and Markdoc integrations, allowing immediate focus on the masonry UI and Cloudinary media pipeline.

**Initialization Command:**

```bash
pnpm create @keystatic@latest ./
# Durante los prompts interactivos, se selecciona "Astro" y "Tailwind"
```

**Architectural Decisions Provided by Starter:**

**Language & Runtime:**
TypeScript enabled by default for type-safe component development. Node.js environment.

**Styling Solution:**
Tailwind CSS pre-configured, perfectly aligning with the "rapid styling" needed to match the Figma designs.

**Build Tooling:**
Vite (Astro's default bundler) configured for high-performance static asset building and optimization.

**Testing Framework:**
None included by default (will be determined later if E2E/Component testing is required).

**Code Organization:**
Standard Astro structure (`src/pages`, `src/components`, `src/layouts`) plus Keystatic collections configuration (`keystatic.config.ts`).

**Development Experience:**
Fast hot module replacement (HMR), pre-configured Markdoc rendering for Markdown content, and a local Admin UI accessible at `/keystatic`.

**Note:** Project initialization using this command should be the first implementation story.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Starter Template: Keystatic Official Astro Starter (Astro + React for Admin + Tailwind)
- Data Validation Strategy: Astro Content Collections with Zod

**Important Decisions (Shape Architecture):**
- Frontend Interactivity: Vanilla TypeScript (Zero-JS UI)
- Infrastructure Strategy: Vercel (Edge CDN & CI/CD)

**Deferred Decisions (Post-MVP):**
- Framework de Testing Automatizado (La validación visual manual será suficiente para la primera iteración de MVP).

### Data Architecture

- **Decision:** Astro Content Collections (con Zod)
- **Rationale:** Garantiza la seguridad de tipos y un comportamiento "fail-fast". Si el contenido del CMS está malformado, el despliegue se cancela automáticamente antes de romper la web en producción.
- **Affects:** Obtención de datos en las páginas y estabilidad del pipeline de despliegue.
- **Resilience Enhancement (Pre-mortem):** Se impone el uso de Regex estricto en los esquemas Zod para garantizar que todos los campos multimedia apunten *únicamente* a URLs de `cloudinary.com` o `framerate.tv`, bloqueando subidas locales que puedan inflar el repositorio.
- **Resilience Enhancement (Devil's Advocate):** Abstracción estricta de identificadores multimedia. Keystatic NO guardará URLs absolutas, sino únicamente el `public_id` de Cloudinary o el `id` de framerate.tv. La construcción de la URL final se hará dentro del código del componente, evitando el "Vendor Lock-in" de contenido.
- **Resilience Enhancement (Expert Panel):** Para evitar que el usuario del CMS quede "ciego" por guardar solo IDs, se implementará un **"Custom Keystatic Field Component"** (en React, exclusivo del admin) que integra el **Cloudinary Upload Widget**. Ivan arrastra el GIF o imagen al campo del CMS → el widget sube el archivo directamente al browser → Cloudinary lo recibe y devuelve el `public_id` → el campo guarda solo ese ID en el JSON. El Git repo nunca toca el archivo binario. Este componente también muestra la preview visual del asset ya subido reconstruyendo la URL de Cloudinary en el panel de administración.

### Authentication & Security

- **Decision:** GitHub OAuth (a través de Keystatic)
- **Provided by Starter:** Sí (Keystatic lo gestiona internamente).
- **Rationale:** La integración más fluida y segura para un flujo de trabajo de un CMS basado en Git.
- **Security Hardening (Red Team):** Queda terminantemente prohibido almacenar credenciales OAuth en el código fuente. Se usarán estrictamente Variables de Entorno de Vercel. Además, la configuración de Markdoc debe establecer `allowHTML: false` para mitigar cualquier riesgo de inyección XSS desde el CMS.

### API & Communication Patterns

- **Decision:** N/A (100% Statically Generated)
- **Rationale:** No se requiere obtención de datos asíncrona en el cliente (fetch); todos los enlaces a medios externos (framerate.tv, Cloudinary) se inyectan como HTML puro en el momento de compilación (build time).
- **Security Hardening (Red Team):** Es obligatorio configurar "Restricciones de Origen / Referrer Restrictions" en Cloudinary y framerate.tv para que los recursos multimedia solo puedan cargarse desde el dominio de producción (`ivocorr.com`) y `localhost`, bloqueando así el robo de ancho de banda (Hotlinking).

### Frontend Architecture

- **Decision:** Vanilla TypeScript / Astro native scripts
- **Rationale:** Garantiza el menor Time-to-First-Byte (TTFB) posible y el máximo rendimiento evitando la carga de React DOM en el lado del cliente. React quedará estrictamente limitado a la ruta de administración `/keystatic`.
- **Affects:** Componentes UI interactivos (Grid Masonry, lógica de hover en videos).
- **Resilience Enhancement (Pre-mortem):** Obligatorio el uso de `IntersectionObserver` junto a carga diferida (`loading="lazy"`) para todos los elementos multimedia del Grid, asegurando que la memoria de dispositivos móviles no colapse con múltiples GIFs/videos.
- **Resilience Enhancement (Failure Mode):** Implementación estricta de "Fallback en Cascada" para medios. Si framerate.tv (video) no carga en 5s, muestra el GIF de Cloudinary. Si el GIF de Cloudinary falla (`onerror`), muestra un SVG local incrustado en el HTML.
- **Resilience Enhancement (Devil's Advocate):** El diseño visual "Masonry" debe implementarse obligatoriamente usando **CSS Puro** (`columns` o `display: grid`). Queda estrictamente prohibido usar Vanilla JS para calcular alturas de columnas o posiciones absolutas, a fin de evitar el "Layout Thrashing" y caídas de rendimiento en dispositivos móviles.
- **Resilience Enhancement (Expert Panel):** Excepción controlada: Dado que CSS `columns` desordena el flujo cronológico (ordena verticalmente), se permite un único script ligero en Vanilla JS que reordene los nodos del DOM de forma horizontal *una sola vez al cargar la página*, delegando el renderizado visual al motor de CSS puro.

### Infrastructure & Deployment

- **Decision:** Vercel
- **Rationale:** Tiempos de compilación superiores para Astro, despliegues "zero-config" nativos y excelentes ramas de previsualización para el cliente.
- **Affects:** CI/CD pipeline, Edge CDN routing.
- **Resilience Enhancement (Pre-mortem):** Configurar Keystatic para operar en modo "Branching" (ramas). Los borradores se guardan en ramas secundarias para evitar desplegar en Vercel con cada pulsación de guardado, protegiendo así el límite de compilación del nivel gratuito.
- **Resilience Enhancement (Failure Mode):** El entorno de desarrollo local forzará Keystatic a operar en modo `storage: 'local'` para no consumir cuota de la API de GitHub. Además, es obligatorio activar Notificaciones de Despliegue Fallido en Vercel para alertar al cliente si un cambio del CMS rompe la compilación.
- **Resilience Enhancement (Expert Panel):** Configuración explícita de `vercel.json` o cabeceras de Astro para forzar `Cache-Control: public, max-age=31536000, immutable` en todos los archivos estáticos locales (como los SVGs de fallback), garantizando su disponibilidad inmediata desde el Edge CDN.

### Decision Impact Analysis

**Implementation Sequence:**
1. Inicializar el proyecto con el Keystatic Astro Starter.
2. Configurar el pipeline de despliegue en Vercel.
3. Definir los esquemas de validación Zod en Astro Content Collections para alinear con Keystatic.
4. Construir los componentes frontend en Vanilla TS.

**Cross-Component Dependencies:**
- Los componentes en Vanilla TS (Grid y Video Cards) deben estar diseñados para manejar con gracia (graceful degradation) los escenarios donde Cloudinary o framerate.tv tarden en responder o fallen.

## Implementation Patterns & Consistency Rules

### Pattern Categories Defined

**Critical Conflict Points Identified:**
3 áreas principales donde los agentes de IA podrían tomar decisiones incompatibles si no se estandarizan (Nomenclatura, Estructura y Manejo de Errores Externos).

### Naming Patterns

**Content Collections (Keystatic & Astro):**
- Usar siempre **plural** para los nombres de directorios y nombres de las colecciones de contenido (ej. `projects`, `posts`).
- Usar **singular** para los esquemas o tipos individuales.

**Code Naming Conventions:**
- **Componentes de Astro:** PascalCase estricto (`VideoCard.astro`, `MasonryGrid.astro`).
- **Props de TypeScript:** La interfaz para las propiedades de un componente siempre debe llamarse `Props` en el archivo `.astro` (ej. `interface Props { title: string }`).

### Structure Patterns

**File Structure Patterns (Lógica Vanilla TS):**
- Mantener los scripts **co-localizados** dentro del archivo `.astro` correspondiente utilizando la etiqueta nativa `<script>`, aprovechando el bundler integrado de Astro.
- Reservar el directorio `src/scripts/` exclusivamente para código o utilidades que se compartan transversalmente en múltiples páginas.

**Styling Rules (Tailwind CSS):**
- Escribir clases utilitarias de Tailwind directamente en el HTML. 
- Evitar terminantemente el uso de la directiva `@apply` dentro de bloques `<style>`, a menos que sea imprescindible para manejar keyframes o animaciones complejas no cubiertas por Tailwind.

### Process Patterns

**Error Handling & Fallback Patterns:**
- **Recursos Externos:** Es obligatorio implementar un **"Fallback Visual"** (skeleton loader de CSS o una caja de color neutro) para todos los componentes visuales que dependan de APIs de terceros (iframes de framerate.tv y medios de Cloudinary). Esto previene que la interfaz de usuario colapse ante tiempos de respuesta lentos.

### Enforcement Guidelines

**All AI Agents MUST:**
- Respetar la nomenclatura plural para colecciones de datos.
- Co-localizar el TypeScript interactivo (Vanilla TS) en los componentes `.astro` usando `<script>`.
- Implementar skeletons/fallbacks visuales para cualquier recurso multimedia externo.

## Project Structure & Boundaries

### Complete Project Directory Structure

```text
ivocorr/
├── README.md
├── package.json
├── astro.config.mjs
├── keystatic.config.ts       # Esquemas de la UI del Admin
├── tailwind.config.mjs
├── tsconfig.json
├── src/
│   ├── content/
│   │   ├── config.ts         # Esquemas de Zod de Astro para validación de datos
│   │   └── projects/         # Archivos Markdown gestionados por Keystatic
│   ├── components/
│   │   ├── MasonryGrid.astro # Grid interactiva (Vanilla TS)
│   │   ├── VideoCard.astro   # Manejador de iframes y hovers (Vanilla TS)
│   │   ├── FallbackImage.astro
│   │   └── layout/
│   │       ├── Header.astro
│   │       └── Footer.astro
│   ├── layouts/
│   │   └── Layout.astro      # Estructura HTML base y View Transitions
│   ├── pages/
│   │   ├── index.astro       # Home (Portafolio)
│   │   ├── [project].astro   # Ruta dinámica para la vista de detalle de cada proyecto
│   │   └── keystatic/        # Rutas exclusivas del CMS
│   │       ├── [slug].astro  # Keystatic Admin UI (React Islands)
│   │       └── api/
│   │           └── keystatic/[...params].ts # Endpoints OAuth/GitHub
│   ├── scripts/
│   │   └── utils.ts          # Utilidades globales Vanilla TS
│   └── styles/
│       └── global.css        # Tailwind directives
└── public/
    └── assets/               # Assets estáticos y estables (favicon, logos)
```

### Architectural Boundaries

**API Boundaries:**
- No hay consumo asíncrono de APIs en el cliente de la aplicación principal. Las llamadas a framerate.tv son `iframes` puros, y los GIFs de Cloudinary son URLs directas en etiquetas `<img/>` o `<video/>`.
- La autenticación y comunicación con GitHub API ocurre estrictamente dentro del "muro" de `src/pages/keystatic/`.

**Component Boundaries:**
- Los componentes (`src/components/`) son agnósticos a la fuente de datos; reciben propiedades (`Props`) que les pasa el componente de página (`src/pages/`) que hizo la consulta a las colecciones.

**Data Boundaries:**
- El acceso a los datos de los proyectos se hace obligatoriamente a través de `getCollection('projects')` de Astro, pasando por el embudo de validación de `src/content/config.ts`. 

### Requirements to Structure Mapping

**Feature Mapping:**
- Requerimiento "Portfolio Grid" -> Aterriza en `src/pages/index.astro`, coordinando `MasonryGrid.astro` y `VideoCard.astro`.
- Requerimiento "CMS Editor Workflow" -> Gobernado por `keystatic.config.ts` y operado dentro de `src/pages/keystatic/`.
- Requerimiento "External Media Interactivity" -> Confinado en `src/components/VideoCard.astro` (contiene la lógica de hover y pre-carga diferida).
