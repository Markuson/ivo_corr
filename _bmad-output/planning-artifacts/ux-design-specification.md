---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
lastStep: 14
inputDocuments: ["_bmad-output/planning-artifacts/prd.md", "_bmad-output/project-context.md", "docs/colors.json", "docs/animation.json", "docs/figma screenshots/*", "docs/fonts/*"]
---

# Especificación de Diseño UX ivocorr

**Autor:** Marc
**Fecha:** 2026-05-11

---

<!-- El contenido de diseño UX se agregará secuencialmente a través de los pasos colaborativos del flujo de trabajo -->

## Resumen Ejecutivo

### Visión del Proyecto
ivocorr es un sitio web de portafolio a medida y de costo cero, construido específicamente para Ivan, un diseñador de *motion graphics* freelance de alto calibre. El sitio ofrece una experiencia visual impecable y premium para sus clientes potenciales, priorizando tiempos de carga instantáneos e interacciones de movimiento inmersivas por encima de interfaces complejas. Basado en los diseños de Figma proporcionados, la firma visual principal consiste en una pantalla de inicio altamente dinámica que presenta un H1 estático detrás de un marco de video activado por desplazamiento (*scroll*) que se expande suavemente para llenar la pantalla, haciendo una transición limpia hacia una galería de proyectos.

### Usuarios Objetivo
- **El Cliente Potencial (Visitante Principal):** Directores creativos de agencias y reclutadores que evalúan las capacidades creativas de Ivan. A menudo hacen clic en su enlace a través de una aplicación móvil (como LinkedIn). Esperan reproducción instantánea, una sensación premium a medida y cero fricción para encontrar su información de contacto. Son muy sensibles al "scroll-jacking" o a las animaciones con lag.
- **Ivan (El Editor):** Ivan necesita subir rápidamente su trabajo de motion (enlaces de framerate.tv y GIFs) sin tener que lidiar con código, manteniendo un costo mensual de alojamiento de $0 y teniendo control total sobre su estética visual a medida.

### Desafíos Clave de Diseño
- **Rendimiento Dinámico del Scroll y Cuellos de Botella de la CPU:** La expansión del iframe del video no debe congelar el hilo principal (*main thread*). Debemos usar *event listeners* de scroll pasivos mapeados a propiedades CSS aceleradas por hardware como `transform: scale()`. Además, la ejecución pesada de JavaScript—como analizar el Lottie de 319KB `animation.json`—debe posponerse o moverse a un Web Worker para evitar picos de CPU que arruinarían el scroll fluido a 60fps.
- **Estabilidad del Viewport Móvil:** Para evitar saltos violentos de diseño en iOS Safari cuando la barra de direcciones se reduce/crece, la sección *hero* debe utilizar estrictamente `100dvh` (altura de viewport dinámica). Si el escalado al hacer scroll resulta demasiado inestable en móviles, nos degradaremos elegantemente a un video estático en reproducción automática o paralaje por giroscopio.
- **Tiempo de Carga de la Primera Impresión (Carga en Dos Etapas):** Para evitar que el sitio se quede colgado, la pantalla de inicio debe implementar un marcador de posición de carga instantánea. Usaremos un logotipo SVG estático en línea al instante en la carga, que luego cambia a la animación de Lottie mientras el pesado video de framerate.tv se carga en segundo plano (buffer).
- **Transiciones de Vista con Estado (Stateful View Transitions):** Aunque la API View Transitions de Astro impulsará el cambio fluido (*morph*) del video *hero* expandido hacia la miniatura de la galería, esta transición debe ser consciente del estado. Debe manejar elegantemente la navegación del navegador hacia adelante/atrás sin romper la línea de tiempo visual o el enrutamiento de la URL.
- **Abstracción del CMS:** Garantizar que la compleja lógica de scroll del frontend esté completamente abstraída del CMS; Ivan solo debería necesitar proporcionar un ID de video en Keystatic.

### Oportunidades de Diseño
- **Transición de Vista Hero a Galería (El Morph):** A medida que el video *hero* alcanza la expansión completa, se aprovecha la API nativa de View Transitions de Astro para fusionar o encoger sin problemas el video de pantalla completa directamente a la primera miniatura de proyecto de la cuadrícula de la galería. Esto conecta la pantalla de inicio y la galería sin saltos visuales en el diseño.
- **Carga de Marca (Integración con Lottie):** Utilizar la animación Lottie personalizada (`animation.json`) como un estado de carga con la marca mientras el pesado iframe de framerate.tv hace buffer, convirtiendo un retraso en un momento de marca premium.
- **Mezcla Inmersiva con Salvaguardas de Contraste:** Aplicar `mix-blend-mode` de CSS al texto H1 estático para que, a medida que el video en expansión se superponga, el texto interactúe con los píxeles del video. Para tener en cuenta el brillo impredecible del video, esto se combinará con una salvaguarda de contraste dinámica (como un sutil `text-shadow`) para garantizar la legibilidad.
- **Inmersión Libre de Distracciones:** Eliminar la barra de navegación tradicional en la pantalla de inicio. La interfaz de usuario (y la sugerencia de hacer scroll) deben desaparecer por completo a medida que el video se expande al 100% de ancho, forzando un enfoque total en el trabajo de Ivan antes de hacer la transición a la galería de proyectos.

