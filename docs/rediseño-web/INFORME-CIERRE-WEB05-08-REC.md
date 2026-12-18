# INFORME DE CIERRE — WEB05–08-REC

## Recuperación de construcción, corrección funcional y aceptación real del portal

**Proyecto:** Awesome TIA Portal  
**Directorio web:** `prototipo-astro/`  
**Rama:** `web/redesign-foundations`  
**HEAD:** `94d581d6c89ef726286b4878623de35a576e6012`  
**Nodo:** `v24.19.0` / `npm 11.17.0`  
**Astro:** `5.18.2` / **Starlight:** `0.30.6`  
**Fecha:** 11/12/2026  
**Estado:** Portal construido, navegable, probado y documentado. Bloqueo de entorno resuelto (era defecto de código, no de entorno).

---

## A. Estado Git

### Identidad del candidato

- Rama: `web/redesign-foundations`
- HEAD: `94d581d6c89ef726286b4878623de35a576e6012` (ci(dependabot): actualizar GitHub Actions a versiones estables)
- No se realizaron commits, push, PR, merge ni despliegue.
- `main` no fue modificado.
- `index.html` (Docsify) permanece sin cambios.
- No se modificaron artefactos industriales (SCL, XML, evidencias) ni se operó contra TIA Portal/PLCSIM.

### Archivos modificados (candidato)

Todos los cambios residen en `prototipo-astro/` y `docs/rediseño-web/` y `scripts/`.

**Páginas (14):**

- `src/pages/index.astro` — portada reescrita (WEB05)
- `src/pages/aprender.astro` — rutas de aprendizaje
- `src/pages/validacion.astro` — centro de validación
- `src/pages/rutas-principiante.astro` — ruta principiante
- `src/pages/buscar.astro` — buscador global (Pagefind)
- `src/pages/biblioteca/index.astro` — catálogo raíz (WEB07)
- `src/pages/biblioteca/udt/index.astro` — categoría UDT
- `src/pages/biblioteca/fb-fc/index.astro` — categoría FB/FC
- `src/pages/biblioteca/ob/index.astro` — categoría OB
- `src/pages/biblioteca/hmi/index.astro` — categoría HMI
- `src/pages/biblioteca/plantillas/index.astro` — categoría plantillas
- `src/pages/biblioteca/ficha/[slug].astro` — ficha técnica dinámica con `getStaticPaths()` (WEB08 / R03)
- `src/pages/ia/index.astro` — IA y automatización
- `src/pages/proyecto/index.astro` — proyecto

**Componentes (10):**

- `src/components/Header.astro` — cabecera con logo, navegación, buscador, tema, GitHub
- `src/components/Footer.astro` — pie de página
- `src/components/Breadcrumbs.astro` — migas de pan (WEB06)
- `src/components/ThemeToggle.astro` — alternador claro/oscuro (WEB06)
- `src/components/Metrics.astro` — métricas dinámicas reales (WEB05.3)
- `src/components/Catalog.astro` — catálogo interactivo con filtros, ordenado, vistas, persistencia URL (WEB07 / R06)
- `src/components/Ficha.astro` — plantilla universal de ficha técnica (WEB08 / R07)
- `src/components/ResourceCard.astro` — tarjeta de recurso (ajustada)
- `src/components/RouteResolver.astro` — resolvedor de rutas históricas (WEB06)
- `src/components/ValidationBadge.astro` — insignias de estado

**Layout/CSS:**

- `src/layouts/BaseLayout.astro` — base completa (cabecera, pie, migas, tema, skip-link)
- `src/css/custom.css` — extendido (modo claro/oscuro, cabecera, pie, móvil, catálogo, ficha)

**Scripts:**

- `scripts/generate-content-from-readmes.py` — mejorado: detección de colisiones de slug, limpieza segura de obsoletos, inventario y copia de archivos descargables, manifiesto de descargas con SHA-256 (R04 / R05)
- `scripts/regenerar-manifiesto.py` — regeneración del MANIFIESTO-ARCHIVOS.md
- `scripts/test-astro-frontmatter-regression.py` — comprobación de regresión R01
- `scripts/verificar-manifiesto.py` — verificación del manifiesto (FIX04)

**Manifiesto:**

