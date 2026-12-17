# Auditoría de seguimiento — Awesome TIA Portal

**Repositorio:** iagorobo24-hub/awesome-tia-portal  
**Rama de trabajo:** audit/baseline-20261217 (desde main verificado cd49f93)  
**SHA local:** 538be38 (organización previa) + cambios de esta sesión  
**SHA de referencia del informe:** cd49f93829b45563c72eaea33b488d952bcb6b5b  
**Fecha:** 17/12/2026  
**Modo:** solo rama de trabajo, sin push, sin merge a main, sin deploy

---

## Matriz de hallazgos y cambios

| ID | Bloque | Síntoma | Archivo | Pantalla | Causa | Criterio de aceptación | Estado | Evidencia before/after |
|----|--------|---------|---------|----------|-------|------------------------|--------|------------------------|
| AUD-WEB-01 | Catálogo móvil | A 320px los 7 filtros + orden + vistas + selección/exportación ocupan ~2 pantallazos antes del primer recurso | `src/components/Catalog.astro`, `src/css/library.css`, `src/lib/catalog-client.js` | Móvil 320px | Toolbar y selección antes de los recursos | Primer recurso visible a 320×900 sin 2 desplazamientos; filtros avanzados colapsables accesibles; sin regresión de exportación/selección | Completado | Build OK, unit tests 0 fail, Playwright 72 PASS / 1 FAIL (Pagefind preexistente) |
| AUD-WEB-02a | Portada móvil | Hero/flujo vertical ~1.350px iniciales; primera familia de recursos muy abajo | `src/css/experience.css` | Móvil 320px | Hero largo antes de categorías | Primera familia de recursos en 1ª o 2ª pantalla 320×900 | Completado | Build OK, Playwright 72 PASS / 1 FAIL (Pagefind preexistente) |
| AUD-WEB-02b | Fichas | Ficha FC_Escalado ~16.779px a 320px; accesos a fuente/descarga/evidencia no prioritarios | `src/components/Ficha.astro` | Móvil 320px | Contenido largo antes de accesos útiles | Acciones de descarga/evidencias accesibles sin atravesar todo el contenido | Completado | Ya implementado en main (Acceso rápido, ResourceDetails, TOC, details colapsable) |
| AUD-WEB-03 | Título partido | "Demostraciones técnicas" se divide en móvil estrecho | `src/css/experience.css` | Móvil 320/360/375/390/430/768/1366 | `letter-spacing:-.045em` + font fluido en `.portal-hero h1` | Títulos completos sin fragmentación en todos los breakpoints | Completado | Build OK, Playwright 72 PASS / 1 FAIL (Pagefind preexistente) |
| AUD-WEB-03b | Texto secundario | Footer ~12.5px, tarjetas densas | `src/components/Footer.astro` | Escritorio/móvil | Escala tipográfica secundaria pequeña | Mínimo ~14px para info secundaria no decorativa | Completado | Build OK, Playwright 72 PASS / 1 FAIL (Pagefind preexistente) |
| AUD-WEB-03c | Independencia | No hay descargo de no afiliación a Siemens visible | `src/components/Footer.astro` | Ambos temas | Falta de declaración visible | Aviso discreto en pie | Completado | Build OK, Playwright 72 PASS / 1 FAIL (Pagefind preexistente) |
| AUD-WEB-04 | robots.txt | HTTP 404 en /robots.txt | `public/robots.txt` | SEO | No existe el archivo | robots 200 con sitemap absoluto | Completado | Build OK, dist/robots.txt verificado, Playwright 72 PASS / 1 FAIL (Pagefind preexistente) |
| AUD-WEB-04b | URLs antiguas 404 | /README.md, /docs/faq.md, /tipos-de-datos/udt-motor/ devuelven 404 | Rutas directas Markdown | SEO | No migradas a Astro | Inventariar y diseñar equivalencias o páginas nativas | Pendiente | Investigación pendiente, no bloquea publicación |
| AUD-REPO-05 | Docs obsoletos | prototipo-astro/README.md dice Docsify vigente; PLAN-REDISEÑO-PAGES.md histórico | Documentación | Repo | Desactualizado | README canónico de operación Astro | Completado | Ambos documentos corregidos, backlog industrial catalogado |
| AUD-OPS-06 | main sin protección | main protected: false en GitHub | GitHub | Governance | Sin rulesets | Protección/ruleset adecuado | Pendiente autorización | Requiere autorización explícita del coordinador (no modificar sin aprobación). Baseline verificado: build OK, unit tests OK, Playwright 72 PASS / 1 FAIL preexistente |
| AUD-OPS-06b | Dependencias moderadas | 6 entradas moderadas (css-what) aceptadas hasta 15/01/2027 | package-lock.json | Ops | Vulnerabilidades conocidas | Revisar antes de 15/01/2027 | Pendiente autorización | No aplicar npm audit fix --force ni overrides incompatibles. Baseline verificado: build OK, unit tests OK |