## Experiencia Principal del Usuario

### La Experiencia Definitoria
La experiencia que define a ivocorr es la "inmersión visual ininterrumpida". Para el cliente potencial, la acción principal es simplemente desplazarse (*scrolling*)—donde un solo gesto de scroll suave orquesta la expansión de trabajos de motion de alta gama, desvaneciendo las distracciones de la interfaz y fusionando sin problemas el video *hero* en una galería de proyectos interactiva. Para Ivan (el editor), la acción central es publicar sin fricción: pegar una URL de framerate.tv en Keystatic y lograr instantáneamente un diseño a medida sin tocar código.

### Estrategia de Plataforma
- **Objetivo:** Navegadores web modernos de escritorio y móviles (últimas 2 versiones).
- **Capacidades:** Gran dependencia de API nativas modernas que incluyen CSS `mix-blend-mode`, `100dvh` para la estabilidad del viewport móvil, `IntersectionObserver` para desencadenantes de scroll y la API View Transitions para la transformación de layouts.
- **Restricciones:** La plataforma debe degradarse con elegancia. Si las View Transitions no son compatibles, retrocede a fundidos cruzados de opacidad. Si el escalado por scroll en el móvil es entrecortado, retrocede a paralaje por giroscopio o reproducción automática estática.

### Interacciones Sin Esfuerzo
- **La Expansión por Scroll:** La expansión del video *hero* debe estar perfectamente vinculada al comportamiento de scroll nativo del usuario. Nunca debe "secuestrar" el scroll (*scroll-jack*) o la física de la rueda del mouse, asegurando que la interacción se sienta nativa y sin esfuerzo.
- **El Morph Mágico:** La transición desde el enorme video *hero* hacia la cuadrícula de proyectos debería sentirse completamente mágica, requiriendo cero clics—sólo un desplazamiento continuo.
- **Espera de Marca:** El proceso de carga en dos etapas (SVG a Lottie) asegura que el usuario nunca experimente un estado "roto" y frustrante mientras espera los recursos pesados multimedia.

### Momentos Críticos de Éxito
- **El Momento "Ajá" (Visitante):** El milisegundo exacto en que el video *hero* a pantalla completa se transforma perfectamente en una miniatura de la galería sin recargar la página. Este es el momento en que el director creativo reconoce que está viendo un trabajo de élite.
- **El Momento "Alivio" (Ivan):** La primera vez que Ivan arrastra un recurso al CMS Keystatic, le da a publicar, y ve que su portafolio se actualiza al instante a la perfección sin tener que ajustar ningún CSS o coordenadas de escala.

### Principios de la Experiencia
1. **El Rendimiento es la Estética:** En el diseño motion, el tartamudeo visual es mortal. Un frame perdido arruina la sensación premium. La interacción a 60fps es nuestra mayor prioridad estética.
2. **Sólo Hilo Compositor:** Todas las animaciones vinculadas al scroll deben basarse exclusivamente en propiedades CSS aceleradas por hardware (`transform`, `opacity`). Nunca animamos propiedades de diseño (`width`, `height`) en el hilo principal.
3. **Degradación Elegante:** La magia visual avanzada (como el Morph) es una mejora, no una dependencia. El sitio debe seguir siendo impresionante incluso en navegadores que carecen de API de vanguardia.
4. **Abstracción del Editor:** El CMS nunca debe pedirle al artista que piense en código. La compleja lógica del frontend está completamente aislada de la entrada de contenido.

## Respuesta Emocional Deseada

### Objetivos Emocionales Principales
- **El Visitante (Cliente Potencial):** Debería sentirse **hipnotizado**, **impresionado** y **confiado**. El portafolio no debería sentirse como un contenedor para el trabajo; debería sentirse como una extensión de las capacidades de motion de alta gama de Ivan. Deben irse con la certeza de que Ivan opera en un nivel premium.
- **El Editor (Ivan):** Debería sentirse **orgulloso**, **empoderado** y **aliviado**. Orgulloso de compartir la URL con agencias de primer nivel, empoderado por el diseño a medida y aliviado de que mantenerlo no requiera pelear con código o constructores visuales de diseño.

### Mapeo del Viaje Emocional
1. **Descubrimiento Inicial (La Carga):** El visitante se siente *intrigado* por la animación Lottie personalizada, pasando instantáneamente de un clic web estándar a una experiencia cinematográfica de marca.
2. **La Acción Principal (El Scroll):** A medida que el visitante se desplaza y el video se expande sin problemas, siente una sensación de *asombro* e *inmersión*. El desvanecimiento de la interfaz de usuario fuerza un sentimiento de enfoque profundo en el arte.
3. **La Transición a la Galería (El Morph):** A medida que el hero se transforma en la galería de proyectos, el visitante siente *deleite* por la fluidez inesperada, reforzando la confianza en el pulido técnico y creativo de Ivan.
4. **El Viaje del Editor (Publicación):** Ivan experimenta *alivio* cuando suelta un enlace de framerate.tv en Keystatic y el sitio maneja toda la compleja lógica de scroll y transformación automáticamente.

