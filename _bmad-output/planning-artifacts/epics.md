---
stepsCompleted: [1, 2]
inputDocuments: ["_bmad-output/planning-artifacts/prd.md", "_bmad-output/planning-artifacts/architecture.md", "_bmad-output/planning-artifacts/ux-design-specification.md"]
---

# ivocorr - Desglose de Épicas

## Resumen

Este documento proporciona el desglose completo de épicas e historias para ivocorr, descomponiendo los requisitos del PRD, el Diseño UX y la Arquitectura en historias implementables.

## Inventario de Requisitos

### Requisitos Funcionales

FR1.1: El Editor puede iniciar sesión en el CMS mediante un proveedor de identidad de terceros (GitHub OAuth).
FR1.2: El Editor puede editar sus detalles de contacto globales y el texto de la sección "About Me" a través del CMS.
FR1.3: El Editor puede crear, editar y eliminar entradas estándar de "Proyecto".
FR1.4: El Editor puede introducir contenido de texto para un Proyecto (Título, Descripción).
FR1.5: El Editor puede subir archivos de imagen estática (WebP/JPG/PNG) como miniaturas de proyecto.
FR1.6: El Editor puede introducir una URL de video de terceros (framerate.tv) como medio principal del proyecto.
FR1.7: El Editor puede introducir una URL de video secundario opcional para la galería de detalles.
FR1.7: El Editor puede subir archivos GIF animados como vista previa interactiva al pasar el ratón.
FR1.8: El CMS debe rechazar archivos subidos que excedan un límite de tamaño predefinido (ej., 15MB) con un mensaje de error claro.
FR2.1: El Visitante puede ver una galería/diseño de los Proyectos disponibles en la página de inicio.
FR2.2: El Visitante puede ver el título, la descripción y el resultado visual del trabajo de cada Proyecto.
FR2.3: El Visitante puede activar la reproducción de movimiento (GIF o Video) interactuando (ej., pasando el ratón) sobre la miniatura estática de un proyecto.
FR2.4: El Visitante puede hacer clic en un Proyecto para ver su página de detalle dedicada.
FR2.5: El Visitante puede ver el video principal de terceros (framerate.tv) incrustado en la página de detalle del Proyecto.
FR2.6: El Visitante puede ver el video secundario opcional incrustado en la página de detalle del Proyecto, integrado en la galería.
FR2.6: El Visitante puede leer la biografía "About Me" del Editor y acceder a la información de contacto para iniciar una conversación.
FR3.1: El Administrador puede activar una reconstrucción estática del sitio cuando se publica o actualiza contenido en el CMS.
FR3.2: El Administrador puede actualizar las dependencias del framework localmente sin alterar el contenido generado por el usuario en producción.

### Requisitos No Funcionales

NFR1: Velocidad de Carga Visual: El First Contentful Paint (FCP) de la cuadrícula de inicio debe ocurrir en menos de 1.5 segundos en una conexión móvil 4G estándar.
NFR2: Entrega de Medios: Todas las imágenes en miniatura estáticas deben entregarse en formatos de próxima generación (WebP/AVIF) a través de un CDN Edge.
NFR3: Interacción de Movimiento: Las animaciones activadas por *hover* (GIF o MP4) deben comenzar a reproducirse en 300ms.
NFR4: Puntuación de Lighthouse: El sitio debe alcanzar una puntuación de rendimiento de Google Lighthouse de 90+ desde el principio.
NFR5: Tiempo de Actividad (Uptime): El frontend estático compilado alojado en Vercel/Netlify debe mantener un tiempo de actividad del 99.9%.
NFR6: Falla Tolerante (Graceful Failure): Si un recurso de terceros no se carga, la UI debe degradarse elegantemente sin romper el diseño.
NFR7: Mantenibilidad: El 100% de los datos del usuario y la estructura del contenido deben estar limpiamente separados de la lógica de los componentes de la interfaz de usuario.

### Requisitos Adicionales

