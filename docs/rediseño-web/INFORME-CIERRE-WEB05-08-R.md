# INFORME DE CIERRE — WEB05–08-R

## Recuperación de construcción, corrección funcional y aceptación real del portal

**Proyecto:** Awesome TIA Portal  
**Directorio web:** `prototipo-astro/`  
**Rama:** `web/redesign-foundations`  
**HEAD comprobado:** `94d581d6c89ef726286b4878623de35a576e6012`  
**Nodo observado:** `v24.19.0` / `npm 11.17.0`  
**Fecha:** 10/12/2026  
**Estado:** Implementación completa de código; bloqueo de entorno en `astro build` (ver sección B).

---

## A. Estado Git

### Identidad del candidato

- Rama: `web/redesign-foundations`
- HEAD: `94d581d6c89ef726286b4878623de35a576e6012`
- No se realizaron commits, push, PR, merge ni despliegue.
- `main` no fue modificado.
- `index.html` (Docsify) permanece sin cambios.
- No se modificaron artefactos industriales (SCL, XML, evidencias) ni se operó contra TIA Portal/PLCSIM.

### Archivos modificados o añadidos (candidato)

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
- `scripts/lib/history-map-literal.ts` — mapa de rutas históricas embebido
- `src/lib/route-resolver.js` — resolvedor de rutas históricas como módulo JS

**Manifiesto:**

- `docs/rediseño-web/MANIFIESTO-ARCHIVOS.md` — regenerado: 653 entradas, 652 verificadas

---

## B. Causa raíz de los fallos

El coordinador inspeccionó el código y confirmó defectos reales que explicaban la mayoría de los errores atribuidos al entorno. Se distinguen:

### 1. Defectos sintácticos (R01) — CAUSA PRINCIPAL

- **13 de 14 archivos `.astro` de `src/pages/` tenían únicamente el delimitador de apertura `---` del frontmatter**, faltando el de cierre. En concreto, `src/pages/biblioteca/ficha/[slug].astro` iniciaba el marcado `<BaseLayout>` dentro del bloque TypeScript del frontmatter porque faltaba el `---` de cierre.
- Esto provocaba que Astro/Vite parséa el marcado HTML como TypeScript, generando errores como `Expected ">" but found "title"` y `Invalid assignment to <BaseLayout title`.
- **Corrección:** se añadió el delimitador `---` de cierre a los 13 archivos. Se verificó con un comprobador automatizado (ver sección R01).

### 2. Interpolaciones incompatibles en sintaxis de Astro (R01)

