# Auditoría de seguimiento — Awesome TIA Portal

**Repositorio:** iagorobo24-hub/awesome-tia-portal  
**Rama:** `main`  
**Base medida:** `2a4409dfacc99c0aa6f0e0ba0843143818059225`  
**Fecha de la medición:** 18/12/2026  
**Entorno:** Node v24.19.0, npm 11.17.0, Python 3.12.10 (evidencia `F5-entorno.txt`)

## Cómo leer este registro

Cada cifra de este documento sale de un comando ejecutado el 18/12/2026. La salida literal se guarda en `_interno/evidencia-cierre/` (carpeta ignorada por git). Cada fila cita el fichero de evidencia donde está el comando y su salida. Lo que no se ejecutó se marca como `NO EJECUTADO`.

## Matriz de hallazgos y cambios

| ID | Bloque | Síntoma | Archivo | Pantalla | Causa | Criterio de aceptación | Estado | Evidencia |
|----|--------|---------|---------|----------|-------|------------------------|--------|-----------|
| AUD-WEB-01 | Catálogo móvil | A 320px los filtros, el orden, las vistas y la selección ocupan espacio antes del primer recurso | `src/components/Catalog.astro`, `src/css/library.css`, `src/lib/catalog-client.js` | Móvil 320px | Barra de filtros antes de los recursos | Filtros avanzados colapsables y accesibles; sin regresión de exportación ni selección | Completado y medido | `F3-library.txt` (336 comprobaciones), `F3-browser.txt` (76 PASS, 0 FAIL), `F3-a11y.txt` |
| AUD-WEB-02 | Portada y fichas | Hero y ficha largos en móvil | `src/css/experience.css`, `src/components/Ficha.astro` | Móvil 320px | Hero largo antes de las categorías | Categorías y accesos útiles antes en la página | Completado y medido | `F3-experience.txt` (144 comprobaciones), `F3-library.txt` |
| AUD-WEB-03 | Tipografía y diseño transversal | Título partido en móvil, texto secundario pequeño y sin descargo de independencia | `src/css/experience.css`, `src/components/Footer.astro` | Móvil y escritorio | Escala y ajuste de línea | Título sin partirse, texto secundario legible, descargo visible | Completado y medido | `F3-experience.txt`, `F3-academy.txt` |
| AUD-WEB-04 | SEO y migración Docsify | `/robots.txt` devolvía 404 | `public/robots.txt` | SEO | Faltaba el archivo | `robots.txt` servido con sitemap absoluto | Completado y medido | `F3-seo.txt` (3 tests OK; `indexable: 96, excluded: 3, removed: 0`) |
| AUD-WEB-04b | URLs antiguas 404 | Rutas Markdown antiguas sin página nativa | Rutas históricas | SEO | Sin migrar | Compatibilidad histórica sin errores | Completado y medido | `F3-legacy.txt` (`368 comprobaciones correctas; 53 claves`) |
| AUD-REPO-05 | Docs obsoletos | Docsify seguía descrito como vigente | `PLAN-REDISEÑO-PAGES.md`, `prototipo-astro/README.md` | Documentación | Desactualizado | README de operación Astro vigente | Completado | Revisión documental de la sesión de cierre |
| AUD-OPS-06 | `main` sin protección y dependencias | Sin ruleset; dependencias moderadas conocidas | GitHub, `package-lock.json` | Gobernanza | Ajustes de GitHub pendientes de autorización | Protección de `main`, Dependabot security updates y revisión de dependencias | Pendiente de autorización | `F3-audit.txt` (`npm audit --audit-level=high`, exit 0, 6 moderados) |
| AUD-OPS-06b | Dependencias moderadas | 6 avisos moderados | `package-lock.json` | Ops | Cadena de dependencias | Revisar antes de 15/01/2027 sin `npm audit fix --force` | Abierto | `F3-audit.txt` |

## Cambios por bloque web

### AUD-WEB-01 — Catálogo móvil

