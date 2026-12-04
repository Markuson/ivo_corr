---
title: 'Scroll hint en la página de detalle de proyecto'
type: 'feature'
created: '2026-07-30'
status: 'in-review'
review_loop_iteration: 1
context: []
baseline_commit: 'f7e84f1978187737439406aa9882d82b687c6d6e'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Al abrir la página de detalle de un proyecto (`/[slug]`), no hay ninguna señal visual que invite al usuario a hacer scroll, a diferencia de la home, donde `HeroScrollMorph` muestra una flecha animada (chevron con pulso) en la parte inferior del viewport cuando `scrollY === 0`.

**Approach:** Extraer la flecha de scroll (icono + animación de pulso + lógica show/hide) de `HeroScrollMorph.astro` a un componente compartido `ScrollHint.astro`, reutilizado tanto por la home (desktop) como por la nueva página de detalle de proyecto (desktop). `HeroScrollMorph` sigue controlando cuándo la ocultar/mostrar durante el morph (comportamiento actual sin cambios); en la página de detalle, el propio componente gestiona su visibilidad de forma autónoma vía scroll listener.

## Boundaries & Constraints

**Always:**
- El comportamiento visual actual del hint en la home (icono, animación de pulso, posición `fixed bottom-8`, ocultarse cuando `hasPassedHero` o `scrollY > 0` durante el morph) debe permanecer idéntico tras la extracción — cero regresión visual o de timing en `/`.
- En la página de detalle de proyecto, el hint solo se muestra en desktop (`md+`), igual que en la home. En mobile permanece oculto (usar la misma clase utilitaria `md:block`/`hidden` que ya usa `HeroScrollMorph` para su layout desktop).
- En la página de detalle, el hint es visible únicamente cuando `window.scrollY === 0`; en cualquier otro valor de scroll se oculta. Si el usuario vuelve a scrollear hasta arriba, reaparece (a diferencia del hint de home, que no reaparece tras `hasPassedHero`).
- Respetar `prefers-reduced-motion: reduce` (ocultar o congelar la animación de pulso, igual que ya hace `HeroScrollMorph` con la escala del video).
- El listener de scroll debe ser pasivo (`{ passive: true }`) y reinicializarse en `astro:page-load` (View Transitions), siguiendo el patrón ya usado en `HeroScrollMorph.astro` y `BaseLayout.astro`.
- Sin dependencias de frameworks cliente (Vanilla JS + Astro, según restricción zero-JS-framework del proyecto).

**Ask First:** Ninguna decisión adicional pendiente — alcance ya acordado con el usuario.

**Never:**
- No mostrar el hint en mobile en la página de detalle (fuera de alcance, decidido explícitamente).
- No modificar el comportamiento de scroll-jacking ni la lógica de `updateScale`/morph de `HeroScrollMorph`.
- No añadir texto visible junto al icono (mantener el mismo diseño minimalista, solo SVG).

</frozen-after-approval>

## Code Map

- `src/components/HeroScrollMorph.astro` -- contiene hoy el markup, CSS y parte de la lógica del scroll hint; se extrae el bloque reutilizable a `ScrollHint.astro`. Su propio script no necesita cambios.
- `src/components/ScrollHint.astro` (nuevo) -- componente compartido: markup del icono SVG + estilos de animación de pulso, con props `class?: string` e `id?: string` en el `<div>` raíz. Sin lógica JS propia -- cada consumidor gestiona su visibilidad.
- `src/pages/[slug].astro` -- página de detalle de proyecto; se añade `<ScrollHint id="project-scroll-hint" class="hidden md:block" />` dentro de `<main>`, con su propio listener de scroll standalone que debe: consultar por `id` (no por la clase compartida `.hero-scroll-hint`, para no colisionar con la instancia de la home tras navegar con View Transitions -- ver `src/components/AnimatedLogo.astro:64` como precedente de limpieza en `astro:before-swap`), comprobar que la página es realmente scrolleable, y no engancharse en absoluto si `prefers-reduced-motion: reduce`.

## Tasks & Acceptance