- Plantilla de Inicio: Usar el Keystatic Official Astro Starter (`pnpm create @keystatic@latest`) para la Epic 1 Story 1.
- Arquitectura de Datos: Usar Colecciones de Contenido de Astro con Zod para validación estricta.
- Validación de Esquemas: Regex estricto en Zod para asegurar que los medios solo apunten a cloudinary.com o framerate.tv.
- Abstracción de Medios de Keystatic: Keystatic solo guarda el `public_id` o `id`, no las URLs completas.
- Componente de Interfaz de Administrador: Se debe construir un Componente Custom de Keystatic (en React) para reconstruir la URL de vista previa solo dentro del panel de administración.
- Autenticación: GitHub OAuth configurado a través de Variables de Entorno de Vercel.
- Seguridad: Markdoc debe tener `allowHTML: false` para mitigar XSS.
- Integraciones Externas: Restricciones de Origen/Referrer configuradas en Cloudinary y framerate.tv.
- Interactividad del Frontend: TypeScript Vanilla solo en etiquetas `<script>` de `.astro`; prohibido usar React fuera de `/keystatic`.
- Rendimiento: Carga diferida (`loading="lazy"`) e `IntersectionObserver` requeridos para todos los elementos de la cuadrícula de medios.
- Estrategia de Fallback: Fallback en cascada (framerate.tv -> Cloudinary GIF -> SVG) para medios.
- Diseño: Layout tipo Masonry construido usando CSS Puro (`columns` o `display: grid`), con una sola ejecución ligera de JS permitida solo para reordenamiento horizontal.
- Infraestructura: Desplegado en Vercel con el modo "Branching" de Keystatic. El desarrollo local usa `storage: 'local'`.
- Caché de CDN: Configurar `Cache-Control: public, max-age=31536000, immutable` para recursos de fallback estáticos locales.
- Estructura del Código: Nombres de colecciones en plural, componentes Astro en PascalCase y clases utilitarias de Tailwind directamente en el HTML.
- API de Componentes: La capa de componentes es agnóstica a los datos; las páginas obtienen datos mediante `getCollection` y los pasan como `Props`.

### Requisitos de Diseño UX

UX-DR1: Implementación del Sistema de Temas - Implementar un sistema de color de tema dual (Oscuro/Claro) usando `#000000` (oscuro), `#FFFFFF` (claro) y `#25AC5F` (acento).
UX-DR2: Configuración de Tipografía - Configurar la tipografía global usando Neue Montreal (cuerpo/títulos) y Editorial New (hero H1).
UX-DR3: Componente LottieLoader - Construir `<LottieLoader />` que contenga un SVG en línea y el Lottie Web Player (`animation.json`), escuchando el evento `loadeddata` en el iframe de framerate.tv antes de destruir la instancia de Lottie.
UX-DR4: Componente HeroScrollMorph - Construir `<HeroScrollMorph />` con un `<h1 class="mix-blend-difference">` adhesivo y un `<iframe>` en posición absoluta, mapeando el delta del scroll al CSS `transform: scale()` a través de un listener de scroll pasivo y `requestAnimationFrame`.
UX-DR5: Enrutamiento con View Transitions - Configurar Astro View Transitions para transformar el contenedor de video escalado hacia la cuadrícula de galería cuando la escala alcanza el 100%.
UX-DR6: Componentes ProjectGrid y ProjectThumbnail - Construir `<ProjectGrid />` usando CSS masonry layout y `<ProjectThumbnail />` con `transition:name` como objetivo de la transformación.
UX-DR7: Componente ProjectDetail - Construir `<ProjectDetail />` que muestre el título del Proyecto del Cliente, el reproductor de framerate.tv y campos opcionales de introducción/descripción larga.
UX-DR8: Acción Global de Regreso - Implementar una interacción persistente y minimalista de "Atrás" o "Cerrar [X]" en las páginas de detalle para activar una View Transition inversa.
UX-DR9: Jerarquía de Interacción (Sin Botones Tradicionales) - Implementar estados hover que activen la escala CSS (`scale-105`) en miniaturas y enlaces basados en tipografía con subrayados animados o cambios de color usando `#25AC5F`.
UX-DR10: Buffering de Marca y Estados Vacíos (Empty States) - Implementar fallbacks usando imágenes de póster borrosas o Lottie, y un mensaje de estado vacío tipográfico en Editorial New si Keystatic está vacío.
UX-DR11: Viewport Móvil Responsivo - Implementar `100dvh` para el contenedor Hero y un layout de respaldo móvil de 1 columna para el Masonry Grid.
UX-DR12: Controles de Accesibilidad - Respetar `@media (prefers-reduced-motion: reduce)` para desactivar el scroll-morph y usar desvanecimientos cruzados simples, e implementar contornos `focus-visible:` para usuarios de teclado.