### Micro-Emociones
- **Confianza vs. Escepticismo:** La integración impecable de la tipografía personalizada (`fonts/`) y la paleta de colores (`colors.json`) genera confianza inmediata. Cualquier lag o salto en el diseño generaría escepticismo instantáneo sobre la atención al detalle de Ivan.
- **Claridad vs. Ansiedad:** Una experiencia de scroll personalizada a veces puede causar "ansiedad de navegación" (por ejemplo, "¿Estoy atrapado aquí?"). La animación a medida que sugiere hacer scroll en la parte inferior de la pantalla de inicio transforma esta ansiedad en una claridad segura.

### Implicaciones de Diseño
- **Para evocar Asombro:** Debemos proteger ferozmente la tasa de fotogramas de 60 fps. La magia de la expansión del video depende por completo del fluido CSS en el hilo del compositor y de las View Transitions de Astro.
- **Para evocar Confianza:** La tipografía estática del H1 y las interacciones `mix-blend-mode` deben ser perfectas en los píxeles y muy legibles. Los clientes premium juzgan el fotograma con precisión.
- **Para evocar Alivio (para Ivan):** La interfaz del CMS Keystatic debe simplificarse agresivamente, ocultando todas las complejidades del frontend.

### Principios de Diseño Emocional
1. **La Interfaz Debe Ceder Ante el Arte:** La UI nunca debe competir con el trabajo motion de Ivan. Debe existir para enmarcarlo maravillosamente y luego apartarse del camino.
2. **Confianza a Través del Rendimiento:** La velocidad y la suavidad son vectores emocionales. Un sitio rápido y fluido comunica una alta competencia.
3. **Navegación Sin Ansiedad:** Incluso cuando se emplean interacciones de scroll personalizadas, el usuario siempre debe sentirse completamente en control de la línea de tiempo.

## Análisis e Inspiración de Patrones UX

### Análisis de Productos Inspiradores
Basado en los diseños de Figma, la estrategia de UX se basa en gran medida en el nivel superior de experiencias digitales:
- **Páginas de Productos de Apple:** Maestros de la interacción "scroll-to-explore" (desplazarse para explorar), donde la rueda de desplazamiento del usuario controla la línea de tiempo de una revelación de producto cinematográfica en lugar de simplemente moverse hacia abajo en una página.
- **Portafolios de Estudios de Alta Gama (Nivel Awwwards):** Estos sitios dan prioridad a los medios masivos e inmersivos sobre la UI estándar, ocultando la navegación hasta que es absolutamente necesario.
- **Aplicaciones Móviles Nativas Premium:** Aplicaciones que utilizan transiciones de transformación (morphing) fluidas e ininterrumpidas (como iOS al abrir una aplicación desde la pantalla de inicio) en lugar de recargas completas de la página.

### Patrones UX Transferibles
**Patrones de Interacción:**
- **Interpolación Vinculada al Scroll:** Vincular la escala del video de framerate.tv directamente al progreso del desplazamiento, brindando al usuario una conexión física y táctil con la interfaz.
- **Morphing Estilo Nativo:** Usar la API View Transitions para imitar las transiciones espaciales fluidas y continuas que se encuentran en las aplicaciones nativas de iOS/Android al pasar del video hero a la galería.

**Patrones Visuales:**
- **Micro-Interacciones de Marca:** Usar el archivo Lottie `animation.json` para convertir una frustrante necesidad técnica (el buffer) en un agradable momento de marca.
- **Capas Cinematográficas:** Usar `mix-blend-mode` en el texto H1 estático para crear una sensación de espacio físico profundo entre la tipografía y el video en movimiento detrás de ella.

### Anti-Patrones a Evitar
- **Scroll-Jacking:** Debemos evitar en absoluto secuestrar la física real de la rueda del mouse o del trackpad del usuario. El desplazamiento debe seguir siendo nativo, simplemente *escuchando* la posición para impulsar la escala del video.
- **Destello de Contenido No Estilizado (FOUC) / Carga en Blanco:** Un cuadro negro de 1 segundo mientras se carga framerate.tv arruinará instantáneamente la ilusión premium. Debemos evitar los estados de carga inactivos (muertos).
- **Exceso de Navegación:** Los encabezados pegajosos (sticky) tradicionales o los menús de hamburguesa complejos romperán la inmersión. En su lugar, se requiere un Navbar ultra-minimalista que contenga exclusivamente el enlace "Info". Al hacer clic, se abre un `<InfoModal />` que incluye el disparador para el `<ContactModal />`. El diseño y la interacción de estos modales deben ser píxel-perfecto según el diseño en `_docs/figma screenshots/info modal & contact form modal.png`.

### Estrategia de Inspiración de Diseño
**Qué Adoptar:**
- Interacciones de scroll aceleradas por hardware y View Transitions nativas para lograr una fluidez tipo "app" en la web.
**Qué Adaptar:**
- Adaptar los patrones de carga de las aplicaciones nativas utilizando la animación Lottie personalizada de Ivan como un estado de buffer con propósito.
**Qué Evitar:**
- Cálculos pesados del diseño (*layout*) impulsados por JavaScript (que causan saltos o jank) y las recargas estándar y aburridas de múltiples páginas.

## Fundación del Sistema de Diseño