**Execution:**
- [x] `src/components/ScrollHint.astro` -- crear componente con el markup SVG del chevron (idéntico al actual de `HeroScrollMorph`), las clases `fixed bottom-8 left-1/2 -translate-x-1/2 z-20 pointer-events-none motion-reduce:hidden`, la clase `is-hidden`, el `@keyframes scroll-hint-pulse`, y un `Props` que acepte `class?: string` **e `id?: string`** aplicados al `<div>` raíz -- centraliza el diseño visual y permite a `[slug].astro` obtener un handle DOM propio sin depender de la clase compartida.
- [x] `src/components/HeroScrollMorph.astro` -- reemplazar el bloque `<div class="hero-scroll-hint">...</div>` y su `<style>` de pulso por `<ScrollHint />` (sin `id`, sin `class`), manteniendo el resto de la lógica JS (`hint` querySelector por `.hero-scroll-hint`, `is-hidden` toggling en `updateScale`) sin ningún cambio de comportamiento -- evita duplicación y confirma que la extracción es transparente para la home.
- [x] `src/pages/[slug].astro` -- añadir `<ScrollHint id="project-scroll-hint" class="hidden md:block" />` dentro de `<main>`, con un `<script>` propio que: (a) seleccione el hint por `document.getElementById('project-scroll-hint')`, nunca por la clase compartida; (b) use un listener de scroll pasivo con guard `requestAnimationFrame`/`ticking` (mismo patrón que `HeroScrollMorph.astro`); (c) muestre el hint solo cuando `window.scrollY === 0` **y** `document.documentElement.scrollHeight > window.innerHeight` (página realmente scrolleable) -- evita que se quede visible para siempre en proyectos con poco contenido; (d) compruebe `window.matchMedia('(prefers-reduced-motion: reduce)').matches` en JS y en ese caso no enganche ningún listener de scroll (igual que ya hace `HeroScrollMorph.astro`), en vez de depender solo de la utilidad CSS `motion-reduce:hidden`, que es frágil al combinarse con `md:block` en el mismo elemento; (e) se desregistre en `astro:before-swap` además de reinicializarse en `astro:page-load` (patrón ya usado en `src/components/AnimatedLogo.astro:64`), para que navegar a otra página vía View Transitions no deje un listener obsoleto vivo -- corrige tres hallazgos de la revisión: hint permanentemente visible en páginas cortas solapando `BackNavigation`, regresión de `prefers-reduced-motion` por orden de cascada CSS, y fuga de listener entre páginas que podía afectar al hint de la home tras volver de un proyecto.

**Acceptance Criteria:**
- Given un usuario abre `/[slug]` en desktop (md+) con scroll en la parte superior y la página es más alta que el viewport, when la página carga, then la flecha de scroll pulsante es visible en `fixed bottom-8`, centrada horizontalmente.
- Given el usuario hace scroll hacia abajo desde el top en `/[slug]` (desktop), when `scrollY > 0`, then la flecha se oculta (opacity 0 vía `is-hidden`).
- Given el usuario vuelve a hacer scroll hasta arriba en `/[slug]` (desktop), when `scrollY` vuelve a `0`, then la flecha reaparece.
- Given un proyecto sin video principal, video secundario, galería ni intro (contenido más corto que el viewport) en desktop, when `/[slug]` carga, then la flecha NUNCA se muestra, porque la página no es scrolleable.
- Given un usuario en mobile (`<768px`) abre `/[slug]`, when la página carga, then la flecha NO es visible en ningún momento.
- Given `prefers-reduced-motion: reduce`, when el usuario visita `/` o `/[slug]` en desktop, then el hint no se muestra en absoluto (no solo "no pulsa") -- verificable inspeccionando el CSS/JS, sin depender del orden entre las clases utilitarias `motion-reduce:hidden` y `md:block`.
- Given un usuario navega de `/[slug]` a `/` mediante navegación interna (View Transitions), when llega a la home, hace scroll más allá del hero (`hasPassedHero`) y vuelve a `scrollY === 0`, then el hint de la home permanece oculto -- sin regresión, sin interferencia del listener de la página de detalle.
- Given la home (`/`) tras la extracción a `ScrollHint.astro`, when se hace scroll a través del hero, then el comportamiento de aparición/ocultación del hint es idéntico al actual (sin regresiones).

## Spec Change Log