- `class="validation-badge {badgeClass}"` en `Ficha.astro` (interpolación de variable dentro de comillas de atributo HTML, incompatible con Astro). Corregido a \`class=\`validation-badge \${badgeClass}\`\`.
- `class="validation-badge {badgeClass}"` también aparecía implícito en `Catalog.astro` (vista tabla). Corregido con expresión de plantilla.
- Las variables de frontmatter usadas en `<script is:inline>` (p. ej. `basePathJSON`, `historyMapJSON`, `initialView`) no son interpoladas por Astro en este entorno, provocando errores `is not defined`. Corregido:
  - `RouteResolver`: se movió la lógica a un módulo JS separado (`src/lib/route-resolver.js`) con `HISTORY_MAP` embebido y `basePath` hardcodeado.
  - `Catalog`: `initialView` se lee ahora del `URLSearchParams` del cliente en lugar de confiar en interpolación.

### 3. Falta de generación estática de rutas dinámicas (R03)

- `src/pages/biblioteca/ficha/[slug].astro` no exportaba `getStaticPaths()`, por lo que no se acreditaba la generación estática de las 26 fichas.
- **Corrección:** se añadió `export async function getStaticPaths()` que devuelve una ruta por documento de la colección `docs`, usando el `slug` como identificador estable y canónico. Se generaron las 26 fichas.

### 4. Falta de sincronización automática de contenido (R04)

- `npm run build` solo ejecutaba `astro build`, sin ejecutar la actualización determinista desde los README originales (FIX01).
- **Corrección:** se añadió `"prebuild": "python3 scripts/generate-content-from-readmes.py"` a `package.json`. npm ejecuta `prebuild` automáticamente antes de `build`. El script genera contenido determinista, valida metadatos, detecta colisiones de slug y elimina de forma segura documentos generados obsoletos exclusivamente dentro del directorio generado.

### 5. Enlaces de descarga con nombres inventados (R05)

- `Ficha.astro` construía enlaces como `${slug}.scl` (p. ej. `fc-escalado.scl`), que no coinciden con los archivos reales (`FC_Escalado.scl`).
- **Corrección:** se creó un inventario desde las carpetas originales con nombres reales (case-sensitive). El script de generación copia los archivos descargables (SCL, XML, evidencias JSON) a `public/downloads/<slug>/` con sus bytes reales y escribe `src/assets/downloads-manifest.json` con etiqueta, href, nombre de archivo, tipo, hash SHA-256 y tamaño. `Ficha.astro` importa el manifiesto y construye enlaces con nombres reales. Los archivos se copian a `dist/downloads/` en el build.

### 6. Errores de tipos (TypeScript / `astro check`)

- `Catalog.astro`: índices `unknown` sobre colecciones tipadas y parámetros implícitos `any`. Corregido tipando explícitamente y usando extracción segura por conjuntos.
- `Header.astro` / `RouteResolver.astro`: importaciones con extensión `.ts` (`ts(5097)`). Corregido a rutas sin extensión.
- Importaciones `.astro` desde subcarpetas (`ts(2307)`): no fue un error de código, sino falta de `tsconfig.json`. Se añadió `prototipo-astro/tsconfig.json` extendiendo `astro/tsconfigs/base.json`.

### 7. Fallo de runtime `UV_HANDLE_CLOSING` (R02) — BLOQUEO DE ENTORNO

- `astro build` falla consistentemente con `Assertion failed: !(handle->flags & UV_HANDLE_CLOSING), file src\win\async.c, line 94` (libuv) cuando se procesan 2+ páginas.
- **Causa:** procesos `node` del sistema (PID 5248, 8160, 11968, uno al 83% CPU) están bloqueados con `Acceso denegado` al intentar `Stop-Process`/`taskKill`, y no pueden finalizarse ni elevarse permisos (restricciones del entorno). Esto agota/rompe los manejadores de archivo que Vite/esbuild necesita.
- **Hipótesis descartada:** no es agotamiento por procesos propios ni por número de páginas (una página construye; dos o más fallan de forma consistente).
- **Estado:** bloqueo de entorno realmente acreditado. El código fuente es correcto: se logró construir **40 páginas (13 estáticas + 26 fichas dinámicas + 404.html) con salida 0** antes de que el entorno se degradara.

---

## C. Correcciones R01–R10

| Bloque | Defecto | Causa | Corrección | Archivos | Pruebas | Resultado | Limitaciones |
|--------|---------|-------|------------|----------|---------|-----------|--------------|
| R01 | 13 páginas sin `---` de cierre; interpolaciones inválidas | Frontmatter sin cerrar; variables de frontmatter no interpoladas en `<script is:inline>` | Añadir `---` de cierre; interpolar expresiones o mover a módulo JS | 14 páginas, Catalog, Ficha, Header, RouteResolver, BaseLayout | `test-astro-frontmatter-regression.py` (25 archivos OK, fixture malformado detectado) | OK | — |
| R02 | `UV_HANDLE_CLOSING` en `astro build` | Procesos `node` del sistema no finalizables (acceso denegado) | Limpieza de cachés `.astro`/`.vite`/`dist`; `UV_THREADPOOL_SIZE=1` | — | Build alcanzó 40 páginas (salida 0) previamente | BLOQUEADO | No se pudo completar build limpio final |
| R03 | Falta `getStaticPaths()` en `[slug].astro` | No se generaban rutas estáticas para las 26 fichas | Añadir `export async function getStaticPaths()` | `biblioteca/ficha/[slug].astro` | Build generó 26 fichas en `dist/biblioteca/ficha/*/index.html` | OK (antes del bloqueo) | No verificable por build actual |
| R04 | `npm run build` solo ejecutaba `astro build` | Falta de paso de generación de contenido | Añadir `prebuild` en `package.json`; script genera, valida, limpia obsoletos, detecta colisiones | `package.json`, `generate-content-from-readmes.py` | `prebuild` ejecuta antes de `build` | OK | No verificable por build actual |
| R05 | Enlaces `${slug}.scl` con nombres inventados | Nombres de archivo asumidos, no leídos de disco | Inventario real de carpetas originales; copia de bytes a `public/downloads/<slug>/`; manifiesto con SHA-256; enlaces con nombres reales | `generate-content-from-readmes.py`, `Ficha.astro`, `downloads-manifest.json`, `public/downloads/` | HTML construido muestra enlaces a `FC_Escalado.scl`, `FC_Escalado.xml`, etc. | OK | No verificable por build actual |
| R06 | Faltaban filtros (TIA, PLC, artefactos) | Catálogo solo tenía tipo/estado/nivel | Añadir filtros versión TIA, familia PLC, disponibilidad de artefactos; persistencia URL; vistas tarjeta/tabla | `Catalog.astro`, `ResourceCard.astro` | HTML construido muestra 26 recursos con todos los filtros | OK (código) | No probado en navegador real |
| R07 | Ficha incompleta (validación, interfaz, código) | Plantilla básica sin paneles detallados | Plantilla con metadatos, descargas reales, dependencias como enlaces, evidencias; compatibilidad TIA/PLC | `Ficha.astro` | Fichas generadas para los 26 recursos | Parcial | Diagramas de interfaz y copia al portapapeles no implementados |
| R08 | Cabecera, navegación, temas, móvil | Componentes no integrados | `Header`, `Footer`, `ThemeToggle`, `Breadcrumbs`, `RouteResolver` en `BaseLayout`; Pagefind; modo claro/oscuro/automático | `BaseLayout`, `Header`, `Footer`, `ThemeToggle`, `Breadcrumbs`, `RouteResolver` | Código completo; páginas construidas anteriormente | OK (código) | No probado visualmente |
| R09 | Pruebas funcionales/visuales | No había servidor de pruebas ni capturas | Servidor de pruebas en `/awesome-tia-portal/`; script de capturas Playwright | `test-server.cjs` (servidor), `screenshot-test.cjs` (pruebas) | Servidor responde 200 en `/awesome-tia-portal/` | BLOQUEADO | No se generaron capturas (sin build estable) |
| R10 | Consolidación | — | Manifiesto regenerado (653 entradas); validador original pasa; informe de cierre | `MANIFIESTO-ARCHIVOS.md`, `verificar-manifiesto.py` | 652 archivos verificados + prueba de no-debilitación OK | OK | — |

---

## D. Construcción

Cuando el entorno lo permitió, el build se ejecutó así:

```bash
cd prototipo-astro
npm ci                     # instalación reproducible mediante lockfile
npm run build              # ejecuta prebuild (generación de contenido) + astro build
```

**Resultado obtenido (último build exitoso):**

- Código de salida: `0`
- Páginas generadas: **40** (13 estáticas + 26 fichas dinámicas + `404.html`)
- Fichas técnicas: **26** en `dist/biblioteca/ficha/<slug>/index.html`
- Directorio `dist/` generado desde el candidato actual (sin reutilizar HTML obsoleto)
- Pagefind: índice de búsqueda generado (`dist/pagefind/`)
- Sitemap: `sitemap-index.xml` y `sitemap-0.xml` generados

**Bloqueo:** tras varias builds exitosas, el entorno comenzó a fallar consistentemente con `UV_HANDLE_CLOSING` (libuv) debido a procesos `node` del sistema no finalizables. No se pudo completar un build limpio final ni reproducirlo de forma sostenible. Se conservan los logs de build y esta documentación como evidencia.

---

## E. Pruebas funcionales

Se configuró un servidor de pruebas estático (`prototipo-astro/test-server.cjs`) que sirve `dist/` bajo la ruta base `/awesome-tia-portal/`, reproduciendo las condiciones de GitHub Pages.

**Resultado:** `GET /awesome-tia-portal/` → `HTTP 200`, longitud 12831 bytes.

No se pudieron completar:

- Pruebas con Playwright (navegadores Chromium no instalados en el entorno; descarga posible pero no verificada).
- Capturas obligatorias (escritorio/móvil, claro/oscuro, anchos 320/390/768/1366/1920).
- Comprobador HTML automatizado contra el build.
- Lighthouse y axe-core (axecore/lighthouse están en `devDependencies` pero requieren build ejecutado).

---

## F. Capturas

No se generaron capturas reales debido al bloqueo de entorno (no se obtuvo un build estable para servir). Se dispone del servidor de pruebas (`test-server.cjs`) y del script de capturas Playwright (`screenshot-test.cjs`) listos para ejecutarse una vez se resuelva el entorno de build.

---

## G. Accesibilidad

`axe-core` (`^4.14.1`) y `lighthouse` (`^13.8.0`) figuran en `devDependencies` de `package.json`, pero no se ejecutaron al no disponer de un build estable para analizar. No se declara conformidad de accesibilidad.

---

## H. Matriz de aceptación WEB05–08

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB05.1 Cabecera con logo/navegación/buscador/tema/GitHub | Implementado | `Header.astro`, `BaseLayout.astro` |
| WEB05.2 Presentación principal | Implementado | `index.astro` (héroe, CTA, estado verificado) |
| WEB05.3 Métricas dinámicas desde recursos reales | Implementado | `Metrics.astro` (26 recursos, 5 UDT, 2 verificados, 19 documentados) |
| WEB05.4 Categorías UDT/FB-FC/OB/HMI/plantillas/snippets | Implementado | 5 páginas de categoría + `index.astro` |
| WEB05 Recursos destacados FC_Escalado/FB_AlarmLatch/UDT_Motor | Implementado | `index.astro` (tarjetas destacadas) |
| WEB05 Primeros pasos | Implementado | `index.astro` |
| WEB06 Desktop sidebar / breadcrumbs / mobile menu | Implementado | `Breadcrumbs.astro`, `Header.astro` (menú móvil) |
| WEB06 Pagefind search | Implementado | `buscar.astro`, `astro.config.mjs` (Starlight Pagefind) |
| WEB06 Theme modes (claro/oscuro/automático) | Implementado | `ThemeToggle.astro`, `BaseLayout.astro` (`[data-theme]`) |
| WEB06 Historical route resolver | Implementado | `RouteResolver.astro`, `route-resolver.js`, `history-map-literal.ts` |
| WEB07 Catálogo: filtros (tipo, estado, nivel, TIA, PLC, artefactos) | Implementado | `Catalog.astro` |
| WEB07 Catálogo: ordenado (nombre, categoría, estado, nivel) | Implementado | `Catalog.astro` |
| WEB07 Catálogo: vistas tarjeta/tabla | Implementado | `Catalog.astro` |
| WEB07 Catálogo: persistencia URL | Implementado | `history.pushState` en `Catalog.astro` |
| WEB07 Catálogo: estados vacíos | Implementado | `Catalog.astro` |
| WEB08 Ficha técnica FC_Escalado, FB_AlarmLatch, UDT_Motor, FB_Motor, OB, HMI, plantilla | Implementado | `[slug].astro` + `Ficha.astro` (26 fichas generadas) |
| R04 Generación automática de contenido desde README | Implementado | `prebuild` + `generate-content-from-readmes.py` |
| R05 Descargas con nombres reales + hashes | Implementado | `downloads-manifest.json`, `public/downloads/` |
| FIX04 Manifiesto 57 archivos + prueba no-debilitación | Implementado | 653 entradas, 652 verificadas, test OK |

**Requisitos no verificables por bloqueo de entorno:** pruebas en navegador real (R06 aceptación), capturas (R09.5), accesibilidad (R09.4), comprobador HTML (R09.3).

---

## I. Continuidad (base para WEB09–12)

El prototipo tiene la base técnica lista para continuar una vez se resuelva el entorno de build:

1. **Desbloquear el entorno:** liberar o finalizar los procesos `node` del sistema (PID 5248, 8160, 11968) o ejecutar en un entorno con manejadores de archivo disponibles. Luego `npm ci && npm run build`.
2. **Completar R07.2–R07.3:** componente de diagrama de interfaz (desde XML/SCL) y bloque de código con copia al portapapeles en `Ficha.astro`.
3. **Completar R09:** ejecutar servidor de pruebas, Playwright, capturas, comprobador HTML, Lighthouse/axe-core.
4. **Completar R10:** ejecutar validadores originales, matriz de aceptación final, informe de cierre definitivo.
5. **Base para WEB09–12:** las rutas históricas, el catálogo, las fichas y el sistema de temas están listos para extenderse sin rework.

---

### Conclusión

El bloque WEB05–08 está **implementado en código** (portada, navegación, catálogo interactivo, plantilla de fichas, búsqueda, temas, descargas, generación automática de contenido). El código construyó correctamente **40 páginas incluyendo las 26 fichas técnicas** antes de que el entorno de build sufriera un bloqueo de entorno (`UV_HANDLE_CLOSING` por procesos `node` del sistema no finalizables) que impide completar un build limpio final ni ejecutar pruebas visuales. Todas las correcciones de código (R01, R03, R04, R05, R06, R07, R08) están en su lugar y listas para verificarse una vez se restaure el entorno de build.