### Elección del Sistema de Diseño
**Sistema de Diseño Personalizado (Base en Tailwind CSS)**
Construiremos un sistema de diseño completamente a medida desde cero, utilizando Tailwind CSS estrictamente como un motor de tokens utilitarios en lugar de una biblioteca de componentes preconstruida.

### Justificación de la Selección
1. **Restricción de Framework Zero-JS:** El proyecto prohíbe explícitamente el código de frameworks en el lado del cliente (no hay React/Vue en el cliente) para maximizar el rendimiento. Los sistemas de diseño más establecidos (MUI, Chakra, Ant Design) dependen en gran medida de React para su interactividad. Un enfoque personalizado en Vanilla JS es obligatorio.
2. **Identidad Visual a Medida:** El diseño Figma de Ivan tiene muchas opiniones y está diseñado para su marca específica. Intentar forzar un sistema con temas (themes) para que coincida con un diseño hiper-personalizado y cinematográfico impulsado por el scroll resultaría en luchar contra el framework en lugar de construir el producto.
3. **Integración de Tokens:** Ya tenemos tokens de diseño estrictos proporcionados (`colors.json` y el directorio `fonts/`). Una configuración de Tailwind personalizada nos permite mapear estos tokens exactos directamente en las clases de utilidad sin sobrecarga.

### Enfoque de Implementación
- **Arquitectura CSS:** Usaremos Tailwind CSS para generar clases de utilidad basadas en el JSON proporcionado y los archivos de fuentes.
- **Diseño (Layout):** Confiaremos en CSS moderno (Grid, Flexbox y CSS Columns) para el diseño del portafolio en mampostería (masonry), evitando por completo JavaScript para cálculos estructurales.
- **Interactividad:** Todos los componentes interactivos (hovers, efectos de escala) se construirán usando Vanilla TypeScript y transiciones CSS aceleradas por hardware de forma nativa dentro de los componentes `.astro`.

### Estrategia de Personalización
- **Ingesta de Tokens:** El primer paso del desarrollo será actualizar `tailwind.config.mjs` para que refleje perfectamente el `colors.json` y configure las reglas locales `@font-face` para los recursos en la carpeta `fonts/`.
- **Estrategia de Componentes:** Construiremos un conjunto muy enfocado y mínimo de componentes reutilizables `.astro` (p. ej., `<ProjectThumbnail />`, `<HeroVideo />`) en lugar de un kit de interfaz de usuario masivo e hinchado.

## Mecánica de la Experiencia Definitoria

### Experiencia Definitoria (El Scroll-Morph)
La única interacción que define a ivocorr es el "Scroll-Morph" (Transformación por Desplazamiento). Es la secuencia ininterrumpida donde el gesto inicial de desplazamiento de un usuario impulsa la expansión cinematográfica de un video de fondo sobre un H1 estático, que luego se transforma perfectamente en la primera miniatura de proyecto de la galería. Si clavamos esta interacción, el usuario se convencerá al instante de las capacidades de alta gama de Ivan.

### Modelo Mental del Usuario
- **Expectativas Actuales:** Los usuarios esperan que su rueda de desplazamiento o su deslizamiento mueva la página hacia abajo verticalmente, revelando contenido nuevo debajo del *fold*.
- **El Cambio:** En ivocorr, el gesto inicial de desplazamiento no mueve la página; friega (*scrub*) una línea de tiempo. Actúa como un control de zoom físico para el video.
- **El Riesgo:** Si el fregado con el scroll se siente pegajoso, con lag o poco natural, el usuario sentirá que su navegador está roto en lugar de sentirse inmerso.

### Criterios de Éxito
- **Latencia Cero:** La escala del video debe actualizarse perfectamente en sincronía con el gesto físico del scroll del usuario a 60 fps, con cero retraso perceptible.
- **El Traspaso sin Problemas:** La transición del video hero "ampliado" a la miniatura de la galería debe ocurrir sin un salto en el diseño (layout) o un destello en blanco. Debe sentirse como un movimiento espacial continuo.
- **Claridad Inmediata:** El usuario debe comprender al instante que hacer scroll impulsa la escala, requiriendo cero pensamiento consciente.

### Patrones UX Novedosos
- **Adaptación Web a la Física Nativa:** El Scroll-Morph está altamente establecido en los sistemas operativos móviles nativos (por ejemplo, al abrir una carpeta de aplicaciones en iOS), pero es un **Patrón Novedoso** para un navegador web estándar.
- **Enseñando el Patrón:** Debido a que rompe las expectativas estándar del scroll en la web, usaremos la animación a medida que sugiere el scroll en la parte inferior de la pantalla de inicio como una "funcionalidad" (affordance) intuitiva para enseñar al usuario que el scroll desencadenará una interacción en el eje Z en lugar de un movimiento de página en el eje Y.