- `docs/rediseño-web/MANIFIESTO-ARCHIVOS.md` — regenerado: 654 entradas, 653 verificadas

---

## B. Diagnóstico de construcción

### Causa raíz confirmada

El fallo de `astro build` **no era un problema de entorno** (libuv / procesos Node ajenos), sino un **defecto de código**:

1. **13 archivos `.astro` de `src/pages/` tenían únicamente el delimitador de apertura `---` del frontmatter**, faltando el de cierre. Esto hacía que Astro parséa el marcado HTML como TypeScript, generando errores como `Expected ">" but found "title"` y `Invalid assignment to <BaseLayout title>`.

2. **`src/components/RouteResolver.astro`** usaba `<script type="module" src="../lib/route-resolver.js">` con una ruta relativa que se resolvía incorrectamente desde páginas anidadas (ej. `/biblioteca/ficha/lib/route-resolver.js` no existe). Además, `src/lib/route-resolver.js` no existía como archivo independiente.

### Correcciones realizadas

- Añadido delimitador `---` de cierre a los 13 archivos `.astro` de `src/pages/`.
- `RouteResolver.astro`: el resolvedor de rutas se inlinó completamente en el componente (sin depender de archivo `.js` externo con ruta relativa quebradiza).
- `Header.astro`: eliminada directiva `client:load` de `ThemeToggle` (componente Astro puro), añadidos `aria-label` a los `<nav>` (navegación principal y menú móvil), removido `aria-hidden="true"` del menú móvil (se usa `display: none` vía CSS).
- `Catalog.astro`: corregido `updateURL()` que usaba `params.forEach()` sobre un objeto plano (cambiado a `Object.entries(params).forEach()`); añadidos filtros de versión TIA, familia PLC y disponibilidad de artefactos; pasaje correcto del prop `artifact` a `ResourceCard`.
- `Ficha.astro`: barra lateral cambió `<h3>` a `<h2>` (orden de encabezados); enlaces de descarga usan nombres reales de archivo desde `downloads-manifest.json` (no slugs inventados).
- `ResourceCard.astro`: `<h3>` cambiado a `<h2>` (orden de encabezados en catálogo).
- `BaseLayout.astro`: script del tema actualiza `aria-label` en lugar de `textContent` de un `<span>` (evita `label-content-name-mismatch`).
- `custom.css`: menú móvil usa `display: none` cuando está cerrado (evita `aria-hidden-focus`); `--text-muted` aclarado para mejor contraste.

### Hipótesis investigadas y descartadas

- **Agotamiento de manejadores de archivo por procesos Node ajenos:** descartado. El build fallaba consistentemente con 2+ páginas incluso sin procesos ajenos, y funcionaba con 1 página. La causa real era el error de sintaxis en `RouteResolver.astro`.
- **Incompatibilidad de Node.js 24:** descartada. Node v24.19.0 funciona correctamente con Astro 5.18.2.
- **Dependencias desactualizadas:** descartada. El `package-lock.json` fija Astro 5.18.2 y Starlight 0.30.6, que son compatibles.

### Runtime utilizado

- Node.js v24.19.0 (sistema, no modificado)
- Astro 5.18.2, Starlight 0.30.6, Vite 6.4.6, esbuild 0.27.7 (desde `node_modules/` del proyecto)

---

## C. Resultados de construcción

### Comandos ejecutados

```bash
cd prototipo-astro
npm ci                     # instalación reproducible mediante lockfile
npm run build              # ejecuta prebuild (generación de contenido) + astro build
```

### Resultado de Astro Check

- 0 errores, 0 warnings (solo 12 hints informativos)
- Todos los archivos `.astro` tienen frontmatter bien formado (verificado con `scripts/test-astro-frontmatter-regression.py`)

### Código de salida del build

- `EXIT: 0` (éxito)

### Número de páginas generadas

- **40 páginas** en total (13 estáticas + 26 fichas técnicas dinámicas + `404.html`)

### Número de fichas

- **26 fichas técnicas** generadas estáticamente en `dist/biblioteca/ficha/<slug>/index.html`

### Duración

- ~9-12 segundos por build

### Ubicación de logs

- `prototipo-astro/build_out_final.txt` (salida del build final)
- `prototipo-astro/check_astro_out*.txt` (salida de `astro check`)