### Mapa de Cobertura de Requisitos Funcionales

FR1.1: Epic 1 - Autenticación a través de GitHub OAuth
FR1.2: Epic 1 - Editar detalles de contacto globales y "About Me"
FR1.3: Epic 1 - Crear, editar y eliminar entradas de "Proyecto"
FR1.4: Epic 1 - Ingresar contenido de texto para un Proyecto
FR1.5: Epic 1 - Subir archivos de imagen estática para miniaturas
FR1.6: Epic 1 - Ingresar URL de video de framerate.tv como medio principal
FR1.7: Epic 1 - Subir archivos GIF animados para galería/hover
FR1.8: Epic 1 - Rechazar archivos de más de 15MB con un error claro
FR2.1: Epic 2 - Ver galería de Proyectos en la página de inicio
FR2.2: Epic 2 - Ver título, descripción y miniatura visual por Proyecto
FR2.3: Epic 2 - Reproducción al pasar el ratón (hover)
FR2.4: Epic 3 - Clic para ver vista de detalle dedicada del Proyecto
FR2.5: Epic 3 - Ver video principal de framerate.tv incrustado en el detalle
FR2.6: Epic 2 - Leer "About Me" y contactos
FR3.1: Epic 4 - Despliegue estático automático en CMS publish
FR3.2: Epic 4 - Actualizar dependencias localmente aislando contenido

## Lista de Épicas

### Epic 1: Plataforma Base y Gestión de Contenido (Editor Experience)
El Editor (Ivan) puede autenticarse de forma segura, gestionar su perfil y administrar el ciclo de vida completo de sus proyectos (crear, editar, subir miniaturas, enlazar videos) a través de una interfaz CMS amigable, sin tocar código.
**FRs covered:** FR1.1, FR1.2, FR1.3, FR1.4, FR1.5, FR1.6, FR1.7, FR1.8.

### Epic 2: Inicio e Inmersión Dinámica (Visitor Experience - Homepage)
El Visitante experimenta un aterrizaje veloz e inmersivo. Disfruta de la firma visual principal (Hero scroll-morph) y puede explorar la cuadrícula de proyectos, interactuando con las miniaturas para ver adelantos de animación sin latencia.
**FRs covered:** FR2.1, FR2.2, FR2.3, FR2.6.

### Epic 3: Exploración Profunda del Proyecto (Visitor Experience - Detail)
El Visitante puede adentrarse en los detalles de un proyecto específico mediante una transición limpia y fluida, ver el video principal a resolución completa y regresar fácilmente al portafolio general.
**FRs covered:** FR2.4, FR2.5.

### Epic 4: Operaciones y Despliegue (Admin Experience)
El Administrador de sistemas asegura que la web siempre esté activa, que cada publicación de contenido compile la web automáticamente en Vercel, y que el framework pueda actualizarse sin romper el contenido del Editor.
**FRs covered:** FR3.1, FR3.2.

## Epic 1: Plataforma Base y Gestión de Contenido (Editor Experience)

El Editor (Ivan) puede autenticarse de forma segura, gestionar su perfil y administrar el ciclo de vida completo de sus proyectos a través de una interfaz CMS amigable, sin tocar código.

### Story 1.1: Inicialización de la Arquitectura Base y Autenticación

**Como** Administrador del Sistema,
**Quiero** inicializar el proyecto usando el Keystatic Astro Starter y configurar la autenticación,
**Para que** el flujo de trabajo básico del CMS y el repositorio estén operativos y seguros.

**Criterios de Aceptación:**

**Dado** un entorno de desarrollo en blanco
**Cuando** el desarrollador ejecuta la inicialización
**Entonces** el Keystatic Official Astro Starter se instala correctamente
**Y** las dependencias básicas están configuradas

**Dado** la necesidad de seguridad
**Cuando** el Editor intenta entrar a `/keystatic`
**Entonces** debe autenticarse usando GitHub OAuth
**Y** las credenciales deben leerse exclusivamente de variables de entorno

### Story 1.2: Configuración del Perfil Global ("About Me")

**Como** Editor,
**Quiero** poder editar mis detalles de contacto y mi biografía en el CMS,
**Para que** los visitantes puedan leer sobre mí e iniciar una conversación de contratación.

**Criterios de Aceptación:**

