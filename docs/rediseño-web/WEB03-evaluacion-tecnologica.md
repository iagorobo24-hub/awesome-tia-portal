# WEB03.1 — Evaluación tecnológica

## Alternativas evaluadas

| Criterio | Docsify (actual) | MkDocs Material | Astro + Starlight |
|----------|-----------------|-----------------|-------------------|
| Generación estática | No (renderizado en runtime del navegador) | Sí | Sí |
| GitHub Pages | Sí (despliegue directo) | Sí | Sí (`astro build` → `gh-pages`) |
| Reutilización de Markdown | Sí (nativo) | Sí (nativo) | Sí (nativo, con colecciones de contenido) |
| Frontmatter personalizado | Sí (parseado por plugin) | Sí (nativo) | Sí (collections + Zod schema) |
| Componentes interactivos | Limitado (HTML/JS embebido) | Limitado (plugins) | Nativo (React/Preact/Vue/Svelte) |
| Catálogo filtrable | No (tablas estáticas) | No (tablas estáticas) | Sí (componentes React con filtrado en cliente) |
| Herramientas en navegador | No | No | Sí (Astro islands / componentes cliente) |
| Buscador | Sí (docsify-search, limitado) | Sí (Pagefind o Search plugin) | Sí (Pagefind integrado) |
| Accesibilidad | Depende del tema | Excelente (tema accesible) | Excelente (control total del HTML) |
| SEO | Limitado (CSR) | Excelente (SSR/SSG) | Excelente (SSG) |
| Rendimiento | Regular (JS de runtime grande) | Bueno | Excelente (menos JS por defecto) |
| Dependencias | docsify + CDN | mkdocs-material (Python) | Astro + Starlight + Node.js |
| Mantenibilidad | Media | Buena | Buena (estructura moderna) |
| Complejidad de migración | 0 (ya está) | Media | Media-alta (nueva estructura) |
| Versión vigente (2026) | v4.4.x | v9.5.x | Astro v5.x + Starlight |

## Evidencia técnica

### Docsify (actual)

- Motor de renderizado en el navegador (CSR).
- No genera archivos HTML estáticos en tiempo de compilación.
- El buscador indexa en cliente con tamaño limitado.
- Difícil de extender con componentes React interactivos.
- SEO limitado porque el contenido se renderiza en cliente.

### MkDocs Material

- Generador estático basado en Python.
- Muy bueno para documentación técnica.
- Temas accesibles y bien diseñados.
- Menos flexible para componentes interactivos personalizados.
- No tiene un sistema de "islands" para JS selectivo.

### Astro + Starlight (preferida por el coordinador)

- Generador estático moderno con enfoque "islands" (JS solo donde se necesita).
- Starlight es un tema de documentación construido sobre Astro.
- Soporta colecciones de contenido con validación Zod (ideal para frontmatter YAML).
- Generación de catálogo desde datos reales (Markdown + frontmatter).
- Búsqueda integrada con Pagefind.
- Modos claro y oscuro integrados.
- Despliegue en GitHub Pages con `astro build` + `gh-pages` o adaptador estático.
- Ruta base configurable (`/awesome-tia-portal/`).

## Recomendación

**Astro + Starlight** es la opción técnicamente mejor justificada para este proyecto porque:

1. Permite construir un catálogo interactivo y filtrable desde el frontmatter existente.
2. Soporta componentes interactivos (herramientas de ingeniería en el navegador).
3. Generación estática reproducible con excelente rendimiento y SEO.
4. Compatible con GitHub Pages y ruta base `/awesome-tia-portal/`.
5. Reutiliza el Markdown existente sin duplicación.
6. Modo claro/oscuro integrado y accesible por defecto.