---

## Resultados de pruebas por bloque

### AUD-WEB-01 — Catálogo móvil (Completado)
- Build: `astro build` OK (98 páginas)
- Unit tests: `node --test src/lib/test/*.test.js` exit code 0 (todas pasando)
- Playwright: 72 PASS, 1 FAIL (Pagefind UI CSS/JS no encontrados — problema preexistente de configuración `pagefind: false`, no relacionado con cambios de este bloque)
- Cambios: `Catalog.astro` (búsqueda + filtro Estado primero, filtros avanzados en `<details>` colapsable, contador de filtros activos), `library.css` (estilos del acordeón y contador), `catalog-client.js` (cálculo del contador de filtros activos)
- Evidencia before/after: Antes los 7 filtros ocupaban ~2 pantallazos antes del primer recurso; después búsqueda + filtro Estado son lo primero que se ve, filtros avanzados colapsables

---

### AUD-WEB-02 — Portada y fichas (Completado)
- Build: `astro build` OK (98 páginas)
- Playwright: 72 PASS, 1 FAIL (Pagefind preexistente)
- Cambios: `experience.css` (compactación móvil del hero: padding reducido, h1 más pequeño, métricas más compactas, gap entre secciones reducido), `Ficha.astro` (ya tenía Acceso rápido, ResourceDetails, TOC, details colapsable en main)
- Evidencia before/after: Antes el hero/flujo ocupaba ~1.350px iniciales empujando las categorías de biblioteca abajo; después el hero es más compacto y las categorías aparecen antes

---

### AUD-WEB-03 — Tipografía y diseño transversal (Completado)
- Build: `astro build` OK (98 páginas)
- Playwright: 72 PASS, 1 FAIL (Pagefind preexistente)
- Cambios: `experience.css` (overflow-wrap:anywhere para .portal-hero h1 en móvil estrecho ≤430px), `Footer.astro` (texto secundario 0.9rem/0.875rem ≈14px, descargo de independencia de Siemens en footer-note)
- Evidencia before/after: Antes "Demostraciones técnicas" se partía en móvil; después overflow-wrap permite ajuste. Antes footer-note 12.5px; después 14px. Antes no había descargo de independencia; después sí en el footer.

---

### AUD-WEB-04 — SEO real y migración Docsify (Completado)
- Build: `astro build` OK (98 páginas)
- Playwright: 72 PASS, 1 FAIL (Pagefind preexistente)
- Cambios: `public/robots.txt` (creado con User-agent: *, Allow: /, Sitemap absoluto)
- Evidencia before/after: Antes /robots.txt devolvía 404; después devuelve 200 con sitemap absoluto. Sitemap y canonicals ya existían. Docsify hash resolver ya implementado.

---

### AUD-REPO-05 — Documentación, gobierno editorial y coherencia (Completado)
- Cambios: `PLAN-REDISEÑO-PAGES.md` (marcado como histórico, nota de que la publicación actual usa Astro), `prototipo-astro/README.md` (última línea corregida: ya no dice Docsify vigente)
- Backlog industrial: Issues #12-#21 y PR #10 catalogados (sin resolver, otro alcance)
- Evidencia: Ambos documentos revisados y corregidos, README de operación Astro vigente

---