**Dado** el panel de Keystatic
**Cuando** el Editor navega a la colección Singleton de "Configuración Global"
**Entonces** ve campos para "About Me" y "Contact Info"
**Y** el esquema refleja el diseño de la UI

**Dado** datos guardados en el perfil global
**Cuando** se guarda la configuración
**Entonces** los datos se persisten correctamente usando colecciones de Astro con validación Zod

### Story 1.3: Esquema de Datos para "Proyectos" (CMS Colecciones - Multimedios)

**Como** Editor,
**Quiero** poder crear, editar y borrar proyectos adjuntando múltiples archivos y campos de texto,
**Para que** pueda mantener un portafolio rico y actualizado de forma autónoma.

**Criterios de Aceptación:**

**Dado** el panel de Keystatic
**Cuando** el Editor crea un "Proyecto"
**Entonces** puede ingresar: Título, Descripción, URL de video principal (framerate.tv), URL de video secundario opcional (framerate.tv)

**Dado** la necesidad de galerías
**Cuando** el Editor gestiona medios secundarios
**Entonces** Keystatic proporciona campos de lista/array que permiten subir múltiples imágenes estáticas (WebP/JPG) y múltiples GIFs animados

**Dado** una validación estricta
**Cuando** el Editor ingresa URLs multimedia
**Entonces** el sistema usa Regex en Zod para forzar que solo sean dominios de `cloudinary.com` o `framerate.tv`

**Dado** una restricción de infraestructura
**Cuando** el Editor intenta subir un archivo >15MB
**Entonces** el CMS lo rechaza con un mensaje claro

### Story 1.4: Previsualizador Multimedia Personalizado (Admin UI)

**Como** Editor,
**Quiero** ver una previsualización de mis medios de Cloudinary y framerate.tv dentro del CMS,
**Para que** no esté "ciego" al guardar solo los IDs públicos y pueda validar mi contenido visualmente.

**Criterios de Aceptación:**

**Dado** el campo de URL/ID en el CMS
**Cuando** el Editor ingresa IDs válidos
**Entonces** un Componente Custom de Keystatic (React) muestra la previsualización visual
**Y** la previsualización se renderiza directamente en el panel de administración

## Epic 2: Inicio e Inmersión Dinámica (Visitor Experience - Homepage)

El Visitante experimenta un aterrizaje veloz e inmersivo. Disfruta de la firma visual principal (Hero scroll-morph) y puede explorar la cuadrícula de proyectos, interactuando con las miniaturas para ver adelantos de animación sin latencia.

### Contexto y Especificaciones de la Épica (Epic Context)

#### Objetivo (Goal)
Entregar una experiencia de página de inicio rápida e inmersiva donde los visitantes queden cautivados por una animación hero cinemática controlada por scroll, para luego explorar una cuadrícula tipo masonry de proyectos con vistas previas en movimiento activadas por hover. Esta épica establece la identidad visual de ivocorr (el tema dual, la tipografía y los patrones de interacción principales) y proporciona acceso a la información de contacto y "About Me" de Ivan.

#### Requisitos y Restricciones (Requirements & Constraints)

**Rendimiento:**
- First Contentful Paint (FCP) de la cuadrícula de inicio por debajo de 1.5 segundos en una conexión móvil 4G estándar.
- La reproducción de movimiento activada por hover (GIF/MP4) debe comenzar dentro de los 300 ms del evento hover.
- Puntuación de Lighthouse Performance de 90+.

**Entrega de Medios:**
- Todas las imágenes de miniaturas estáticas se entregarán en formato WebP/AVIF a través de un CDN Edge.
- Estrategia de fallback en cascada para medios: iframe de framerate.tv → Cloudinary GIF → SVG local.
- Uso obligatorio de `IntersectionObserver` y `loading="lazy"` para todos los elementos de la cuadrícula de medios.

**Separación de Contenido:**
- El 100% de los datos y estructura de contenido del usuario deben estar limpiamente separados de la lógica del componente de la UI. Los componentes reciben datos a través de Props; las páginas los obtienen mediante `getCollection`.

**Degradación Graciosa:**
- Si un recurso de terceros (framerate.tv, Cloudinary) no se carga, la interfaz debe degradarse elegantemente sin romper el diseño de la cuadrícula. Se requiere el uso de placeholders visuales (CSS skeletons o cajas de color neutro) para todos los componentes multimedia de origen externo.

