# Plan de rediseño de GitHub Pages — awesome-tia-portal

**Estado:** Documento histórico. La publicación actual usa **Astro (Starlight)** desplegado vía GitHub Actions, no Docsify. Este plan documenta la etapa de rediseño previa a la migración Astro y se conserva como referencia. Para la operación actual del portal Astro, consulta `prototipo-astro/README.md`.

**Objetivo:** Revisar el estado actual de los despliegues de GitHub Pages del repositorio y definir un plan completo de rediseño de todas las páginas (portada, sidebar, catálogo, matriz, fichas de recurso, guías, FAQ, métricas, rutas, referencias) para mejorar diseño, contraste, legibilidad y experiencia de onboarding.

---

## 1. Estado actual de los despliegues (evidencia)

| Ítem | Valor observado |
|------|-----------------|
| Proveedor | GitHub Pages (GitHub App `github-pages`, despliegue automático en cada push a `main`) |
| Último despliegue | Commit `f2d853e`, `2026-12-10T09:24:45Z` (despliegue id `8436428029`) |
| Despliegues recientes | 11 en las últimas 24h (todos `github-pages`, ref `main`) |
| Stack | Docsify v4 + tema `dark.css` (CDN jsDelivr) |
| Punto de entrada | `index.html` (raíz) + `_coverpage.md` + `_sidebar.md` |
| Origen del sitio | Documentos Markdown en raíz + `docs/` + carpetas de recursos |
| CSS custom actual | `assets/site.css` (solo colores de fondo/texto/enlaces, muy básico) |
| Assets | `banner.svg`, `arquitectura.svg`, `estados.svg`, `social-preview.png`, `empieza-aqui.gif` (236 KB) |
| API `/pages` | 404 (Pages no expuesto como site custom; se despliega vía App) |
| CI relacionado | `pages build and deployment` = success en `main` |

Fuente: API GitHub (`/deployments`), `git log`, `index.html`, `_coverpage.md`, `_sidebar.md`, `assets/site.css`, `ls assets`.

---

## 2. Problemas detectados en el diseño actual

| # | Problema | Evidencia (archivo:línea) | Impacto |
|---|----------|---------------------------|---------|
| 1 | Texto gris claro sobre fondo pastel/degradado en portada, baja legibilidad | `index.html:8` (tema dark por defecto sin sobrescritura completa) | Usuario no lee la portada|
| 2 | No hay sistema de diseño (paleta, tipografía, espaciado, componentes) | `assets/site.css` (solo 4 reglas de color) | Aspecto inconsistente entre páginas|
| 3 | Coverpage mínima: título, cita y 3 enlaces; sin jerarquía, sin CTA, sin resumen de estado | `_coverpage.md:1-7` | Onboarding débil, no comunica qué hay realmente|
| 4 | Sidebar lista plana larga, sin agrupación visual, sin iconografía, sin estados | `_sidebar.md:1-34` | Difícil de navegar a medida que crece el catálogo|
| 5 | Páginas interiores son Markdown plano: tablas sin borde, sin badges de estado, sin tarjetas, sin alertas | `docs/*.md`, `tipos-de-datos/*/README.md` | Datos duros de escanear, estados no resaltan|
| 6 | Imagen `hero-industrial-automation.png` de 1,6 MB sin usar y sin optimizar | `assets/hero-industrial-automation.png` | Peso muerto, no contribuye al diseño → **eliminado en Fase 6** |
| 7 | Sin favicon, sin meta Open Graph/Twitter, sin tipografía personalizada | `index.html:3-7` | Previsualización pobre en redes y pestañas del navegador |
| 8 | Sin toggle claro/oscuro, sin consideraciones de contraste WCAG | `index.html`, `assets/site.css` | Accesibilidad reducida |
| 9 | Sin footer con versión, release (`v0.3.0`), licencia ni enlace al repo | `index.html` | Falta de cierre y contexto institucional |
| 10 | `onlyCover: false` pero sin cubierta diferenciada de las páginas internas | `index.html:19` | Portada no se siente como entrada distinta |

---

## 3. Objetivos de diseño

1. **Legibilidad y contraste:** Texto principal con ratio ≥ 4.5:1 (WCAG AA) sobre fondos oscuros; estados resaltados con color, no solo con emoji.
2. **Jerarquía visual:** Portada como entrada distinta (hero), sidebar navegable, páginas interiores escaneables.
3. **Sistema de diseño reutilizable:** Paleta de colores, tipografía, espaciado, componentes (badge, tarjeta, alerta, tabla) definidos en un solo CSS.
4. **Responsividad:** Legible en móvil y escritorio sin romper Docsify.
5. **Mantenibilidad:** Un único `assets/site.css` que rija todo el sitio; cambios centralizados.
6. **Identidad:** Favicon, meta OG, tipografía clara, footer con release/licencia.

---

## 4. Sistema de diseño propuesto

### Paleta (modo oscuro por defecto, accesible)

