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
| AUD-WEB-02a | Portada móvil | Hero/flujo vertical ~1.350px iniciales; primera familia de recursos muy abajo | `src/pages/index.astro`, `src/css/experience.css` | Móvil 320px | Hero largo antes de categorías | Primera familia de recursos en 1ª o 2ª pantalla 320×900 | Pendiente | — |
| AUD-WEB-02b | Fichas | Ficha FC_Escalado ~16.779px a 320px; accesos a fuente/descarga/evidencia no prioritarios | `src/pages/biblioteca/ficha/[slug].astro`, `src/components/Ficha.astro` | Móvil 320px | Contenido largo antes de accesos útiles | Acciones de descarga/evidencias accesibles sin atravesar todo el contenido | Pendiente | — |
| AUD-WEB-03 | Título partido | "Demostraciones técnicas" se divide en móvil estrecho | `src/pages/demostraciones/index.astro`, `src/css/experience.css` | Móvil 320/360/375/390/430/768/1366 | `letter-spacing:-.045em` + font fluido en `.portal-hero h1` | Títulos completos sin fragmentación en todos los breakpoints | Pendiente | — |
| AUD-WEB-03b | Texto secundario | Footer ~12.5px, tarjetas densas | `src/css/experience.css`, `src/components/Footer.astro` | Escritorio/móvil | Escala tipográfica secundaria pequeña | Mínimo ~14px para info secundaria no decorativa | Pendiente | — |
| AUD-WEB-03c | Independencia | No hay descargo de no afiliación a Siemens visible | Varios | Ambos temas | Falta de declaración visible | Aviso discreto en pie/portada | Pendiente | — |
| AUD-WEB-04 | robots.txt | HTTP 404 en /robots.txt | Raíz del sitio publicado | SEO | No existe el archivo | robots 200 con sitemap absoluto | Pendiente | — |
| AUD-WEB-04b | URLs antiguas 404 | /README.md, /docs/faq.md, /tipos-de-datos/udt-motor/ devuelven 404 | Rutas directas Markdown | SEO | No migradas a Astro | Inventariar y diseñar equivalencias o páginas nativas | Pendiente | — |
| AUD-REPO-05 | Docs obsoletos | prototipo-astro/README.md dice Docsify vigente; PLAN-REDISEÑO-PAGES.md histórico | Documentación | Repo | Desactualizado | README canónico de operación Astro | Pendiente | — |
| AUD-OPS-06 | main sin protección | main protected: false en GitHub | GitHub | Governance | Sin rulesets | Protección/ruleset adecuado | Pendiente | — |
| AUD-OPS-06b | Dependencias moderadas | 6 entradas moderadas (css-what) aceptadas hasta 15/01/2027 | package-lock.json | Ops | Vulnerabilidades conocidas | Revisar antes de 15/01/2027 | Pendiente | — |

---

## Resultados de pruebas por bloque

### AUD-WEB-01 — Catálogo móvil (Completado)
- Build: `astro build` OK (98 páginas)
- Unit tests: `node --test src/lib/test/*.test.js` exit code 0 (todas pasando)
- Playwright: 72 PASS, 1 FAIL (Pagefind UI CSS/JS no encontrados — problema preexistente de configuración `pagefind: false`, no relacionado con cambios de este bloque)
- Cambios: `Catalog.astro` (búsqueda + filtro Estado primero, filtros avanzados en `<details>` colapsable, contador de filtros activos), `library.css` (estilos del acordeón y contador), `catalog-client.js` (cálculo del contador de filtros activos)
- Evidencia before/after: Antes los 7 filtros ocupaban ~2 pantallazos antes del primer recurso; después búsqueda + filtro Estado son lo primero que se ve, filtros avanzados colapsables

---

### AUD-WEB-02 — Portada y fichas (En progreso)

---

## Notas de concurrencia

- No se detectaron worktrees activos (worktree list muestra solo main)
- No hay otras sesiones OpenCode conocidas editando los mismos archivos
- main está 1 commit adelante de origin/main (commit de organización previa), no se ha hecho push

## Backlog industrial (no resolver en esta fase)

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

---