**Accesibilidad:**
- Respetar la directiva `@media (prefers-reduced-motion: reduce)` desactivando el scroll-morph del Hero y los hovers en miniaturas, reemplazándolos con transiciones simples de fundido cruzado (cross-fade).
- Bordes `focus-visible:` legibles para la navegación por teclado a través de la cuadrícula de proyectos.

**Dispositivos Móviles:**
- El contenedor del Hero debe usar `100dvh` para prevenir saltos bruscos en navegadores móviles.
- La cuadrícula tipo masonry se colapsará en una única columna en pantallas móviles.

#### Decisiones Técnicas (Technical Decisions)

- **Interactividad del Frontend:** TypeScript Vanilla únicamente, colocado dentro de etiquetas `<script>` en archivos `.astro`. Está prohibido usar React fuera del directorio `/keystatic`. Las animaciones controladas por scroll deben usar el hilo del compositor de manera exclusiva, animando solo propiedades de `transform` y `opacity`.
- **Diseño Masonry:** Maquetación CSS pura (`columns` o `display: grid`). Javascript no debe calcular las alturas ni posiciones absolutas de las columnas. Se permite un único script ligero para el reordenamiento de nodos en el DOM con el fin de mantener un orden cronológico horizontal, delegando el renderizado final a CSS.
- **Capa de Datos:** Las páginas recuperan la información de los proyectos mediante Astro `getCollection('projects')`, validados a través de esquemas de Zod en `src/content/config.ts`. Los componentes serán agnósticos a los datos, consumiéndolos vía props.
- **Convenciones de Componentes:** Componentes `.astro` en PascalCase. Nombres de colecciones en plural. Clases utilitarias de Tailwind aplicadas directamente en el marcado HTML, evitando el uso de `@apply` a menos que sea estrictamente necesario para animaciones complejas o fotogramas clave (keyframes).
- **URLs de Medios Externos:** Esquemas Zod estrictos mediante expresiones regulares para asegurar que los campos multimedia apunten únicamente a los dominios `cloudinary.com` o `framerate.tv`. Keystatic guardará únicamente el `public_id` de Cloudinary o el `id` de video, en lugar de URLs completas. Un componente de campo personalizado en Keystatic (React, de uso exclusivo en administración) se encargará de reconstruir las URLs de vista previa dentro del panel.
- **Seguridad:** Configuración de Markdoc con `allowHTML: false` para mitigar riesgos de XSS. Configuración de restricciones de origen y referer en Cloudinary y framerate.tv para evitar el uso no autorizado de recursos (hotlinking).

#### Patrones de UX y de Interacción (UX & Interaction Patterns)

- **Sistema de Tema Dual:** Colores del tema (Oscuro: fondo `#000000`, texto `#FFFFFF`; Claro: invertido). Color de acento `#25AC5F` para estados interactivos. El tema cargará por defecto la preferencia del sistema operativo (`prefers-color-scheme`), permitiendo el cambio manual a través de un switch en la esquina superior derecha, guardando la selección en `localStorage`.
- **Tipografía:** *Neue Montreal* para textos de cuerpo, títulos de proyectos y etiquetas de la UI. *Editorial New* de uso exclusivo en el H1 principal del Hero.
- **HeroScrollMorph:** La interacción insignia del portafolio. Un elemento `<h1 class="mix-blend-difference">` de tipo fixed se sitúa sobre un `<iframe>` posicionado de manera absoluta (el video de framerate.tv). Un scroll listener pasivo mapea la propiedad `window.scrollY` al CSS `transform: scale()` del iframe mediante `requestAnimationFrame`. El H1 permanece legible en ambos temas gracias a `mix-blend-difference` y una sombra de texto protectora. Al alcanzar una escala del 100%, la página desbloquea el scroll vertical normal y lanza una Astro View Transition que transforma el video hero en la primera miniatura del proyecto.
- **LottieLoader (Carga en Dos Etapas):** Un logotipo SVG en línea se renderiza instantáneamente y luego transiciona a una animación de Lottie (`animation.json`) mientras el iframe de framerate.tv hace buffer. Se escucha el evento `loadeddata` del iframe para desvanecer y destruir la instancia de Lottie.
- **ProjectGrid y ProjectThumbnail:** Estructura de masonry CSS para empaquetar miniaturas de diferentes relaciones de aspecto. El primer `<ProjectThumbnail>` incluye un atributo `transition:name` como destino de la transición visual. Las miniaturas se cargan de forma diferida usando placeholders difuminados o en colores planos.
- **Interactividad en Miniaturas:** Al hacer hover, se aplica una escala CSS `scale-105` y se inicia la reproducción inmediata del GIF configurado en el CMS. No existen botones tradicionales: las miniaturas actúan como los elementos interactivos principales. Enlaces de texto basados en tipografía con subrayados animados o cambios de color usando `#25AC5F` en hover.
- **Ausencia de Menú de Navegación Fijo:** La página de inicio no cuenta con barra de navegación tradicional. Los elementos del menú global (Info, Contacto, etc.) aparecen mediante desvanecimiento solo cuando se completa la experiencia de inmersión inicial. En caso de no haber proyectos en Keystatic, se muestra un mensaje tipográfico elegante en *Editorial New* en lugar de una cuadrícula vacía rota.