| Token | Valor | Uso |
|-------|-------|-----|
| `--bg-page` | `#0b1220` | Fondo páginas |
| `--bg-surface` | `#131f2e` | Superficies/tarjetas |
| `--bg-cover` | `linear-gradient(135deg, #0e1a26, #16283a)` | Portada |
| `--text-primary` | `#e8eef5` | Texto principal |
| `--text-secondary` | `#9fb3c8` | Texto secundario |
| `--text-muted` | `#6b7b90` | Notas pequeñas |
| `--accent` | `#4cb8ff` | Enlaces, acentos |
| `--accent-hover` | `#75c9ff` | Enlaces hover |
| `--border` | `#2a3b4f` | Bordes divisores |
| `--state-verified` | `#22c55e` | 🏆 verificado |
| `--state-imported` | `#3b82f6` | ✅ importable |
| `--state-documented` | `#a78bfa` | 📝 documentado |
| `--state-planned` | `#f59e0b` | ⏳ planificado |

### Tipografía

- Títulos: `system-ui` (Inter-like), semibold.
- Cuerpo: `system-ui`, 16 px, interlineado 1.6.
- Mono para código/ejemplos: `ui-monospace`, SFMono-Regular, Consolas.

### Componentes

- `.badge` (estado), `.card` (recurso), `.alert` (aviso), tabla con borde y zebra, `.btn` (CTA portada).

---

## 5. Ámbito de páginas a rediseñar

1. **Portada** (`index.html` + `_coverpage.md`): hero, resumen de estado (5 UDT importables, 2 verificados, 19 documentados), CTA "Empezar", footer.
2. **Navegación** (`_sidebar.md`): agrupado por secciones con iconos, colapsable visualmente.
3. **Catálogo** (`CATALOG.md`): tablas con badges de estado por fila, columnas alineadas.
4. **Matriz de trazabilidad** (`MATRIZ-TRAZABILIDAD.md`): tabla con chip de estado y evidencia enlazada.
5. **Fichas de recurso** (`*/README.md`): encabezado con badge de estado, tabla de interfaz, bloque "Cómo importar", alertas de límite.
6. **Guías y docs** (`docs/*`): tablas con estilo, bloques de código destacados, alertas.
7. **Rutas de aprendizaje** (`docs/rutas/*`): tarjetas por ruta (principiante/intermedio/avanzado).
8. **FAQ / Calidad / Métricas / Vídeos / Referencias**: mismo sistema de tablas y alertas.

---

## 6. Roadmap de implementación (por fases)

| Fase | Entregable | Criterio de aceptación | Estado |
|------|-----------|------------------------|--------|
| 1 | `assets/site.css` completo: tokens, tipografía, componentes base, portada, sidebar, tablas, badges, alertas | markdownlint sigue en verde; `check-local-links` en verde; contraste WCAG AA verificado| ✅ Completado |
| 2 | `index.html`: favicon, meta OG/Twitter, tipografía, estructura semántica, sin romper Docsify | Despliegue Pages success; carga sin errores de consola| ✅ Completado |
| 3 | `_coverpage.md` y `_sidebar.md` reescritos con jerarquía y CTA | Portada comunica estado y tiene CTA claro; sidebar navegable| ✅ Completado |
| 4 | Aplicar componentes (badge, tarjeta, tabla) a `CATALOG.md`, `MATRIZ-TRAZABILIDAD.md` y fichas de recurso | Estados resaltan con color; tablas escaneables| ✅ Completado |
| 5 | Aplicar a `docs/*` y `docs/rutas/*` | Guías con tablas estilizadas y alertas| ✅ Completado |
| 6 | `hero-industrial-automation.png` eliminado (1,6 MB, sin usar) y referencias limpiadas | Sin archivos > 1 MB innecesarios; CI binarios verdes | ✅ Completado |

---

## 7. Métricas de éxito

- Contraste texto/fondo ≥ 4.5:1 en portada y cuerpo (WCAG AA).
- 0 archivos binarios > 1 MB sin justificación.
- 0 enlaces rotos internos (`check-local-links` verde).
- 0 errores markdownlint (`estilo.yml` verde).
- Despliegue Pages success tras cada cambio.
- Portada con CTA y resumen de estado visibles sin scroll excesivo.

---

## 8. Riesgos y mitigaciones

| Riesgo | Mitigación |
|--------|------------|
| Romper Docsify (coverpage/search/sidebar) | Probar en local con servidor HTTP; no tocar configuración `$docsify` crítica |
| Romper validadores CI (markdownlint, enlaces, catálogo, matriz) | Ejecutar validadores locales tras cada cambio; no editar CATALOG/MATRIZ a mano (usar generadores) |
| CSS que no cargue en GitHub Pages (ruta relativa) | Usar `assets/site.css` relativa desde raíz; verificar en despliegue |
| Imagen hero de 1,6 MB | Reemplazar por SVG ligero o quitar si no aporta |

---

*Estado del plan: listo para implementar Fase 1. Commit base: `f2d853e` (main).*
