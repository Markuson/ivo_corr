---
stepsCompleted: ["step-01-init", "step-02-discovery", "step-02b-vision", "step-02c-executive-summary", "step-03-success", "step-04-journeys", "step-05-domain", "step-06-innovation", "step-07-project-type", "step-08-scoping", "step-09-functional", "step-10-nonfunctional", "step-11-polish", "step-12-complete"]
inputDocuments: ["_bmad-output/brainstorming/brainstorming-session-2026-02-20.md"]
workflowType: 'prd'
classification:
  projectType: web_app
  domain: general
  complexity: low
  projectContext: greenfield
---

# Documento de Requisitos del Producto - ivocorr

**Autor:** Marc
**Fecha:** 2026-02-23T21:54:46+01:00

## Resumen Ejecutivo

ivocorr es una plataforma de portafolio personalizada y sin costo, diseñada y construida específicamente para Ivan, un animador de motion graphics freelance. Resuelve la tensión entre su necesidad de una presentación visual rápida con calidad de agencia y la carga financiera continua de los creadores de sitios web por suscripción. Al desacoplar la gestión de contenido del alojamiento tradicional en bases de datos, proporciona un entorno visualmente adaptado y libre de distracciones para que Ivan muestre su trabajo, optimizando al mismo tiempo la experiencia de visualización para clientes potenciales que buscan evaluar sus capacidades creativas y contratar sus servicios.

### Qué Hace Especial a Este Producto

La plataforma ofrece propiedad total y control estético personalizado sin los costos recurrentes de plataformas como Webflow o Adobe Portfolio.

La principal idea arquitectónica es que los portafolios de motion de alto rendimiento no requieren infraestructura de servidor costosa. Al combinar la generación de sitios estáticos (Astro) con codificación de video externa (framerate.tv) y un CMS headless respaldado por Git (Keystatic), la plataforma logra tiempos de carga instantáneos y persistencia segura del contenido con un costo mensual de cero. Además, la interfaz de usuario está hiper-optimizada para el perfil del Cliente Potencial: las miniaturas estáticas se cargan al instante, y los GIFs pesados (a través de Cloudinary) solo se cargan al pasar el cursor, presentando una exhibición fluida e inmersiva de la creatividad de Ivan sin distracciones.

## Clasificación del Proyecto

- **Tipo de Proyecto:** Aplicación Web (Portafolio Estático + CMS Headless)
- **Dominio:** General (Portafolio Creativo)
- **Complejidad:** Baja (Requisitos estándar, altas restricciones de rendimiento multimedia)
- **Contexto del Proyecto:** Greenfield

## Criterios de Éxito

### Éxito del Usuario (El Cliente Potencial / Visitante)
- **Reproducción sin Latencia:** El visitante experimenta una reproducción inmediata y sin fricción del trabajo de motion.
- **Inmersión Creativa:** El visitante se sumerge de inmediato en las capacidades creativas y el estilo visual del artista sin distracciones, motivándolo a contactar para encargos freelance.

### Éxito del Negocio (Ivan / El Cliente)
- **Eliminación de Costos:** Ivan logra un costo operativo mensual de $0 al eliminar los creadores de sitios web por suscripción.
- **Diferenciación Personalizada:** Ivan posee un diseño de portafolio completamente personalizado que se destaca de las plataformas basadas en plantillas, elevando su marca profesional.
- **Gestión sin Fricción:** Ivan puede actualizar su portafolio de forma rápida y segura, sin lidiar con código ni formato complejo de Markdown.

### Éxito Técnico
- **Entrega de Alto Rendimiento:** El sitio web se genera de forma estática, garantizando tiempos de carga casi instantáneos y máxima escalabilidad.
- **Implementación Fiel a Figma:** El código del frontend refleja perfectamente los diseños personalizados de Figma proporcionados durante la fase de UX/UI.

### Resultados Medibles
- La velocidad de carga de página obtiene consistentemente una puntuación de 90+ en Google Lighthouse.
- Ivan publica con éxito su primer contenido de forma independiente a través del panel de administración de Keystatic sin requerir soporte técnico del desarrollador.

## Alcance del Proyecto y Desarrollo por Fases