#### Dependencias entre Historias (Cross-Story Dependencies)

- **La Story 2.1 es prerrequisito absoluto:** La tipografía, tokens de color en `tailwind.config.mjs` y directivas `@font-face` sientan las bases para el resto de los componentes visuales.
- **La Story 2.2 depende de la Story 2.1:** Los componentes `<HeroScrollMorph />` y `<LottieLoader />` requieren que el sistema de temas y fuentes esté configurado.
- **La Story 2.3 depende de la Story 2.1:** El Masonry Grid necesita los colores del tema dual y la tipografía Neue Montreal.
- **La Story 2.4 depende de las Stories 2.2 y 2.3:** El hover en miniaturas requiere que exista `<ProjectThumbnail />`, y las directivas de accesibilidad (reduced-motion) aplican tanto al HeroScrollMorph como al hover.
- **La Epic 1 debe estar completa:** Toda la carga dinámica consume la API de colecciones de contenido de Astro a través de `getCollection('projects')`, por lo que Keystatic, los esquemas de datos en Zod y el singleton "About Me" deben estar listos.

### Stories

#### Story 2.1: Sistema de Diseño Base y Theme Switcher

**Como** Visitante,
**Quiero** ver un sitio con un diseño premium y la capacidad de alternar entre modo claro y oscuro,
**Para que** tenga una experiencia visual agradable, acorde con mis preferencias y mi entorno.

**Criterios de Aceptación:**

**Dado** la primera visita de un usuario
**Cuando** la aplicación carga
**Entonces** implementa la paleta dual: `#000000` (dark), `#FFFFFF` (light), y `#25AC5F` (accent)
**Y** el tema por defecto se ajusta a la preferencia del sistema operativo del usuario (`prefers-color-scheme`)

**Dado** el deseo de cambiar el tema
**Cuando** el Visitante hace clic en el interruptor (switch) ubicado en la esquina superior derecha
**Entonces** el sitio cambia de inmediato entre el modo claro y oscuro
**Y** la preferencia se guarda localmente (ej. en `localStorage`) para futuras visitas

**Dado** la necesidad de branding
**Cuando** la aplicación renderiza texto
**Entonces** utiliza *Neue Montreal* para el cuerpo/títulos y *Editorial New* para el H1 principal

### Story 2.2: Componente HeroScrollMorph y Lottie Loader

**Como** Visitante,
**Quiero** ser cautivado por una animación inmersiva apenas entre al sitio,
**Para que** me sienta inmediatamente inmerso en la calidad creativa del autor.

**Criterios de Aceptación:**

**Dado** la página de inicio
**Cuando** el usuario hace scroll hacia abajo
**Entonces** un componente `<HeroScrollMorph />` escala un contenedor de video utilizando `requestAnimationFrame` y CSS `transform: scale()` para fluidez (sin saltos)

**Dado** un H1 principal
**Cuando** el video pasa por detrás
**Entonces** el H1 usa `mix-blend-difference` para asegurar contraste en ambos temas

**Dado** la latencia natural de un iframe (framerate.tv)
**Cuando** el sitio se carga
**Entonces** un `<LottieLoader />` enmascara el reproductor hasta que emite el evento `loadeddata`

### Story 2.3: Cuadrícula de Proyectos (Masonry Grid)

**Como** Visitante,
**Quiero** ver una cuadrícula dinámica con todo el trabajo del artista,
**Para que** pueda explorar sus proyectos rápidamente de un solo vistazo.