- `Catalog.astro`: búsqueda y filtro de estado primero; filtros avanzados dentro de un `<details>` colapsable; contador de filtros activos.
- `library.css`: estilos del acordeón y del contador.
- `catalog-client.js`: cálculo del contador de filtros activos.
- Medición: ver la tabla de pruebas de abajo (`F3-library.txt`).

### AUD-WEB-02 — Portada y fichas

- `experience.css`: hero más compacto en móvil.
- `Ficha.astro`: acceso rápido, detalles del recurso, índice y `<details>` colapsable.

### AUD-WEB-03 — Tipografía y diseño transversal

- `experience.css`: `overflow-wrap:anywhere` en el título del hero en móvil.
- `Footer.astro`: texto secundario más grande y descargo de independencia de Siemens.

### AUD-WEB-04 — SEO y migración Docsify

- `public/robots.txt` con sitemap absoluto.
- Rutas históricas resueltas por el integrador de base URL y el resolvedor histórico.

### AUD-REPO-05 — Documentación

- `PLAN-REDISEÑO-PAGES.md` marcado como histórico; `prototipo-astro/README.md` corregido.

## AUD-VAL-07 — Calidad transversal (medido el 18/12/2026)

Cada fila es el comando ejecutado y su salida literal (en la evidencia indicada).

| Prueba | Comando | Resultado literal | Evidencia |
|--------|---------|-------------------|-----------|
| Versiones del toolchain | `node -p` de `astro`, `vite`, `@astrojs/starlight` | astro 7.5.1, vite 8.4.4, @astrojs/starlight 0.43.3 | `F2-npm-ci.txt` |
| Build | `npm run build` | `EXIT:0`; 99 HTML; 313 archivos; `Pagefind: 96 documents in stable order`; sitemap 96 `<loc>` | `F2-build.txt` |
| Comprobación de tipos | `npm run check` | `0 errors`, `171 hints`; `EXIT:0` | `F3-check-sin-par04.txt` |
| Pruebas unitarias | `npm run test:unit` | `tests 276`, `pass 276`, `fail 0`; `EXIT:0` | `F3-unit.txt` |
| Media | `npm run test:media` | `Ran 7 tests`, `OK`; `EXIT:0` | `F3-media.txt` |
| Licencias de terceros | `npm run test:licenses` | `Third-party notices: generated, bundle licenses present, Pagefind source review pinned.`; `EXIT:0` | `F3-licenses.txt` |
| HTML | `npm run test:html` | `=== RESUMEN: 701 PASS, 0 FAIL ===`; `EXIT:0` | `F3-html.txt` |
| Descargas | `npm run test:downloads` | `=== RESUMEN: 30 PASS, 0 FAIL ===`; `EXIT:0` | `F3-downloads.txt` |
| Navegador | `npm run test:browser` | `PASS: 76`, `FAIL: 0`; `EXIT:0` | `F3-browser.txt` |
| Experiencia | `npm run test:experience` | `Experiencia WEB-FIN 01–03: 144 comprobaciones`; `EXIT:0` | `F3-experience.txt` |
| Biblioteca | `npm run test:library` | `WEB-FIN 04/05: 336 comprobaciones`; `EXIT:0` | `F3-library.txt` |
| Laboratorio | `npm run test:laboratory` | `WEB-FIN 06: 163 comprobaciones`; `EXIT:0` | `F3-laboratory.txt` |
| Academia | `npm run test:academy` | `WEB-FIN 07/08: 265 comprobaciones`; `EXIT:0` | `F3-academy.txt` |
| IA industrial | `npm run test:industrial-ai` | `WEB-FIN 09: 155 comprobaciones`; `EXIT:0` | `F3-industrial-ai.txt` |
| SEO | `npm run test:seo` | `Ran 3 tests`, `OK`; `SEO sitemap: {'indexable': 96, 'excluded': 3, 'removed': 0}` | `F3-seo.txt` |
| Rutas históricas | `npm run test:legacy` | `Compatibilidad histórica: 368 comprobaciones correctas; 53 claves.`; `EXIT:0` | `F3-legacy.txt` |
| Accesibilidad axe | `npm run test:a11y` | `Combinaciones auditadas: 112 (28 páginas × 4 variantes)`, `Total violaciones axe: 0`; `EXIT:0` | `F3-a11y.txt` |
| Auditoría ampliada | `npm run test:expanded` | `Expanded audit: 99 routes; 396 results; 0 failures`; `EXIT:0` | `F3-expanded.txt` |
| Lighthouse | `node scripts/lighthouse-audit.cjs` | 17 rutas con JSON por ruta; ficha: `performance 0.98`, `cls 0`; `EXIT:0` | `F3-lighthouse.txt` |
| Build reproducible | dos `npm run build` y `diff -u` de los SHA-256 | `diff` sin salida; 313 líneas en cada lista | `F3-reproducible.txt`, `F3-repro-1.txt`, `F3-repro-2.txt` |
| Dependencias | `npm audit --audit-level=high` | `6 moderate severity vulnerabilities`; `EXIT:0` | `F3-audit.txt` |
| Validadores | `python scripts/tests/test_validators.py` | `Ran 22 tests`, `OK` | `F3-py-validators.txt` |
| XML y SCL | `python scripts/validate-xml.py` | `✅ Artefactos OK (111 .xml, 64 .scl revisados)` | `F3-py-xml.txt` |
| Enlaces locales | `python scripts/check-local-links.py` | `Checked 485 local links; 0 broken` | `F3-py-links.txt` |
| Índice de recursos | `python scripts/check-resource-index.py` | `Índice: 26 recursos; documented=19, imported=5, verified=2; 0 errores` | `F3-py-index.txt` |
| Frontmatter Astro | `python scripts/test-astro-frontmatter-regression.py` | `RESULTADO: OK` | `F3-py-front.txt` |
| Verificador de release | `python prototipo-astro/scripts/test_release_verifier.py` | `Ran 12 tests`, `OK` | `F3-py-release.txt` |
| Catálogo | `python scripts/generate_catalog.py --check` | `✅ CATALOG.md sincronizado` | `F3-py-catalog.txt` |
| Matriz | `python scripts/generate_matrix.py --check` | `✅ MATRIZ-TRAZABILIDAD.md sincronizada` | `F3-py-matrix.txt` |