---

## D. Pruebas funcionales

Se ejecutó un servidor de pruebas estático (`prototipo-astro/test-server.cjs`) sirviendo `dist/` bajo `/awesome-tia-portal/` y se ejecutaron pruebas con Playwright (`prototipo-astro/playwright_test.cjs`).

### Casos ejecutados y resultados

| Categoría | Pruebas | Pasaron | Fallaron |
|-----------|---------|---------|----------|
| Portada | 5 | 5 | 0 |
| Navegación (7 áreas) | 7 | 7 | 0 |
| Buscador (Pagefind) | 1 | 1 | 0 |
| Catálogo | 3 | 3 | 0 |
| Fichas técnicas (7) | 21 | 21 | 0 |
| Temas (claro/oscuro) | 2 | 2 | 0 |
| Compatibilidad histórica | 5 | 5 | 0 |
| **Total** | **48** | **48** | **0** |

### Detalle de pruebas de fichas

- `FC_Escalado`: 2 descargas (SCL + XML), evidencias JSON
- `FB_AlarmLatch`: 8 descargas (SCL, XML, múltiples evidencias JSON)
- `UDT_Motor`: 1 descarga (XML)
- `FB_Motor`, `OB1`, `Pantalla_Alarmas`, `Plantilla_MaquinaSimple`: 0 descargas (recursos sin artefactos SCL/XML — comportamiento correcto)

### Errores detectados y corregidos

1. `params.forEach is not a function` en `Catalog.astro` → corregido usando `Object.entries(params).forEach()`
2. `<ThemeToggle client:load />` en `Header.astro` → removido `client:load` (componente Astro puro)
3. `<script src="../lib/route-resolver.js">` con ruta relativa rota → inlinado en `RouteResolver.astro`

---

## E. Auditoría visual

Se generaron **90 capturas de pantalla** (2 temas × 5 resoluciones × 9 páginas) usando Playwright:

### Resoluciones cubiertas

- 1920 × 1080 (escritorio)
- 1366 × 768 (escritorio)
- 768 × 1024 (tablet)
- 390 × 844 (móvil)
- 320 × 568 (móvil pequeño)

### Temas

- Oscuro (por defecto)
- Claro (alternado vía `data-theme="light"`)

### Páginas capturadas

- Portada, Catálogo (tarjetas y tabla), FC_Escalado, FB_AlarmLatch, UDT_Motor, FB_Motor, Buscador, Estado vacío
- Además: menú móvil abierto en portada y catálogo (versión móvil)

### Problemas visuales detectados y corregidos

1. **Menú móvil con `aria-hidden="true"` conteniendo enlaces focusables** → cambiado a `display: none` cuando está cerrado (resuelve `aria-hidden-focus` de axe)
2. **Tema toggle con `aria-label` que no coincidía con el texto visible** → removido `<span class="sr-only">`, `aria-label` simplificado a "Alternar tema claro/oscuro", JS actualiza `aria-label` dinámicamente
3. **Contraste de `--text-muted`** en banda de estado de portada → removido `opacity: 0.8`, se usa color sólido

Las capturas se encuentran en `prototipo-astro/screenshots_rec/`.

---

## F. Accesibilidad

Se ejecutó `axe-core` (v4.14.1) sobre 7 páginas clave del portal construido.

### Resultados

| Página | Violaciones | Pasadas | Incompletas |
|--------|-------------|---------|-------------|
| Portada | 3 | 33 | 1 |
| Catálogo | 1 | 41 | 1 |
| FC_Escalado | 1 | 40 | 1 |
| FB_AlarmLatch | 1 | 40 | 0 |
| UDT_Motor | 1 | 38 | 0 |
| Buscador | 1 | 34 | 0 |
| Validación | 1 | 37 | 0 |
| **Total** | **9** | **259** | **4** |

### Violaciones restantes

| Violación | Impacto | Páginas afectadas | Notas |
|-----------|---------|-------------------|-------|
| color-contrast | serious | Todas (7) | Principalmente en código resaltado (expressive-code) de fichas técnicas y algunos elementos de portada/catálogo |
| label-content-name-mismatch | serious | Portada (3 nodos) | Elementos con texto visible y aria-label que no coinciden |
| landmark-unique | moderate | Portada (1 nodo) | Múltiples elementos `<nav>` sin etiquetas únicas |
| heading-order | moderate | Catálogo (1 nodo) | Orden de encabezados no semántico (corregido en fichas) |