### Estrategia y Filosofía del MVP
**Enfoque del MVP:** Un "MVP de Experiencia". La prioridad es ofrecer una experiencia visual impecable y premium para el visitante Cliente Potencial, y una experiencia de edición fluida y sin código para Ivan, en lugar de construir funciones complejas de backend.
**Requisitos de Recursos:** 1 Desarrollador Frontend/CMS (Marc) y 1 Diseñador UX/UI (proporcionando archivos Figma).

### Fase 1: Conjunto de Funcionalidades del MVP
**Recorridos de Usuario Soportados:**
- Recorrido 1: Ivan (Añadiendo un proyecto mediante Keystatic)
- Recorrido 2: El Cliente Potencial (Visualizando el portafolio y pasando el cursor para previsualizaciones de motion)
- Recorrido 3: Caso Límite de Ivan (Ser bloqueado al intentar subir archivos >15MB)

**Capacidades Imprescindibles:**
- Frontend generado estáticamente con Astro, fiel a los diseños de Figma.
- Integración del CMS headless Keystatic con OAuth de GitHub.
- Esquema de datos "Proyecto" con campos obligatorios de título/descripción.
- Incrustación nativa de iframe de framerate.tv.
- Almacenamiento basado en Git para GIFs de miniaturas optimizadas.

### Fase 2: Funcionalidades de Crecimiento
- **Pipeline de Medios Externos (Cloudinary):** Migración de activos pesados de GIF/imagen del repositorio Git a Cloudinary para resolver los límites de almacenamiento de Git si la biblioteca de medios crece demasiado.

### Fase 3: Visión / Expansión
- **Expansión de Contenido (Blog):** Añadir un formato de Blog o Caso de Estudio detallado utilizando los campos de documentos de texto enriquecido de Keystatic sin requerir una reconstrucción masiva.

### Estrategia de Mitigación de Riesgos
**Riesgos Técnicos:** Sobrecarga del repositorio Git por GIFs pesados. *Mitigación:* Aplicar límites estrictos de tamaño de archivo (ej., 15MB) en el CMS para la Fase 1, y planificar una migración a Cloudinary para la Fase 2.
**Riesgos de Mercado:** El sitio no logra impresionar a los clientes de agencia conscientes del diseño. *Mitigación:* El frontend será una implementación píxel-perfecto de los diseños de Figma proporcionados, priorizando tiempos de carga instantáneos e interacciones fluidas de hover-play sobre frameworks JS complejos.
**Riesgos de Recursos:** El desarrollador opera como equipo individual. *Mitigación:* Utilizar Astro y Keystatic para eliminar el mantenimiento de infraestructura de backend, asegurando que el desarrollador se enfoque únicamente en la UI del frontend en lugar de la gestión de bases de datos.

## Recorridos de Usuario

### Recorrido 1: Ivan (El Cliente / Editor) - El Camino Feliz
**Situación:** Ivan acaba de terminar un render C4D altamente creativo para una marca importante. Quiere incluirlo en su portafolio *ahora* para mostrar su capacidad artística antes de presentar una propuesta a un nuevo cliente mañana.
**Acción:** Accede al panel de administración del CMS (`/keystatic`) e inicia sesión mediante OAuth de GitHub. Hace clic en "Nuevo Proyecto".
**Clímax:** La interfaz del CMS está perfectamente adaptada a sus necesidades. Pega el enlace del video principal de framerate.tv, arrastra y suelta 3 GIFs en bucle para la galería, escribe una descripción breve y contundente sobre el concepto creativo, y hace clic en "Guardar".
**Resolución:** En 2 minutos, el generador de sitios estáticos reconstruye el sitio. Actualiza su portafolio en vivo y el nuevo proyecto se integra perfectamente en su diseño personalizado definido por los diseños de Figma. Se siente empoderado y en total control de su marca sin tocar nada de código.

