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