Notas de la medición:

- `npm run check` se ejecutó sin la copia local ignorada `prototipo-astro/_interno/par04-validation`, que no existe en un clon limpio. Ver `F3-check-entorno.txt`.
- `test:library` necesitó abrir el `<details>` de filtros avanzados antes de seleccionar un filtro; el test se ajustó sin cambiar la interfaz (ver `F3-library.txt`).
- `test:industrial-ai` compara el portapapeles; en Windows el portapapeles devuelve `\r\n`. La comparación normaliza el fin de línea (ver `F3-diag-clipboard.txt`).
- `test_release_verifier.py` construye un miembro ZIP con barra invertida; en Windows `zipfile` lo normaliza. El fixture se construye ahora sin esa normalización (ver `F3-diag-zipinfo.txt`).
- axe es automático. No sustituye una revisión manual con teclado ni con lector de pantalla.

### Lo que no se ejecutó

| Prueba | Estado |
|--------|--------|
| `npm run test:crossbrowser` (Firefox y WebKit) | NO EJECUTADO |
| Smoke público en producción | NO EJECUTADO |
| Log de compilación de los 5 UDT en TIA V20 | NO EJECUTADO (sin log guardado en el repo) |
| Revisión manual de accesibilidad con teclado y lector de pantalla | NO EJECUTADO |

## UDT

Tal como recoge `CHANGELOG.md` v0.3.0: los cinco UDT se importaron en un proyecto TIA Portal V20 limpio con una CPU 1513 y compilaron con 0 errores y 0 avisos. La herramienta `tools/import-udt` se comprobó el 2026-12-10 con TIA V20 y CPU 1513 (0 errores y 0 avisos en proyecto nuevo, en proyecto existente y con `-Attach`). No hay log de esa importación guardado en el repo. Los estados de los recursos no cambian.

