# QG06 — Informe de diferencias vs. CONT01–CONT08 (Calidad Gate Final)

**Objetivo:** Superar el último control de calidad sobre el candidato construido (sin nuevo desarrollo, sin commits, sin despliegue).  
**Candidato:** `web/redesign-foundations` @ `94d581d`, build reproducible en `prototipo-astro/dist/`.

---

## 1. Resultado de la campaña integral de aceptación (ejecutada sobre el mismo candidato construido)

| Validación | Resultado | Observación |
|------------|-----------|-------------|
| `astro check` | 0 errores, 0 advertencias | BuildTypeScript limpio |
| `node --test src/lib/test/*.test.js` | 180 PASS, 0 FAIL | +15 tests de regresión (dependencias) vs CONT01–08 |
| `astro build` | 73 páginas, exit 0 | Reproducible |
| `node check-html.cjs` | 519 PASS, 0 FAIL | Enlaces, anclas, descargas, fixtures negativas 6/6 |
| `node verify-downloads.cjs` | 18 PASS, 0 FAIL | SHA-256 original/public/dist/HTTP + prueba negativa |
| `node audit-a11y.cjs` | 0 violaciones, 84 combinaciones | 21 páginas × 4 variantes (escritorio/móvil × claro/oscuro) |
| `node playwright_test.cjs` | 69 PASS, 0 FAIL | 0 errores JavaScript; contenido exacto verificado |

**Veredicto QG06:** TODAS las validaciones pasan. El candidato cumple las condiciones necesarias para publicación (pendiente de autorización del coordinador).

---

## 2. Diferencias funcionales vs. CONT01–CONT08 (QG01–QG05 aplicadas)

### QG01 — Responsive completo (corregido)

- Causa de desbordamiento en calculadora analógica y tabla de variables a 320 px: tablas `.catalog-table` sin contenedor scroll y `.form-grid` de múltiples columnas en móvil.
- Corrección: `table.catalog-table` y `.ficha-body table` con `display:block; overflow-x:auto; max-width:100%`; `.form-grid` a una columna en 321–768 px; regiones scrollables con `tabindex="0"` (axe `scrollable-region-focusable`).
- Verificación: 72 rutas × 5 breakpoints (320/375/768/1024/1440 px) = 360 cargas, **0 desbordamientos**.
- No se usó `overflow-x: hidden` para ocultar contenido.

### QG02 — Restauración de cobertura funcional (Playwright ampliado de 53 → 69 comprobaciones)

- Resultados matemáticos exactos (cálculo 5.00/10.00/0.36, dato inválido, recuperación).
- Portapapeles con contenido esperado (permisos clipboard en Chromium).
- Descargas efectivas, CSV y JSON, generación UDT, generación FB/FC y multiinstancia.
- Solapamientos de direcciones (alerta visible), datos inválidos y recuperación.
- Máquina de estados (sin `prompt`, usa formulario), asistente de alarmas, dependencias (fb-motor → udt-motor).
- Filtros, búsqueda Pagefind, navegación móvil (320 px sin overflow), temas claro/oscuro, rutas históricas.

### QG03 — Accesibilidad (axe-core ampliado)

- 0 violaciones en 84 combinaciones (antes: 24 en 12 páginas).
- Corregidas: contraste del badge `--imported`, `label-content-name-mismatch` (footer + IA), `scrollable-region-focusable` (tablas y `<pre>` con `tabindex="0"` desde BaseLayout).
- Nota: axe-core cubre reglas automatizadas; WCAG 2.2 AA completo requiere además revisión de teclado/foco/semántica (documentada como límite).

### QG04 — Rendimiento y SEO (Lighthouse)

- Páginas representativas (portada, biblioteca, calculadora-analogica, dependencias) en escritorio y móvil.
- Resultados: accesibilidad 100, mejores prácticas 100, SEO 100 en todas las 8 combinaciones; rendimiento 88–100 (biblioteca desktop 88, sin problemas críticos de carga).
- Sin optimizaciones artificiales.

### QG05 — Preparación definitiva del candidato

- `dist/` con 210 archivos, sin residuos de pruebas (`.py`, `*.test.*`, fixtures, scripts de validación ausentes).
- `dist/lib/` publica solo módulos de runtime (`math/`, `export.js`, `validation.js`); no tests ni scripts de build (CONT03.6).
- `WEB24-PUBLICACION.md` actualizado: `npm ci`, `astro build` (no `astro.cmd`), servidor de pruebas antes de comprobaciones HTTP, orden de pipeline corregido, rollback documentado.
- `MATRIZ-ACEPTACION.md` actualizada con conteos y estados finales.
- Grabaciones nativas mantenidas como pendientes de autorización (WEB14).

---

## 3. Estado Git

- Rama `web/redesign-foundations` @ `94d581d` == `main` == `origin/main`.
- **Sin commits, sin push, sin PR, sin merge, sin despliegue.** `main` intacto.
- Trabajo sin rastrear o modificado, intencionalmente sin commitear.

---

## 4. Recomendación de aceptación

**ACEPTAR como candidato de publicación**, sujeto a autorización explícita del coordinador para desplegar en GitHub Pages. No quedan defectos funcionales, desbordamientos de página ni errores de ejecución pendientes.

---

## Fin del informe QG06