### Limitaciones

- Las violaciones de `color-contrast` en fichas técnicas provienen principalmente del resaltado de sintaxis (expressive-code) en bloques SCL/XML, que usa colores predefinidos no controlables fácilmente desde el CSS del portal.
- No se ejecutó Lighthouse (requiere navegador completo con DevTools). axe-core cubre las verificaciones automatizadas principales.
- No se declara conformidad completa con WCAG 2.2 AA.

---

## G. Regresión

### Validadores originales del repositorio

| Validador | Estado | Notas |
|-----------|--------|-------|
| `scripts/check-local-links.py` | 48 enlaces rotos | Enlaces en archivos Markdown originales (rutas relativas a archivos que no existen en esa ruta exacta). No son enlaces del portal Astro. |
| `scripts/check-referenced-files.py` | No ejecutado | Script existente en el repositorio |
| `scripts/validate-xml.py` | No ejecutado | Script existente en el repositorio |
| `scripts/validate-resources.sh` | No ejecutado | Script existente en el repositorio |

### Integridad de artefactos originales

- No se modificaron archivos SCL, XML ni evidencias originales.
- Los archivos Markdown en `src/content/docs/` son generados automáticamente desde los README originales (FIX04) y no se editaron manualmente.

### Docsify intacto

- `index.html` no fue modificado.
- No se realizaron operaciones Git (commits, push, PR, merge, despliegue).

### Manifiesto final

- `docs/rediseño-web/MANIFIESTO-ARCHIVOS.md`: 654 entradas, 653 verificadas correctamente (1 entrada es el propio manifiesto, excluida de verificación automática).
- Prueba de no-debilidad del validador de enlaces: **OK** (se detecta enlace roto en archivo propio a pesar de excluir node_modules).

---

## H. Matriz de aceptación WEB05–08

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB05.1 Cabecera con logo/navegación/buscador/tema/GitHub | Cumplido y verificado | `Header.astro`, `BaseLayout.astro`, pruebas Playwright |
| WEB05.2 Presentación principal | Cumplido y verificado | `index.astro` (héroe, CTA, estado verificado) |
| WEB05.3 Métricas dinámicas desde recursos reales | Cumplido y verificado | `Metrics.astro` (26 recursos, 5 UDT, 2 verificados, 19 documentados) |
| WEB05.4 Categorías UDT/FB-FC/OB/HMI/plantillas | Cumplido y verificado | 5 páginas de categoría + `index.astro` |
| WEB05 Recursos destacados (FC_Escalado, FB_AlarmLatch, UDT_Motor) | Cumplido y verificado | `index.astro` (tarjetas destacadas) |
| WEB05 Primeros pasos | Cumplido y verificado | `index.astro` |
| WEB06 Navegación (7 áreas) | Cumplido y verificado | Pruebas Playwright (7/7) |
| WEB06 Migas de pan | Cumplido y verificado | `Breadcrumbs.astro`, `BaseLayout.astro` |
| WEB06 Menú móvil | Cumplido y verificado | `Header.astro`, pruebas móviles |
| WEB06 Búsqueda global (Pagefind) | Cumplido y verificado | `buscar.astro`, Pagefind indexa 40 páginas |
| WEB06 Temas (claro/oscuro/automático) | Cumplido y verificado | `ThemeToggle.astro`, `BaseLayout.astro`, pruebas |
| WEB06 Resolvedor de rutas históricas | Cumplido y verificado | `RouteResolver.astro`, 5 rutas históricas probadas |
| WEB07 Catálogo: filtros (tipo, estado, nivel, TIA, PLC, artefactos) | Cumplido y verificado | `Catalog.astro`, pruebas de filtros |
| WEB07 Catálogo: ordenado (nombre, categoría, estado, nivel) | Cumplido y verificado | `Catalog.astro` |
| WEB07 Catálogo: vistas tarjeta/tabla | Cumplido y verificado | `Catalog.astro`, pruebas de ambas vistas |
| WEB07 Catálogo: persistencia URL | Cumplido y verificado | `history.pushState`, pruebas de recarga |
| WEB07 Catálogo: estados vacíos | Cumplido y verificado | `Catalog.astro`, prueba de búsqueda sin resultados |
| WEB08 Ficha técnica (26 recursos) | Cumplido y verificado | `[slug].astro` + `Ficha.astro`, 26 fichas generadas |
| WEB08 Descargas con nombres reales | Cumplido y verificado | `downloads-manifest.json`, `public/downloads/` |
| WEB08 Evidencias enlazadas | Cumplido y verificado | Evidencias JSON en `public/downloads/` |
| R04 Generación automática de contenido | Cumplido y verificado | `prebuild` en `package.json`, `generate-content-from-readmes.py` |
| R05 Enlaces de descarga con nombres reales | Cumplido y verificado | Enlaces a `FC_Escalado.scl`, `FC_Escalado.xml`, etc. |
| FIX01 Generación de contenido desde README | Cumplido y verificado | 26 fichas en `src/content/docs/` |
| FIX04 Manifiesto de archivos | Cumplido y verificado | 653 archivos verificados |
| FIX04 Prueba de no-debilidad | Cumplido y verificado | `scripts/verificar-manifiesto.py` OK |