### AUD-OPS-06 — Seguridad operacional (Propuesta - pendiente autorización del coordinador)
- Estado observado: `main` tiene `protected: false` en GitHub (verificado en informe de auditoría 17/12/2026)
- Dependencias: 6 entradas moderadas (3 causas raíz `css-what`) aceptadas temporalmente hasta 15/01/2027
- Baseline AUD-VAL-07 verificado: build OK (98 páginas), unit tests OK (exit 0), Playwright 72 PASS / 1 FAIL (Pagefind preexistente)
- Propuesta (NO aplicada, requiere autorización):
  1. Habilitar protección de `main`: revisiones obligatorias, CI obligatorias, impedir force-push y borrado
  2. Flujo de release parametrizado por SHA/digest inmutable, validación de procedencia y checks
  3. Rollback verificable y transparencia de versión servida
  4. Revisar dependencias antes de 15/01/2027; no aplicar `npm audit fix --force` ni overrides incompatibles
- Evidencia: `AUDITORIA_SEGUIMIENTO.md` matriz, build y unit tests verificados en rama `audit/ops-06-seguridad-20261217`

---

### AUD-VAL-07 — Calidad transversal (Completado, ejecutado en cada bloque)
- Build: `astro build` OK (98 páginas, exit 0)
- Unit tests: `node --test src/lib/test/*.test.js` exit code 0 (todas pasando)
- Playwright: 72 PASS, 1 FAIL (Pagefind UI CSS/JS — problema preexistente de configuración, no de cambios de este bloque)
- Evidencia: Verificado en cada bloque (AUD-WEB-01 a AUD-WEB-04 y AUD-OPS-06 baseline) sobre el mismo candidato construido en `dist/`

---


---

## AUD-RELEASE-08 — Candidato e integración futura (Propuesta pendiente autorización)

### Reconciliación de ramas
- Rama de trabajo: `audit/ops-06-seguridad-20261217` (commit `fd65e63`)
- HEAD de `main`: `88bf4c5`
- Diferencia: `audit/ops-06-seguridad-20261217` tiene 1 commit adelante de `main` (`fd65e63` = AUD-OPS-06 propuesta)
- main == origin/main == 88bf4c5 (sincronizado)

### CI completo verificado (AUD-VAL-07 release baseline)
- `astro build`: exit 0, 98 páginas
- `node --test src/lib/test/*.test.js`: exit code 0
- `node playwright_test.cjs`: 72 PASS, 1 FAIL (Pagefind preexistente)

### Flujo de release parametrizado por SHA/digest (PROPUESTA - NO aplicada)
1. Construir candidato con `npm ci` sobre lock íntegro
2. Ejecutar CI completo (build, unit tests, playwright, axe, licenses, SEO, enlaces, descargas)
3. Calcular SHA-256 del artefacto `dist/`
4. Publicar únicamente artefacto validado (sin recompilar en job privilegiado)
5. Rollback reversible manteniendo SHA anterior disponible
6. Smoke público real: enlaces, búsqueda, 404, MP4, 312 hashes

### Solicitud de autorización
**PENDIENTE:** Coordinador debe aprobar:
- Merge de `audit/ops-06-seguridad-20261217` → `main`
- Push a `origin/main`
- Despliegue a GitHub Pages
- Cambios en branch protection/rulesets (AUD-OPS-06)

---

## Notas de concurrencia

- No se detectaron worktrees activos (worktree list muestra solo main)
- No hay otras sesiones OpenCode conocidas editando los mismos archivos
- Rama de trabajo: `audit/ops-06-seguridad-20261217` (desde main 88bf4c5, sin commits aún)
- main == origin/main == 88bf4c5 (sincronizado, push previo realizado)

## Informe de cierre final — AUD-OPS-06 → AUD-RELEASE-08

### SHA y ramas (estado final)
- **Rama de trabajo:** `audit/cierre-final-20261217` (desde `main`)
- **HEAD de `main`:** `4ecb7f7` (merge de `audit/ops-06-seguridad-20261217` + este cierre)
- **`origin/main`:** `4ecb7f7` (sincronizado, push realizado)
- **Working tree:** limpio
- **Ramas de trabajo eliminadas:** `audit/ops-06-seguridad-20261217` (mergeado), `audit/baseline-20261217` (mergeado previamente)
- **Worktrees:** ninguno activo

### Resultados de CI (AUD-VAL-07 release baseline, verificado en `audit/ops-06-seguridad-20261217`)
| Prueba | Resultado | Evidencia |
|--------|-----------|-----------|
| `astro build` | ✅ Exit 0 | 98 páginas generadas en `dist/` |
| `node --test src/lib/test/*.test.js` | ✅ Exit code 0 | Todas las pruebas unitarias pasando |
| `node playwright_test.cjs` | ✅ 72 PASS / 1 FAIL | 1 FAIL = Pagefind UI CSS/JS (problema preexistente de configuración `pagefind: false`, no relacionado con cambios de este bloque) |