### Recorrido 2: El Cliente Potencial (El Visitante Prioritario)
**Situación:** Un director creativo de una agencia necesita un diseñador de motion freelance con una estética específica de alto nivel para una próxima campaña. Recibe un enlace al portafolio de Ivan.
**Acción:** Abre el sitio en su portátil.
**Clímax:** La página se carga instantáneamente. Ve un diseño visual impresionante y personalizado que coincide perfectamente con los diseños de Figma proporcionados. Al interactuar con la disposición de los proyectos, los GIFs o videos de alta calidad se reproducen de forma fluida, mostrando la dinámica del motion.
**Resolución:** Completamente inmerso en la creatividad y calidad del trabajo, e impresionado por la sensación premium del sitio, localiza fácilmente la información de contacto y envía un correo electrónico consultando disponibilidad para su nuevo encargo.

### Recorrido 3: Ivan (Editor) - El Caso Límite (Error de Tamaño de Archivo)
**Situación:** Ivan está apurado por actualizar su portafolio y accidentalmente intenta subir un archivo `.mp4` masivo de 150MB directamente al campo de galería de GIFs a través de Keystatic.
**Acción:** Arrastra el archivo enorme al campo de carga de imágenes.
**Clímax:** Antes de que pueda siquiera pulsar "Guardar", la interfaz de Keystatic rechaza inmediatamente el archivo con un mensaje de error claro y amigable: *"Archivo demasiado grande. Por favor, sube GIFs optimizados de menos de 15MB. Para videos grandes, usa framerate.tv."*
**Resolución:** Se evita que Ivan rompa su repositorio Git o exceda su cuota de LFS. Convierte el archivo, sube el formato correcto y continúa con éxito.

### Recorrido 4: El Desarrollador / Administrador
**Situación:** El portafolio de Ivan ha estado funcionando sin problemas durante un año, pero se publica un parche de seguridad importante para Astro.
**Acción:** El desarrollador obtiene la última versión del repositorio directamente desde GitHub.
**Clímax:** Debido a que el contenido (archivos Markdown/Markdoc) está completamente desacoplado de la lógica del framework Astro, el desarrollador puede actualizar los paquetes NPM y probar la arquitectura principal localmente sin interrumpir el contenido de Ivan ni necesitar descargar un volcado de base de datos desordenado.
**Resolución:** El desarrollador publica la actualización del framework. El sitio se reconstruye, manteniéndose seguro y rápido, todo sin que Ivan sepa que se realizó mantenimiento.

## Requisitos Específicos de la Aplicación Web

### Consideraciones de Arquitectura Técnica
- **Tipo de Arquitectura:** Aplicación Multi-Página (MPA) utilizando el enrutamiento nativo de Astro y Transiciones de Vista para navegaciones fluidas similares a SPA.
- **Matriz de Navegadores:** Solo navegadores modernos (últimas 2 versiones de Chrome, Safari, Firefox, Edge) para aprovechar plenamente el CSS moderno, imágenes WebP y reproducción eficiente de video HTML5 sin polyfills pesados.
- **Objetivos de Rendimiento:** Entrega 100% estática. Sin renderizado del lado del servidor (SSR). Entrega mediante CDN edge para un Tiempo hasta el Primer Byte (TTFB) rápido.

### Consideraciones de Implementación
- **Estrategia SEO:** Implementación SEO de línea base sólida. Enfoque en HTML semántico, metaetiquetas estándar (Open Graph para compartir enlaces) y generación automática de sitemap XML.
- **Accesibilidad (a11y):** Las prácticas web semánticas estándar son suficientes (jerarquía adecuada de encabezados, etiquetas `alt` obligatorias para todas las imágenes en el CMS). No se requiere cumplimiento estricto WCAG AAA, manteniendo el enfoque en la entrega visual pura.
- **Diseño Responsivo:** El diseño personalizado debe adaptarse fluidamente desde dispositivos móviles hasta pantallas de escritorio extra grandes, asegurando que las relaciones de aspecto de los medios (especialmente videos 16:9) se preserven perfectamente en todos los puntos de quiebre, coincidiendo con los diseños de Figma.

## Requisitos Funcionales