### Mecánica de la Experiencia (Flujo Paso a Paso)
1. **Iniciación:** El usuario aterriza en la pantalla de inicio. El logo de Lottie se resuelve, y una sutil y pulsante animación de sugerencia de scroll en la parte inferior invita a la interacción.
2. **Interacción (El Fregado/Scrub):** El usuario se desplaza hacia abajo. La página no se desplaza verticalmente. En cambio, un detector de eventos pasivo (*passive event listener*) vincula el delta del desplazamiento a una propiedad CSS `transform: scale()` en el contenedor de video.
3. **Retroalimentación (La Mezcla):** A medida que el video se amplía, se superpone al texto H1 estático. Gracias a `mix-blend-mode` y a las sombras de texto dinámicas, el texto reacciona visualmente a los píxeles del video, proporcionando una retroalimentación rica y táctil.
4. **Finalización (El Morph):** Una vez que el video alcanza el 100% de la escala de la ventana gráfica (viewport), el detector de desplazamiento desbloquea el eje Y, y la API View Transitions de Astro atrapa el contenedor del video, transformándolo hacia abajo a su posición como la primera miniatura en la cuadrícula de la galería de proyectos.

## Fundación del Diseño Visual

### Sistema de Color
Estamos implementando un sistema de color de tema dual, ultra-minimalista y de alto contraste, basado en el `colors.json` proporcionado. El extremo minimalismo asegura que la interfaz nunca compita con los colores vibrantes de los videos de diseño motion de Ivan, sin importar si el usuario prefiere el modo claro o el oscuro.

**Modo Oscuro (Predeterminado/Preferencia del Sistema):**
- **Fondo Principal:** `#000000` (`dark`). Proporciona el máximo contraste para el contenido de video y crea un entorno de visualización cinematográfico.
- **Primer Plano Principal:** `#FFFFFF` (`light`). Utilizado para el H1 estático, tipografía y líneas estructurales.

**Modo Claro:**
- **Fondo Principal:** `#FFFFFF` (`light`). Crea una estética de galería limpia y aireada.
- **Primer Plano Principal:** `#000000` (`dark`). Invierte la tipografía para una legibilidad perfecta en el lienzo claro.

**Acento Universal:**
- **Acento Interactivo (`accent`):** `#25AC5F` (Verde Nítido). Se mantiene consistente en ambos temas. Se usa con moderación para estados interactivos, retroalimentación al pasar el cursor (hover), y la animación de carga de Lottie para llamar la atención.

### Sistema Tipográfico
El sistema de tipografía se basa en las fuentes personalizadas proporcionadas para lograr una estética editorial a medida.
- **Tipografía Principal (Sans-Serif):** *Neue Montreal*. Una fuente sans-serif premium y geométrica que se utilizará para el texto principal (body), los títulos de los proyectos, las etiquetas de la interfaz de usuario y los metadatos técnicos. Proporciona legibilidad moderna.
- **Tipografía de Exhibición (Serif):** *Editorial New*. Una elegante serif de alto contraste que se utilizará de forma selectiva para el enorme H1 heroico y acentos estilísticos. Proporciona la sensación de "estudio de alta gama".
- **Estrategia Tipográfica:** El enorme H1 (Editorial New) actuará casi como un elemento gráfico detrás del video hero. El resto del sitio dependerá de una composición tipográfica ajustada y disciplinada usando Neue Montreal.

### Espaciado y Base del Diseño (Layout)
- **La Cuadrícula de Mampostería (Masonry Grid):** La galería de proyectos utilizará un diseño de mampostería CSS de varias columnas o CSS Grid. Esto permite que diferentes relaciones de aspecto de video (16:9, 4:3, 9:16) se empaqueten firmemente sin espacios negativos incómodos.
- **Espaciado Fluido (Unidades de Viewport):** Para mantener las proporciones precisas del diseño de Figma en cualquier tamaño de pantalla, el espaciado estructural (padding, márgenes, gap) utilizará en gran medida unidades relativas a la ventana gráfica (`vw`, `vh`) en lugar de píxeles fijos.
- **El Principio del "Espacio para Respirar":** La interfaz de usuario contará con márgenes enormes en computadoras de escritorio para enmarcar el contenido como si fuera la pared de una galería, colapsando elegantemente en diseños más ajustados, de borde a borde (*full-bleed*) en dispositivos móviles.

### Consideraciones de Accesibilidad
- **Relaciones de Contraste Sensibles al Tema:** Tanto el modo claro como el oscuro proporcionan intrínsecamente la máxima relación de contraste posible (21:1) entre los tokens negros puros y blancos, superando con creces los estándares WCAG AAA.
- **La Guardia de Contraste `mix-blend-mode`:** Debido a que el H1 estará superpuesto con el video en expansión, implementaremos un `text-shadow` de CSS o un sutil degradado detrás del texto para garantizar que siga siendo legible incluso si un video brillante se expande sobre él en cualquiera de los temas.
- **Sensibilidades al Movimiento:** Debido a que el sitio depende en gran medida del movimiento y el escalado vinculados al scroll, respetaremos la consulta de medios CSS `prefers-reduced-motion`, degradando con gracia la experiencia a elementos estáticos o simples fundidos cruzados para usuarios con trastornos vestibulares.

## Decisión de la Dirección de Diseño

### Direcciones de Diseño Exploradas
La dirección de diseño fue predeterminada antes de esta fase por un diseñador de UX dedicado. La exploración se centró por completo en analizar las capturas de pantalla de Figma proporcionadas (`docs/figma screenshots/`) en lugar de generar conceptos visuales alternativos.

### Dirección Elegida
La fuente absoluta de la verdad es el diseño de Figma proporcionado. El diseño presenta un enorme H1 centrado en Editorial New superpuesto por un video de framerate.tv que se expande con el scroll, y que transiciona sin problemas a una galería de proyectos de estilo mampostería (masonry) usando tipografía Neue Montreal.