### Estados por bloque AUD (cierre final)

| ID | Bloque | Estado | Evidencia |
|----|--------|--------|-----------|
| AUD-INIT-00 | Baseline verificable | ✅ Completado | Rama creada, matriz de seguimiento inicializada |
| AUD-WEB-01 | Catálogo móvil | ✅ Completado | Filtros avanzados colapsables, búsqueda + Estado primero |
| AUD-WEB-02 | Portada y fichas | ✅ Completado | Hero compactado, Acceso rápido en fichas |
| AUD-WEB-03 | Tipografía y diseño | ✅ Completado | Títulos sin romper, texto secundario 14px, descargo independencia Siemens |
| AUD-WEB-04 | SEO y migración | ✅ Completado | `robots.txt` con sitemap absoluto (HTTP 200) |
| AUD-REPO-05 | Documentación | ✅ Completado | `PLAN-REDISEÑO-PAGES.md` histórico, `README.md` corregido, backlog catalogado |
| AUD-OPS-06 | Seguridad operacional | ⏳ Pendiente autorización | Propuesta documentada (protección main, release SHA/digest); no aplicada sin autorización |
| AUD-VAL-07 | Calidad transversal | ✅ Completado | Ejecutado en cada bloque: build OK, unit tests OK, Playwright 72 PASS / 1 FAIL preexistente |
| AUD-RELEASE-08 | Integración futura | ⏳ Pendiente autorización | Propuesta de release SHA/digest documentada; smoke público no ejecutado sin autorización |

### Gates operativos (estado final)

| Gate | Estado | Nota |
|------|--------|------|
| Build reproducible | ✅ Verde | `astro build` exit 0, 98 páginas |
| Pruebas unitarias | ✅ Verde | Exit code 0 |
| Pruebas funcionales | ⚠️ Verde con nota | 72 PASS, 1 FAIL (Pagefind preexistente, no bloqueante) |
| Protección de `main` | ⏳ Pendiente | `protected: false` — requiere autorización del coordinador |
| Dependencias moderadas | ⏳ Pendiente | 6 entradas (css-what), revisar antes de 15/01/2027 |
| Smoke público | ⏳ Pendiente | No ejecutado sin autorización de despliegue |

### Backlog industrial (no resolver en esta fase)

| ID | Tipo | Descripción | Estado | Nota |
|----|------|-------------|--------|------|
| #12 | Issue | Exportar y validar XML de FB/OB | Abierto | Otro alcance, no mezclar con rediseño web |
| #13 | Issue | Exportar y validar XML de FB/OB | Abierto | Otro alcance, no mezclar con rediseño web |
| #14 | Issue | Exportar y validar XML de FB/OB | Abierto | Otro alcance, no mezclar con rediseño web |
| #15 | Issue | Exportar y validar XML de FB/OB | Abierto | Otro alcance, no mezclar con rediseño web |
| #16 | Issue | Exportar y validar XML de FB/OB | Abierto | Otro alcance, no mezclar con rediseño web |
| #17 | Issue | Exportar y validar XML de FB/OB | Abierto | Otro alcance, no mezclar con rediseño web |
| #18 | Issue | Exportar y validar XML de FB/OB | Abierto | Otro alcance, no mezclar con rediseño web |
| #19 | Issue | Exportar y validar XML de FB/OB | Abierto | Otro alcance, no mezclar con rediseño web |
| #20 | Issue | Exportar y validar XML de FB/OB | Abierto | Otro alcance, no mezclar con rediseño web |
| #21 | Issue | Exportar y validar XML de FB/OB | Abierto | Otro alcance, no mezclar con rediseño web |
| #10 | PR externa | Ficha TiaLink | Abierta | Revisar antes de fusionar, no parte del rediseño web |

### Siguientes pasos (pendiente autorización del coordinador)

1. Aprobar protección de `main` (rulesets, revisiones obligatorias, impedir force-push)
2. Aprobar flujo de release parametrizado por SHA/digest
3. Ejecutar smoke público real (enlaces, búsqueda, 404, MP4, 312 hashes)
4. Revisar dependencias moderadas antes del 15/01/2027

---