### 1. Gestión de Contenido (Ivan / El Editor)
- **RF1.1:** Ivan puede iniciar sesión en el CMS a través de un Proveedor de Identidad de terceros (OAuth de GitHub).
- **RF1.2:** Ivan puede editar sus datos de contacto globales y el texto de la sección "Sobre Mí" a través del CMS.
- **RF1.3:** Ivan puede crear, editar y eliminar entradas estándar de "Proyecto".
- **RF1.4:** Ivan puede introducir contenido de texto para un Proyecto (Título, Descripción).
- **RF1.5:** Ivan puede subir archivos de imagen estática (WebP/JPG/PNG) para usar como miniaturas de proyecto.
- **RF1.6:** Ivan puede introducir una URL de video de terceros (framerate.tv) para usar como medio principal del proyecto.
- **RF1.7:** Ivan puede introducir una URL de video secundario opcional (framerate.tv) para mostrar en la galería de detalles del proyecto.
- **RF1.7:** Ivan puede subir archivos GIF animados para usar como previsualización al pasar el cursor o como medio de galería.
- **RF1.8:** El CMS debe rechazar archivos subidos que excedan un límite de tamaño predefinido (ej., 15MB) con un mensaje de error claro.

### 2. Presentación del Portafolio (El Visitante)
- **RF2.1:** El Visitante puede ver una galería/disposición de los Proyectos disponibles en la página de inicio.
- **RF2.2:** El Visitante puede ver el título, la descripción y el resultado visual del trabajo de cada Proyecto.
- **RF2.3:** El Visitante puede activar la reproducción de motion (GIF o Video) al interactuar con (ej., pasar el cursor sobre) la miniatura estática de un proyecto.
- **RF2.4:** El Visitante puede hacer clic en un Proyecto para ver su página de detalle dedicada.
- **RF2.5:** El Visitante puede ver el video principal de terceros (framerate.tv) incrustado en la página de detalle del Proyecto.
- **RF2.6:** El Visitante puede ver el video secundario opcional incrustado en la página de detalle del Proyecto, mezclado entre las imágenes y GIFs de la galería.
- **RF2.6:** El Visitante puede leer la biografía "Sobre Mí" de Ivan y acceder a su información de contacto para iniciar una conversación de contratación.
- **RF2.7:** El Visitante puede usar un enlace en el Navbar global para abrir un modal de "Info" superpuesto. Este modal y el de contacto deben seguir estrictamente el diseño referenciado en `_docs/figma screenshots/info modal & contact form modal.png`.
- **RF2.8:** Desde el modal de "Info", el Visitante puede acceder a un modal secundario de "Contacto" para iniciar conversaciones de contratación.

### 3. Operaciones del Sistema (El Administrador)
- **RF3.1:** El Administrador puede activar una reconstrucción del sitio estático cuando se publique o actualice contenido en el CMS.
- **RF3.2:** El Administrador puede actualizar las dependencias del framework localmente sin alterar el contenido generado por el usuario en producción.

## Requisitos No Funcionales

### Rendimiento
- **Velocidad de Carga Visual:** El First Contentful Paint (FCP) de la cuadrícula de la página de inicio debe ocurrir en menos de 1.5 segundos en una conexión móvil 4G estándar.
- **Entrega de Medios:** Todas las imágenes de miniaturas estáticas deben entregarse en formatos de última generación (WebP/AVIF) a través de una CDN edge.
- **Interacción de Motion:** Las animaciones activadas al pasar el cursor (GIF o MP4) deben comenzar la reproducción en menos de 300ms del evento hover del usuario para garantizar una sensación premium y táctil.
- **Puntuación Lighthouse:** El sitio debe alcanzar una puntuación de rendimiento de Google Lighthouse de 90+ directamente.

### Fiabilidad
- **Tiempo de Actividad:** El frontend compilado estáticamente alojado en Vercel/Netlify debe mantener un 99.9% de tiempo de actividad.
- **Degradación Controlada:** Si un recurso de terceros (ej., incrustación de framerate.tv) no se carga, la UI debe degradarse de forma controlada sin romper el resto del diseño de la página.

### Mantenibilidad
- **Contenido Desacoplado:** El 100% de los datos y la estructura de contenido del usuario deben estar claramente separados de la lógica de los componentes de UI, permitiendo que el frontend de Astro se reescriba completamente en el futuro sin migración de datos.