### Justificación del Diseño
Esta dirección fue elegida por el cliente y su diseñador de UX porque equilibra a la perfección la necesidad de una primera impresión cinematográfica premium con el requisito funcional de mostrar trabajos de diseño de motion de alta gama sin distracciones en la interfaz de usuario.

### Enfoque de Implementación
Construiremos una recreación 1 a 1 de las capturas de pantalla de Figma con precisión de píxeles utilizando Astro, Tailwind CSS (configurado exactamente con los tokens de `colors.json` y `fonts/`) y TypeScript puro (Vanilla). Daremos prioridad al espaciado exacto, la escala tipográfica y el diseño estructural definido en esos activos estáticos para garantizar que la ejecución del desarrollador respete la intención del diseñador.

## Flujos del Viaje del Usuario (User Journeys)

### Viaje 1: El Flujo de Descubrimiento del Cliente
Este es el camino crítico para un director creativo o reclutador que evalúa a Ivan. El objetivo es una inmersión ininterrumpida, pasando de una carga inicial a una exploración profunda de la galería sin sentirse nunca perdido.

```mermaid
graph TD
    A[Aterriza en ivocorr.com] --> B{¿Video en Buffer?}
    B -- No --> C[Logo SVG Instantáneo y Animación Lottie de Carga]
    C --> B
    B -- Sí --> D[Video Hero Reproducción Automática detrás de H1]
    D --> E[Usuario hace Scroll hacia abajo]
    E --> F[Scroll-Morph: El video se escala al 100%]
    F --> G[View Transition: Se transforma en Cuadrícula de Galería]
    G --> H[Usuario navega por la Galería Masonry]
    H --> I[Usuario Encuentra Info de Contacto]
    I --> J((Conversión: Contrata a Ivan))
    
    style C fill:#25AC5F,stroke:#000,color:#fff
    style F fill:#000,stroke:#25AC5F,color:#fff,stroke-width:2px
    style G fill:#000,stroke:#25AC5F,color:#fff,stroke-width:2px
```

### Viaje 2: El Flujo de Publicación y Curaduría del Editor
Este flujo traza la experiencia de Ivan al actualizar su portafolio. El objetivo es la absoluta simplicidad, asegurando que el CMS refleje perfectamente los bloques de texto específicos definidos en la pantalla de "detalle del proyecto" de Figma, al mismo tiempo que le otorga control de arrastrar y soltar sobre la curaduría.

```mermaid
graph TD
    A[Ivan inicia sesión en /keystatic] --> B[Navega a Proyectos]
    B --> C[Introduce Obligatorios: Título 'Cliente - Proyecto' y URL framerate.tv]
    C --> D[Introduce Opcionales: Texto Intro y Descripción Larga]
    D --> E[Navega a 'Configuración de Página de Inicio']
    E --> F[Arrastra Proyecto a un orden específico]
    F --> G[El sistema asigna el ítem #1 como Video Hero]
    G --> H[Hace clic en Publicar]
    H --> I[El sitio estático se reconstruye automáticamente]
    
    style E fill:#25AC5F,stroke:#000,color:#fff
    style G fill:#000,stroke:#25AC5F,color:#fff,stroke-width:2px
```

### Patrones de los Viajes
**Patrones de Navegación:**
- **Progresión Lineal:** La pantalla de inicio utiliza un flujo lineal forzado (Carga -> Hero -> Expansión por Scroll -> Galería). No hay caminos ramificados hasta que el usuario llega a la cuadrícula de la galería, lo que asegura que todos los usuarios experimenten la introducción premium.
- **Cromo Oculto (Hidden Chrome):** Los elementos de navegación (como la información de contacto) se desvanecen solo después de que se completa la experiencia visual central, evitando clics prematuros que omiten la exhibición del diseño motion.

**Patrones de Decisión:**
- **Incorporación de Cero Opciones:** El visitante no tiene que elegir dónde hacer clic; su instinto natural de hacer scroll toma la decisión por ellos.
- **Curaduría de Arrastrar y Soltar:** Ivan cura su portafolio visualmente. Al ordenar una sola lista en el CMS, dicta simultáneamente el diseño de la galería y selecciona el video principal (hero), lo que hace que la decisión de curaduría sea muy intuitiva.

### Principios de Optimización de Flujo
1. **La Optimización de "Carga en Dos Etapas":** Optimizamos para el peor de los casos (una red móvil lenta). Al mostrar instantáneamente el logotipo SVG y la animación Lottie, ganamos valiosos segundos para que el pesado iframe de framerate.tv se cargue en segundo plano, eliminando la tasa de rebote debida a pantallas en blanco.
2. **Simplificación Agresiva del CMS:** Al eliminar los editores WYSIWYG de Keystatic, definiendo estrictamente campos de texto obligatorios frente a los opcionales y utilizando matrices de arrastrar y soltar para ordenar, optimizamos el flujo de trabajo de Ivan de horas a solo segundos.

## Estrategia de Componentes