**Criterios de Aceptación:**

**Dado** la colección de proyectos en Keystatic
**Cuando** el Visitante hace scroll bajo el Hero
**Entonces** se renderiza un `<ProjectGrid />` utilizando layout de tipo *Masonry* en CSS puro (columns/grid)

**Dado** la necesidad de rendimiento
**Cuando** la cuadrícula carga miniaturas
**Entonces** utiliza `<ProjectThumbnail />` con carga diferida (`loading="lazy"`) y un `<FallbackImage />` borroso o en color sólido como placeholder

### Story 2.4: Interactividad de Miniaturas y Accesibilidad Global

**Como** Visitante,
**Quiero** ver un adelanto de los proyectos al pasar el ratón, de forma segura y responsiva,
**Para que** pueda evaluar la animación sin que el movimiento excesivo me afecte si tengo sensibilidad.

**Criterios de Aceptación:**

**Dado** un `<ProjectThumbnail />`
**Cuando** el Visitante hace *hover* sobre él
**Entonces** se escala ligeramente (`scale-105`) y se reproduce inmediatamente el GIF animado configurado en el CMS

**Dado** pantallas pequeñas
**Cuando** el sitio se ve en un móvil
**Entonces** el Hero respeta `100dvh` para evitar saltos por la barra de navegación
**Y** la cuadrícula cambia a una columna simple

**Dado** un usuario con preferencias de accesibilidad
**Cuando** su sistema tiene `prefers-reduced-motion: reduce`
**Entonces** se desactiva el scroll-morph del Hero y los hover de miniaturas caen grácilmente a simples *cross-fades*

### Story 2.5: Navbar y Modales Interactivos

**Como** Visitante,
**Quiero** acceder rápidamente a la información sobre el artista y detalles de contacto a través de un navbar global,
**Para que** pueda ponerme en contacto sin salir de la experiencia visual del portafolio.

**Criterios de Aceptación:**

**Dado** el layout global
**Cuando** el usuario hace clic en "Info" en el navbar
**Entonces** se abre el Modal de Información, siguiendo estrictamente el diseño de `_docs/figma screenshots/info modal & contact form modal.png`

**Dado** el Modal de Información abierto
**Cuando** el usuario hace clic en "Contact"
**Entonces** se abre el Modal de Contacto superpuesto o reemplazando al anterior, según el diseño en Figma

**Dado** cualquier modal abierto
**Cuando** el usuario hace clic en el botón de cierre o presiona ESC
**Entonces** el modal se cierra con una animación elegante

### Story 2.6: Animations and Transitions Refinement

**As** a Visitor,
**I want** transitions and animations to be completely fluid when interacting with the page,
**So that** the experience feels highly professional and polished.

**Acceptance Criteria:**

**GIVEN** the main Hero
**WHEN** the video exits the viewport (scrolling down) and the user scrolls back up
**THEN** the video container recovers its original size smoothly and animatedly

**GIVEN** the Info and Contact modals
**WHEN** they open or close
**THEN** the transition must include fluid CSS animations that improve visual perception and eliminate abrupt jumps

**GIVEN** the homepage grid
**WHEN** the user clicks on a thumbnail
**THEN** the View Transition between the thumbnail and the video on the detail page (`ProjectVideoPlayer`) executes flawlessly, smoothly morphing its size and position

## Epic 3: Exploración Profunda del Proyecto (Visitor Experience - Detail)

El Visitante puede adentrarse en los detalles de un proyecto específico mediante una transición limpia y fluida, ver el video principal a resolución completa y regresar fácilmente al portafolio general.

### Story 3.1: Enrutamiento Dinámico y View Transitions

**Como** Visitante,
**Quiero** hacer clic en un proyecto y navegar hacia su vista de detalle sin que la pantalla parpadee o salte,
**Para que** sienta que estoy en una aplicación moderna (SPA) aunque sea un sitio estático.

**Criterios de Aceptación:**

**Dado** la cuadrícula de inicio
**Cuando** el Visitante hace clic en una miniatura
**Entonces** navega a la ruta dinámica `/[project]`

**Dado** el soporte del navegador
**Cuando** ocurre la navegación
**Entonces** Astro ejecuta una *View Transition* donde la miniatura se transforma (morphs) suavemente hasta convertirse en la cabecera del proyecto

