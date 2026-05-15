# Backlog de Mejoras Futuras

Este documento recoge funcionalidades identificadas durante el desarrollo que quedaron fuera del scope del proyecto MVP, con notas sobre su complejidad y motivación.

---

## [MEJORA] Ordenación avanzada de proyectos en el CMS

**Área:** Panel de administración (Keystatic)
**Dificultad:** 🔴 Alta
**Prioridad sugerida:** Baja (post-MVP)

### Descripción

Actualmente, el orden de visualización de los proyectos en el sitio público se controla mediante el campo numérico `Display Order` de cada proyecto (valores más bajos aparecen antes). El editor debe modificar este número manualmente en cada proyecto.

Se propone mejorar la experiencia del editor con:
1. **Ordenación por nombre** — alfabética A→Z / Z→A *(ya existe en la lista nativa de Keystatic)*
2. **Ordenación por año del proyecto** — usando el campo `year`
3. **Ordenación por fecha de creación** — por fecha de ingreso al CMS
4. **Orden personalizado con drag & drop** — el editor arrastra los proyectos para reordenarlos visualmente, y el sistema actualiza el campo `order` automáticamente

### Por qué es difícil

Keystatic no ofrece ninguna API para personalizar la vista de lista de una colección (ni sorting, ni drag & drop). Implementar esto requeriría **construir una página de administración personalizada** completamente fuera de Keystatic — con su propio router, su propia UI de drag & drop (ej. `dnd-kit`) y una lógica que escriba directamente los archivos JSON de los proyectos en disco (modo local) o a través de la API de GitHub (modo producción). Es equivalente a construir una segunda mini-app de admin en paralelo.

### Workaround actual

El editor modifica el campo `Display Order` (número entero) en cada proyecto individualmente. El frontend ordena la colección por ese campo al generar el sitio.

---

## [MEJORA] Borrado automático de assets en Cloudinary al eliminar un proyecto

**Área:** Integración CMS ↔ Cloudinary
**Dificultad:** 🔴 Alta
**Prioridad sugerida:** Baja (post-MVP)

### Descripción

Cuando el editor borra un proyecto desde Keystatic, los archivos multimedia asociados (thumbnail, hover GIF, galería) permanecen en Cloudinary como assets huérfanos. Se propone borrarlos automáticamente para mantener la cuenta de Cloudinary limpia.

### Por qué es difícil

1. **Cloudinary requiere la Admin API** para borrar assets — con una clave privada (`API Secret`) que solo puede usarse en el servidor, nunca en el cliente. Implica añadir un endpoint serverless propio.
2. **Keystatic no expone un hook "on delete"** — no hay forma de interceptar el evento de borrado dentro del CMS para disparar lógica adicional.
3. En producción (modo GitHub), habría que montar un webhook de GitHub que detecte commits que eliminen archivos JSON de proyectos, extraiga los `public_ids` del diff y llame a la Admin API de Cloudinary. El proceso es frágil y propenso a errores de sincronización.

### Workaround actual

Borrado manual desde la **Media Library de Cloudinary** (`cloudinary.com → Media Library`). Los assets sin servir en el plan gratuito tienen un coste de almacenamiento mínimo y no afectan al rendimiento del sitio.

---

## [MEJORA] Galería Multimedia Unificada con Drag & Drop Completo

**Área:** Panel de administración (Keystatic) y Frontend (Astro)
**Dificultad:** 🟡 Media
**Prioridad sugerida:** Media (post-MVP)

### Descripción

Actualmente, las imágenes y GIFs de la galería de proyectos se pueden reordenar mediante drag & drop en el CMS, pero los videos (principal y secundario) están definidos como campos de texto separados fuera de la galería. Esto significa que la posición de los videos en la página de detalle debe estar definida rígidamente por el frontend.

Se propone unificar toda la gestión de medios en un **Array Polimórfico**:
Permitir que el cliente seleccione el tipo de medio a añadir en la galería (`image`, `gif`, `video de framerate.tv`) dentro de la misma lista.

### Por qué es mejor

1. **Control Total:** El editor tendría la interfaz nativa de drag & drop de Keystatic para colocar un video exactamente entre dos imágenes específicas.
2. **Esquema Simplificado:** Se podrían consolidar los campos de `framerateId` a favor de un solo campo `fields.blocks` o un `fields.array` con `fields.conditional` en `keystatic.config.ts`.
3. **Frontend Dinámico:** Astro simplemente iteraría sobre este array renderizando el componente correcto (`<img>` o `<iframe>`) en el orden exacto dictado por el cliente desde el CMS.

### Workaround actual

El frontend define la jerarquía visual de los campos sueltos. Las imágenes y GIFs viven dentro del array reordenable, mientras que los videos se muestran en ubicaciones predefinidas.