## CI del repositorio (resultados medidos en local el 18/12/2026)

| Workflow | Comandos equivalentes | Resultado local | Evidencia |
|----------|-----------------------|-----------------|-----------|
| Validate Astro portal | build, check, unit, media, licenses, html, downloads, browser, experience, library, laboratory, academy, industrial-ai, seo, legacy, a11y, expanded, Lighthouse, doble build, validadores Python, auditoría npm | Todo en verde según la tabla AUD-VAL-07 | `F2-build.txt`, `F3-*.txt` |
| Validar Recursos | `validate-xml.py`, `test_validators.py`, `check-local-links.py`, `generate_catalog.py --check`, `generate_matrix.py --check`, `check-resource-index.py` | Todo en verde según la tabla AUD-VAL-07 | `F3-py-*.txt` |
| Estilo Markdown | `markdownlint-cli2` sobre el inventario versionado | `Summary: 0 error(s)`; `EXIT:0` | `F4-final.txt` |

## Estados por bloque AUD

| ID | Bloque | Estado | Evidencia |
|----|--------|--------|-----------|
| AUD-INIT-00 | Baseline verificable | Completado | `F0-estado.txt`, `F1-reconciliacion.txt` |
| AUD-WEB-01 | Catálogo móvil | Completado y medido | `F3-library.txt`, `F3-browser.txt` |
| AUD-WEB-02 | Portada y fichas | Completado y medido | `F3-experience.txt`, `F3-library.txt` |
| AUD-WEB-03 | Tipografía y diseño | Completado y medido | `F3-experience.txt`, `F3-academy.txt` |
| AUD-WEB-04 | SEO y migración | Completado y medido | `F3-seo.txt`, `F3-legacy.txt` |
| AUD-REPO-05 | Documentación | Completado | Revisión documental |
| AUD-OPS-06 | Seguridad operacional | Pendiente de autorización | `F3-audit.txt` |
| AUD-VAL-07 | Calidad transversal | Completado y medido | Tabla AUD-VAL-07 |
| AUD-RELEASE-08 | Integración y publicación | Pendiente de autorización | Ver gates operativos |

## Gates operativos

| Gate | Estado | Dato medido | Evidencia |
|------|--------|-------------|-----------|
| Build | Verde | `npm run build` exit 0; 99 HTML; 313 archivos | `F2-build.txt` |
| Build reproducible | Verde | `diff` sin salida; 313 líneas SHA-256 en cada lista | `F3-reproducible.txt` |
| Comprobación de tipos | Verde | 0 errores | `F3-check-sin-par04.txt` |
| Pruebas unitarias | Verde | 276 pass, 0 fail | `F3-unit.txt` |
| Pruebas funcionales en navegador | Verde | 76 PASS, 0 FAIL | `F3-browser.txt` |
| Accesibilidad (axe, automático) | Verde | 112 combinaciones, 0 violaciones | `F3-a11y.txt` |
| Lighthouse ficha representativa | Verde | rendimiento 0.98, CLS 0 (umbral del repo: CLS ≤ 0.1, rendimiento ≥ 0.90) | `F3-lighthouse.txt` |
| Dependencias (audit high) | Verde con avisos moderados | exit 0; 6 moderados | `F3-audit.txt` |
| Estilo Markdown | Verde | 0 avisos | `F4-final.txt` |
| Protección de `main` | NO EJECUTADO | Requiere autorización | — |
| Dependabot security updates | NO EJECUTADO | Requiere autorización | — |
| Smoke público en producción | NO EJECUTADO | Requiere autorización | — |

## Backlog industrial (fuera de este registro)

| ID | Tipo | Descripción | Estado |
|----|------|-------------|--------|
| #12–#21 | Issues | Exportar XML de FB/OB y validarlo en TIA Portal V20 | Abiertos, sin cambios |
| #10 | PR externa | Ficha de TiaLink desde el fork `tia-forge` | Abierta, sin cambios |