### Story 3.2: Renderizado del Detalle del Proyecto y Reproductor

**Como** Visitante,
**Quiero** ver la obra principal a máxima resolución y leer sobre el concepto,
**Para que** pueda evaluar el trabajo del artista en detalle.

**Criterios de Aceptación:**

**Dado** la página de detalle del proyecto
**Cuando** la página termina de cargar
**Entonces** el componente `<ProjectDetail />` renderiza el iframe de `framerate.tv` correspondiente a ese proyecto

**Dado** contenido descriptivo en el CMS
**Cuando** existen textos introductorios o descripciones largas
**Entonces** se renderizan usando la tipografía *Neue Montreal*

**Dado** un proyecto sin textos opcionales
**Cuando** solo existe el video
**Entonces** el layout se adapta elegantemente mostrando un mensaje tipográfico de "Empty State" o centrando el video

### Story 3.3: Navegación Global de Retorno ("Back")

**Como** Visitante,
**Quiero** poder volver rápidamente a la vista general después de ver un proyecto,
**Para que** pueda seguir explorando el portafolio sin usar los controles del navegador.

**Criterios de Aceptación:**

**Dado** cualquier página de detalle de proyecto
**Cuando** el usuario se encuentra explorando
**Entonces** existe un control persistente de "Atrás" o "Cerrar [X]" en la esquina superior izquierda

**Dado** que el usuario hace clic en el control
**Cuando** navega de vuelta al inicio
**Entonces** ocurre una *View Transition* inversa hacia la cuadrícula

**Dado** el regreso al inicio
**Cuando** la página carga
**Entonces** el navegador retiene la posición exacta del *scroll* donde el usuario se había quedado

## Epic 4: Operaciones y Despliegue (Admin Experience)

El Administrador de sistemas asegura que la web siempre esté activa, que cada publicación de contenido compile la web automáticamente en Vercel, y que el framework pueda actualizarse sin romper el contenido del Editor.

### Story 4.1: Pipeline de Despliegue Estático en Vercel

**Como** Administrador del Sistema,
**Quiero** configurar el despliegue automático en Vercel conectado a nuestro repositorio de GitHub,
**Para que** cada vez que el Editor publique contenido, el sitio estático se reconstruya sin intervención.

**Criterios de Aceptación:**

**Dado** el repositorio en GitHub
**Cuando** el Administrador lo enlaza a un nuevo proyecto en Vercel
**Entonces** las configuraciones de build de Astro se detectan automáticamente

**Dado** el CMS configurado
**Cuando** el Editor pulsa "Publicar" en Keystatic
**Entonces** Vercel detecta el webhook de GitHub y lanza una reconstrucción

### Story 4.2: Optimización de Edge CDN y Caché Local

**Como** Administrador del Sistema,
**Quiero** configurar reglas agresivas de caché para los recursos locales,
**Para que** la entrega de la web sea instantánea globalmente y cumpla con la meta de 90+ en Lighthouse.

**Criterios de Aceptación:**

**Dado** el entorno de producción
**Cuando** se despliega la web
**Entonces** el archivo `vercel.json` o la cabecera de Astro configuran `Cache-Control: public, max-age=31536000, immutable` para la carpeta `/assets` y fuentes

**Dado** los dominios de medios externos
**Cuando** se renderizan en el HTML
**Entonces** Astro inyecta `preconnect` en la cabecera para acelerar el DNS

### Story 4.3: Configuración de Entorno de Desarrollo Desacoplado

**Como** Administrador del Sistema,
**Quiero** separar los datos locales del flujo de producción (API de GitHub) durante el desarrollo local,
**Para que** pueda actualizar dependencias o probar componentes sin consumir la cuota de la API de GitHub ni ensuciar el entorno de producción.

**Criterios de Aceptación:**

**Dado** el entorno de desarrollo local (`pnpm run dev`)
**Cuando** Keystatic arranca
**Entonces** funciona en modo `storage: 'local'`, leyendo y escribiendo directamente en el disco

**Dado** el entorno de Vercel
**Cuando** Keystatic arranca en producción
**Entonces** utiliza `storage: 'github'` y lee los repositorios oficiales

**Dado** una actualización mayor de Astro
**Cuando** el desarrollador actualiza el framework
**Entonces** el contenido Markdown del Editor permanece intacto y aislado en `src/content`