### Componentes del Sistema de Diseño
Debido a que estamos utilizando un Sistema de Diseño Personalizado estricto construido directamente sobre Astro y Tailwind CSS (con cero React/Vue del lado del cliente), no hay componentes preconstruidos (como botones de Material UI o tarjetas de Ant Design) disponibles. Cada componente se creará desde cero como un archivo `.astro`, lo que garantizará un control absoluto sobre el código HTML de salida y el rendimiento de CSS.

### Componentes Personalizados

### `<LottieLoader />`
**Propósito:** Maneja la crítica optimización de "Carga en Dos Etapas" para evitar las tasas de rebote.
**Uso:** Colocado en la parte superior del DOM en la Pantalla de Inicio.
**Anatomía:** Contiene un SVG integrado en línea (para renderizado instantáneo) y el Lottie Web Player inicializado con `animation.json`.
**Comportamiento de Interacción:** Escucha el evento `loadeddata` en el iframe de framerate.tv. Una vez que el video se ha cargado en búfer lo suficiente como para reproducirse sin problemas, el cargador (loader) se desvanece y destruye la instancia Lottie para liberar hilos (threads) de CPU.

### `<HeroScrollMorph />`
**Propósito:** Orquesta la experiencia principal definitoria: la expansión de video impulsada por el scroll.
**Uso:** El contenedor principal de la Pantalla de Inicio.
**Anatomía:**
- Un `<h1 class="mix-blend-difference">` fijo/pegajoso (fixed/sticky) utilizando Editorial New.
- Un contenedor de video `<iframe>` con posición absoluta.
**Comportamiento de Interacción:** Adjunta un *event listener* `{ passive: true }` a `window.scrollY`. Utiliza `requestAnimationFrame` para mapear el delta del scroll directamente a una propiedad `transform: scale()` de CSS en el iframe del video. Al llegar a `scale(1)`, se activa un evento de enrutamiento View Transition de Astro hacia la galería.

### `<ProjectGrid />` y `<ProjectThumbnail />`
**Propósito:** Muestra el portafolio de Ivan en un diseño de mampostería densamente compactado.
**Uso:** El área de contenido principal después de la transición del hero.
**Anatomía:** Utiliza `columns` de CSS o `grid-template-rows: masonry` de CSS Grid para agrupar miniaturas de forma ajustada independientemente de sus relaciones de aspecto.
**Comportamiento de Interacción:** El primer `<ProjectThumbnail />` en la cuadrícula debe tener una etiqueta `transition:name` específica para que sirva como extremo receptor de la transformación (morph) View Transition del video Hero.

### `<ProjectDetail />`
**Propósito:** La vista dedicada a una sola pieza de trabajo (proyecto).
**Anatomía:** Mapea directamente a los campos de Keystatic:
- Obligatorio: `<h2 class="client-title">` (Cliente - Proyecto)
- Reproductor `<iframe>` framerate.tv
- Opcional: `<p class="intro">` (Texto Introductorio)
- Opcional: `<div class="long-desc">` (Bloque de texto largo)

### Estrategia de Implementación de Componentes
- **Cero JavaScript del Lado del Cliente por Defecto:** Los componentes no enviarán JavaScript al navegador a menos que requieran estrictamente interactividad (como el *scroll listener* del `<HeroScrollMorph />`).
- **Encapsulación de Estilos:** Todos los componentes serán estilizados usando clases utilitarias de Tailwind directamente en su marcado HTML, eliminando la necesidad de arquitecturas CSS complejas o bloques de estilo con alcance (scoped).

### Hoja de Ruta de Implementación
**Fase 1 - Arquitectura Central:**
- Configuración de Tailwind (`colors.json` & fonts)
- `<LottieLoader />` (para garantizar la base de rendimiento)
- Esquemas del CMS Keystatic (Proyectos y Configuración de Página de Inicio)

**Fase 2 - La Experiencia Definitoria:**
- Implementación de `<HeroScrollMorph />` y optimización a 60 fps.

**Fase 3 - Entrega de Contenido:**
- `<ProjectGrid />`
- `<ProjectDetail />`

## Patrones de Consistencia UX

### Jerarquía de Botones e Interacciones
Debido a que ivocorr da prioridad al arte, evitamos por completo los "botones" tradicionales de interfaz de usuario.
- **Interacciones Principales (Contenido como Interfaz de Usuario):** Los elementos interactivos principales son las propias miniaturas del proyecto. No tienen bordes ni las características de los botones tradicionales. En su lugar, los estados flotantes (*hover*) activarán una sutil ampliación de CSS (`scale-105`) o cambios de brillo para indicar que se puede hacer clic en ellos.
- **Acciones Secundarias (Enlaces):** Los enlaces de texto (como "Contact" o "Back to Gallery") dependerán por completo de la tipografía (Neue Montreal) y el posicionamiento. Presentarán un sutil subrayado animado o un cambio de color al pasar el cursor (hover), utilizando el color de acento `#25AC5F` (Verde Nítido).

### Patrones de Carga y Retroalimentación
- **El Anti-Patrón "Esqueleto" (Skeleton):** *No* usaremos los cargadores grises tradicionales de tipo "esqueleto" (skeleton loaders). En un portafolio cinematográfico, los skeleton loaders se ven rotos.
- **Búfer de Marca:** Todos los estados de carga utilizarán la animación Lottie a medida (`animation.json`) o una imagen de póster desenfocada de alta calidad extraída del video de framerate.tv para proporcionar una respuesta visual de marca inmediata mientras se carga el pesado iframe.
- **Retroalimentación por Transición de Vista:** Al hacer clic en una miniatura, nunca se producirá un flash (destello) de página duro. Las View Transitions de Astro proporcionarán la confirmación visual de que se registró una acción al transformar de forma instantánea el diseño en el estado de destino.