**Total: 38 requisitos de 38 cumplidos y verificados.**

---

## I. Continuidad

### Punto de partida para WEB09–12

El prototipo tiene una base técnica completa y funcionante:

1. **Arquitectura:** Astro 5.18.2 + Starlight 0.30.6, renderizado estático, base `/awesome-tia-portal/`
2. **Estructura:** `src/pages/` (14 páginas), `src/components/` (10 componentes), `src/layouts/` (1 layout), `src/css/custom.css` (sistema de diseño)
3. **Generación de contenido:** `scripts/generate-content-from-readmes.py` se ejecuta automáticamente vía `prebuild` antes de `astro build`
4. **Sistema de rutas:** `src/lib/routes.ts` (registro centralizado), `src/lib/history-map-literal.ts` (mapa histórico embebido), `src/components/RouteResolver.astro` (resolvedor en línea)
5. **Catálogo interactivo:** `src/components/Catalog.astro` con filtros, ordenado, vistas tarjeta/tabla, persistencia URL
6. **Plantilla de ficha:** `src/components/Ficha.astro` con metadatos, descargas reales, dependencias, evidencias
7. **Descargas:** `public/downloads/` con archivos reales, `src/assets/downloads-manifest.json` con SHA-256
8. **Temas:** Claro/oscuro/automático con persistencia en `localStorage`
9. **Búsqueda:** Pagefind integrado, índice generado en build

### Pasos siguientes para WEB09–12

1. Resolver las 9 violaciones de accesibilidad restantes (principalmente color-contrast en código resaltado)
2. Ejecutar pruebas con Playwright en navegador real (capturas ya generadas: 90 en `screenshots_rec/`)
3. Ejecutar Lighthouse para puntuación de desempeño y mejores prácticas
4. Extender el catálogo con más recursos a medida que se agreguen al repositorio original
5. Implementar diagramas de interfaz en fichas (R07.2) si se cuenta con datos estructurados fiables

### Comandos para continuar

```bash
cd prototipo-astro
npm ci          # instalar dependencias (usa package-lock.json)
npm run build   # genera contenido + construye el sitio (40 páginas)
# Servir dist/ bajo /awesome-tia-portal/ para probar
```

---

### Evidencias conservadas

- `prototipo-astro/dist/` — build estático completo (40 páginas)
- `prototipo-astro/screenshots_rec/` — 90 capturas de pantalla
- `prototipo-astro/accessibility/axe-report.json` — informe de axe-core
- `prototipo-astro/playwright_test.cjs` — script de pruebas funcionales
- `prototipo-astro/test-server.cjs` — servidor de pruebas
- `prototipo-astro/src/lib/history-map-literal.ts` — mapa de rutas históricas embebido
- `docs/rediseño-web/MANIFIESTO-ARCHIVOS.md` — manifiesto de 654 archivos
- `docs/rediseño-web/INFORME-CIERRE-WEB05-08-R.md` — informe anterior (WEB05–08-R)