- **2026-07-30, review_loop_iteration 1 (bad_spec loopback)** -- Disparado por revisión (Blind Hunter + Edge Case Hunter) tras la primera implementación. Hallazgos: (1) el hint en `/[slug]` dependía solo de `scrollY === 0`, así que en un proyecto sin video/galería/intro (página más corta que el viewport) se quedaba visible para siempre, solapando visualmente `BackNavigation`; (2) el script de `[slug].astro` seleccionaba el hint por la clase compartida `.hero-scroll-hint` y nunca se desregistraba al navegar, así que tras visitar un proyecto y volver a `/` vía View Transitions (que mantienen `document` vivo) podía interferir con el invariante de la home de "no reaparecer tras `hasPassedHero`"; (3) combinar las utilidades Tailwind `motion-reduce:hidden` y `md:block` en el mismo elemento es dependiente del orden de la cascada CSS generada y no ocultaba el hint para usuarios con `prefers-reduced-motion: reduce` en `/[slug]` (confirmado inspeccionando el CSS del build). Modificado: Code Map, Tasks & Acceptance (task de `ScrollHint.astro` gana prop `id`; task de `[slug].astro` reescrita para query por `id`, chequeo de scrolleabilidad, guard de reduced-motion en JS y limpieza en `astro:before-swap`), Design Notes, y 3 nuevos Acceptance Criteria. **KEEP:** la extracción de markup/CSS a `ScrollHint.astro` y su mecanismo de prop `class` funcionaron correctamente y deben preservarse tal cual; la lógica propia de `HeroScrollMorph.astro` era correcta y no debe modificarse más allá de sustituir el bloque duplicado por `<ScrollHint />`.

## Design Notes

`ScrollHint.astro` expone solo markup + estilos; la lógica de "cuándo mostrar" permanece en cada consumidor (`HeroScrollMorph` ya la tiene; `[slug].astro` añade la suya propia), porque las condiciones de visibilidad difieren (ligada al morph vs. ligada solo a `scrollY === 0` con reaparición y chequeo de scrolleabilidad). Esto evita forzar una API JS compartida artificial para dos comportamientos distintos.

`[slug].astro` NO debe reutilizar el selector de clase `.hero-scroll-hint` para buscar su propio hint: al ser una clase compartida con `HeroScrollMorph`, y dado que Astro ViewTransitions mantiene `document` vivo entre navegaciones sin desmontar listeners antiguos, un query por clase permite que el listener de una página siga actuando sobre el elemento de otra página tras navegar. La solución es que `ScrollHint.astro` acepte un `id` opcional, y que `[slug].astro` lo use para obtener un handle inequívoco, además de desregistrar su listener en `astro:before-swap` (patrón ya existente en `src/components/AnimatedLogo.astro:64`).

Para `prefers-reduced-motion`, no basta con la utilidad CSS `motion-reduce:hidden`: al combinarla con `md:block` en el mismo elemento, cuál gana depende del orden en que Tailwind genera las reglas, que no está garantizado. `HeroScrollMorph.astro` ya resuelve esto correctamente comprobando `window.matchMedia('(prefers-reduced-motion: reduce)').matches` en JS antes de enganchar cualquier listener; `[slug].astro` debe seguir el mismo patrón en vez de confiar solo en CSS.

## Verification

**Commands:**
- `npm run build` -- expected: build sin errores, sin warnings nuevos de Astro/TypeScript.

**Manual checks (if no CLI):**
- Abrir `/` en desktop y verificar visualmente que el hint de scroll se comporta exactamente igual que antes de la extracción (aparece al top, se oculta al hacer scroll, desaparece definitivamente tras pasar el hero).
- Abrir un `/[slug]` cualquiera en desktop: verificar que el hint aparece al top, se oculta al scrollear, y reaparece al volver arriba.
- Redimensionar/emular mobile en `/[slug]` y confirmar que el hint nunca es visible.
- Activar "reduce motion" en el SO/navegador y confirmar que el hint no se muestra en absoluto en ninguna de las dos páginas.
- Navegar (clic interno, no recarga) de un `/[slug]` a `/`, scrollear más allá del hero y volver a `scrollY === 0`: confirmar que el hint de la home sigue oculto (sin interferencia del listener de la página de detalle).
- Con un proyecto de prueba sin video/galería/intro (o simulando `overflow: hidden` para forzar contenido corto), confirmar que el hint nunca aparece.