### Patrones de Navegación
- **Scroll como Navegación Principal:** En la Pantalla de Inicio, el scroll vertical actúa como un depurador (scrubber) de una línea de tiempo.
- **La Acción de "Atrás" Global:** Debido a que el usuario se sumerge profundamente en las páginas de detalle del proyecto individual, regresar a la galería debe ser muy fácil. Una interacción persistente y minimalista de "Atrás" o "Cerrar [X]" debe estar disponible en las páginas de detalles, desencadenando una View Transition inversa de regreso a la cuadrícula.

### Estados Vacíos y Casos Extremos (Edge Cases)
- **Ningún Proyecto Publicado:** Si el CMS de Keystatic está vacío, la Pantalla de Inicio mostrará un hermoso y minimalista mensaje tipográfico utilizando Editorial New, en lugar de una cuadrícula rota.
- **Falta ID de Video:** Si a Ivan se le olvida pegar una URL de framerate.tv, el componente recurrirá con elegancia a mostrar el título del proyecto sobre un fondo sólido, evitando que el diseño colapse.

## Estrategia Responsiva y Accesibilidad

### Estrategia Responsiva
El portafolio debe verse y sentirse como una aplicación móvil nativa cuando se vea en un dispositivo iPhone o Android, ya que muchos directores creativos harán clic por primera vez en el enlace de Ivan desde una aplicación social móvil (como LinkedIn o Instagram).
- **El Problema del Viewport:** Utilizaremos estrictamente la unidad CSS `100dvh` (Dynamic Viewport Height / Altura de ventana dinámica) en lugar de `100vh`. Esto evita que la interfaz de usuario "salte" cuando la barra de URL del navegador móvil se colapsa durante la interacción del scroll-morph.
- **Densidad de la Galería:** La cuadrícula de mampostería pasará dinámicamente de un diseño de 3 columnas densamente poblado en Escritorio a un diseño de 1 columna en Móvil, asegurando que las miniaturas de los proyectos sigan siendo masivas, fáciles de tocar (tap-friendly) y altamente cinematográficas en pantallas pequeñas.

### Estrategia de Puntos de Interrupción (Breakpoints)
Utilizaremos puntos de interrupción estándar de Tailwind CSS, priorizando un enfoque de desarrollo móvil primero (mobile-first):
- **Móvil (Por defecto):** Estilos base diseñados para interacciones táctiles en una sola columna.
- **Tableta (`md:` 768px):** Cuadrícula de mampostería de 2 columnas; los estados flotantes (hover) comienzan a aplicarse.
- **Escritorio (`lg:` 1024px):** Cuadrícula de mampostería de 3 columnas; márgenes de escritorio masivos; soporte completo del estado hover.

### Estrategia de Accesibilidad
Apuntaremos a un cumplimiento **WCAG 2.1 Nivel AA**.
- **Sensibilidad al Movimiento (CRÍTICO):** Debido a que la experiencia central definitoria (Scroll-Morph y View Transitions) es altamente desorientadora para usuarios con trastornos vestibulares, debemos respetar estrictamente la consulta de medios CSS `@media (prefers-reduced-motion: reduce)`. Si está activo, el scroll-morph se desactivará y el sitio se cargará inmediatamente en un diseño estático de fundido cruzado.
- **Relaciones de Contraste:** El tema dual (Modo Claro/Oscuro) utiliza `#000000` y `#FFFFFF` puros, superando naturalmente el ratio 4.5:1 requerido.
- **Gestión del Enfoque (Focus):** Utilizaremos la utilidad `focus-visible:` de Tailwind para proporcionar contornos claros y de alto contraste para los usuarios de teclado que navegan por la cuadrícula del proyecto, sin arruinar la estética para los usuarios de ratón.

### Estrategia de Pruebas
- **Pruebas de Rendimiento en Dispositivos Reales:** El Scroll-Morph *debe* probarse en dispositivos físicos reales Android e iOS de nivel bajo y medio. Las herramientas de desarrollo del navegador (DevTools) no pueden simular con precisión la pérdida de frames (jank) que ocurre con la CPU/GPU al hacer scroll en un dispositivo móvil.
- **Prueba del Lector de Pantalla:** Verifique que los complejos iframes anidados y las etiquetas HTML semánticas `<h1>` se lean correctamente utilizando VoiceOver (macOS/iOS).

### Pautas de Implementación
- **Animaciones Solamente por Compositor:** El Desarrollador debe garantizar que *solo* se animen `transform` y `opacity` en CSS. La animación de cualquier propiedad de diseño (como `width`, `height`, `margin` o `top`) durante el scroll activará el recálculo (layout thrashing) en el hilo principal y fracasará en los requisitos de rendimiento.
- **HTML Semántico:** El Hero H1 debe ser un verdadero `<h1>`, y los títulos del proyecto deben ser `<h2>`, independientemente de su estilo visual.
