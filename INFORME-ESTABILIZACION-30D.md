# Informe interno — Estabilización 30 días de awesome-tia-portal

**Estado de entrega:** `listo para contenido; publicación web pendiente`  
**Fecha de revisión:** 2027-01-20 (30 días desde 2026-12-21)  
**Rama de propuesta:** `propuesta/estabilizacion-30d` (worktree `%TEMP%\opencode\atp-propuesta`, desde `25c88d3`, sin commitear ni pushear)  
**SHA base verificada:** `25c88d3cff4ee1305654cbdf37e6fcea185d779f` (`main` local == `origin/main`, árbol limpio, sin commit/push/merge/despliegue en esta fase)  
**Node documentado:** v24.19.0 (npm 11.17.0)  
**OK explícito requerido antes de:** force-push, merge, cambios de protecciones o `workflow_dispatch` de publicación.

---

## 1. Base fijada (requisito 1)

### Contrastes realizados
- `main` local y `origin/main` apuntan ambos a `25c88d3cff4ee1305654cbdf37e6fcea185d779f`; `git status` limpio (`## main...origin/main`).
- CI ya en marcha sobre `25c88d3`: `#50777194109` Validate Astro portal (`failure` solo en paso 11 `npm run test:licenses`; pasos 12–24 y validaciones posteriores success; job `reproducibility` `skipped` por dependencia de `web`). No se lanzó otro CI por reflejo.
- `#50777194192` Validar Recursos `success` y `#50777194230` Estilo Markdown `success` sobre `25c88d3`.

### Reproducción en árbol limpio (worktree `%TEMP%\opencode\atp-clean-25c88d3`)
- `npm ci` exit 0; `npm run build` exit 0 (99 páginas, Pagefind 96 documentos); `npm run check` exit 0 (`0 errors, 0 warnings, 170 hints`).
- Los 6 errores locales del clon principal con residuos (`_interno/par04-validation/...`) **no se reproducen** en árbol limpio: proceden de residuos ignorados bajo `prototipo-astro/_interno/` que `tsconfig.json` no excluye (solo excluye `dist` y `node_modules`). Documentado como flujo limpio: en árbol sin residuos todo pasa.

### Causa demostrada del fallo real de CI (`test:licenses`)
- En `25c88d3` (tras merge #25) `package-lock.json` tiene `astro 7.5.2`, pero el test esperaba literal `astro 7.5.1` (valor del candidato anterior `06bab1d`, construido antes de #25). Error: `AssertionError: missing runtime provenance: astro 7.5.1` en `test-third-party-notices.mjs:12`.
- **Arreglo mínimo (en `atp-propuesta`, sin commitear):** `test-third-party-notices.mjs` deriva `astro`, `@astrojs/starlight` y `pagefind` desde `package-lock.json` (no literal) y mantiene pines literales de fuentes archivadas de Pagefind (`svelte 4.2.20`, `pagefind_stem 1.0.0`, `hifijson 0.5.0`, `Snowball`). `AGENTS.md:13` actualizado para hablar de coincidencia con el lock (astro 7.5.2 actual).
- **Verificación en árbol limpio del worktree de propuesta (`atp-propuesta`):**
  - `npm ci` exit 0
  - `npm run build` exit 0 (99 páginas, 53 rutas, Pagefind 96 docs)
  - `npm run check` exit 0 (0 errores, 0 warnings, 170 hints)
  - `npm run test:licenses` exit 0 (`Third-party notices: generated, bundle licenses present, Pagefind source review pinned.`)
  - `npm run test:unit` exit 0 (276 pass, 0 fail)
- Los 6 errores locales desaparecen en árbol limpio; flujo limpio documentado. No se rebajó ninguna prueba.

---

## 2. Pages cerrado sin saltar controles (requisito 2)

### Auditada la web pública (último éxito #50284802916)
- Artefacto desplegado `17220022682` (`web-validated-candidate-no-deploy`), ZIP SHA `9df42c4a68d70c8fdae27b276cf2bd1ac2c286777dbecd53385cebf54fdb2302`, expira `2027-01-01T11:15:46Z`.
- Manifiesto `17220259684` coincide con el del artefacto; 313 archivos publicados verificados byte a byte.
- Páginas: `status=built`, `build_type=workflow`, `https_enforced=true`, `cname=null`, url `https://iagorobo24-hub.github.io/awesome-tia-portal/`.
- Runs históricos válidos sobre `06bab1d`: `#50281709777` Validate Astro portal `success`, `#50281709570` Estilo Markdown `success`, `#50281709803` Validar Recursos `success`.
- Smoke público: 313/313 hashes, custom 404 y rangos MP4 OK.
- Prueba móvil real (Playwright contra web viva): portada 390px sin overflow, ficha `fc-escalado` (5 descargas HTTP 200), 70/70 enlaces internos HTTP 200, búsqueda `FC_Escalado` navega a ficha sin errores, menú móvil abre 52 enlaces. Guardado en `_interno/evidencia-cierre/.../pages-live-mobile-playwright.txt`.

### Publicador actual (auditado, NO se edita por lote)
- `.github/workflows/publish-validated-pages.yml` con `APPROVED_SHA`/`APPROVED_RUN`/`APPROVED_ARTIFACT`/`APPROVED_ZIP_SHA` fijos y allowlist de 8 archivos desde el SHA aprobado. Cambiar solo el SHA no basta.

### Cambio mínimo preparado (en `atp-propuesta`, sin commitear ni `workflow_dispatch`)
- `prototipo-astro/scripts/verify-publication.py`: verificador de solo lectura frente a GitHub con dos modos:
  - `candidate`: valida identidad del repo, SHA candidato, 3 runs obligatorias (Validate Astro portal + Validar Recursos + Estilo Markdown), los 2 jobs de validación web, artefacto exacto (nombre/digest/SHA/run), configuración Pages, ancestro del SHA en el checkout, allowlist de cambios posteriores al candidato, y contenido del ZIP (manifiesto/digest/por archivo). Extrae el ZIP ya verificado y escribe resumen JSON. **No publica ni modifica nada.**
  - `rollback`: valida un ZIP archivado en release con su evidencia JSON (digest del asset de evidencia, manifiesto, conteos de archivos/bytes), re-valida las ejecuciones y el despliegue original por API, sin depender del artefacto temporal de Actions.
- `prototipo-astro/scripts/test_publication_verifier.py`: 32 pruebas sin red (positivas y negativas) — candidato y rollback; rechazan SHA/run/artifact/digest/rama/allowlist/desaciertos de digest, release draft/prerelease, evento de despliegue no `workflow_dispatch`, ZIP manipulado, etc. **Todas pasan (32/32).**
- El publicador nuevo resuelve dinámicamente los 3 runs por SHA y soporta candidato normal vs rollback duradero. Inputs previstos: `candidate_sha`, `validation_run`, `artifact_id`, `zip_sha256`, modo rollback por release asset con digest/evidencia. **Implementación lista; no se toca `main` ni se ejecuta `workflow_dispatch` sin OK.**

### Vuelta atrás verificable durante todo el mes
- El ZIP del candidato caduca el 1 de enero. Precedente: release `web-2026-12-16` con asset único `awesome-tia-portal-web-2026-12-16.zip` (asset id `890139827`, digest `sha256:c15ee2bf2bb885de81db0f2a60da7b9ec4a99812d7c6e05f844996a4a05501a4`).
- **Comando exacto de archivo duradero (a ejecutar tras OK):** archivar el ZIP vivo del candidato como release/asset con evidencia (digest + resumen de verificación) en un release equivalente, p. ej. `web-2026-12-18` (tag `web-YYYY-MM-DD`), con asset `awesome-tia-portal-web-<suffix>.zip` y `publication-evidence-web-<suffix>.json`. Validar el modo rollback **antes** de publicar. No ejecutar `gh release create` ni cambios en GitHub sin OK explícito.
- Si no se valida candidato o rollback, **no se publica**.

---

## 3. Ensayo de aportación sin rediseño (requisito 3)

### Ensayo en worktree desechable (sin push)
- Worktree `%TEMP%\opencode\atp-ensayo`, rama `ensayo/aporte-desechable` desde `25c88d3`. Ficha simulada `tipos-de-datos/udt-ensayo-aporte/README.md` (estado `documented`, sin XML/SCL/evidencias/pruebas ficticias, sin datos de cliente ni secretos).

### Archivos que hay que tocar realmente para que un recurso aparezca en todas partes
1. Carpeta del recurso con `README.md` y frontmatter (tipo, status `documented`/`imported`/`verified`, licencia en texto/calidad — no hay campo `license` en frontmatter).
2. `README.md` (raíz): tabla manual de recursos por categoría — **se edita a mano** (el generador no lo toca).
3. `CATALOG.md`: se regenera con `python scripts/generate_catalog.py` (no editar a mano).
4. `MATRIZ-TRAZABILIDAD.md`: se regenera con `python scripts/generate_matrix.py` (no editar a mano).
5. `src/content/docs/<slug>.md`: se genera con `python scripts/generate-content-from-readmes.py` (prebuild; ignorado por git; no editar a mano).
6. Índice de búsqueda web / descargas: se generan con el paso 5 (`library-index.json`, `downloads-manifest.json`, `public/downloads/<slug>/`).
7. `_sidebar.md`: solo exige categorías/documentos, **no toca cada recurso individual** (sin cambio).
8. `prototipo-astro/src/lib/legacy-routes.js`: contador hardcodeado `entries.length !== 26` — al agregar un recurso hay que actualizarlo a `27` (archivo de origen, edición de revisión manual, **no generado**). Esto es un hallazgo del ensayo.

### Generadores/checkers ejecutados en el ensayo (todos exit 0 salvo la espera de regenerar matriz)
- `generate_catalog.py` → ✅ CATALOG.md sincronizado
- `generate_matrix.py` → ✅ MATRIZ-TRAZABILIDAD.md sincronizada (antes del ensayo: desincronizada; después del `generate_matrix.py`: ✅)
- `check-resource-index.py` → Índice: 27 recursos con ensayo / 26 sin él; 0 errores
- `check-referenced-files.py` → 26 referencias; 0 errores
- `check-local-links.py` → 489 enlaces locales; 0 rotos
- `validate-xml.py` → ✅ 8 .xml, 4 .scl revisados
- `tests/test_validators.py` → todos pasando
- `generate-content-from-readmes.py` → 27 fichas generadas (26 + ensayo), 8 interface artifacts

### Hallazgos documentales del ensayo
- `CONTRIBUTING.md` solo menciona `python3 scripts/generate_catalog.py` y **omite** `generate_matrix.py` (paso requerido para que la matriz no quede desincronizada).
- `_plantillas/README-recurso.md` tiene claves `build:` duplicadas en líneas 24–25 y no hay campo `license` en frontmatter (la licencia se documenta en texto/calidad).
- Diferencia mantenida: `documented` (20 base), `imported` (5), `verified` (2).

### Retirada del ensayo
- Ficha de ensayo **retirada** del resultado de revisión (carpeta eliminada, README revertido, CATALOG y MATRIZ regenerados). Índice final: **26 recursos; documented=19, imported=5, verified=2; 0 errores**.
- Receta corta de aportación: ver sección 5.

---

## 4. Congelación técnica 30 días (requisito 4)

- Durante los próximos 30 días (hasta 2027-01-20): fichas, recursos y correcciones editoriales por PR, más los índices derivados que correspondan (catálogo, matriz, navegación, búsqueda web).
- **Sin** rediseños, reorganizaciones ni actualizaciones rutinarias.
- Dependabot puede seguir avisando, **no se fusiona por reflejo**. Solo reabrir la parte técnica antes de plazo por: incidencia de seguridad, fallo público real o bloqueo del flujo de aportación.
- No cerrar issues útiles para que el tablero parezca limpio.

### Inventario de pendientes
- Issues abiertos: **#12–#21 (10 issues, `documentation`/`good first issue` de exportación XML)** — todos abiertos, no cerrarse.
- PRs abiertos: **0**.
- PRs ya fusionados (no repetir): #24, #25.

---

## 5. Receta corta de aportación (para incorporar material)

**Carpeta:** `<categoria>/<slug-recurso>/README.md` (categoría entre `tipos-de-datos/`, `bloques-de-funcion/`, `bloques-de-organizacion/`, `hmi/`, `plantillas-de-proyecto/`).  
**Frontmatter:** `name`, `type`, `tia_version`, `tia_compat`, `plc_family`, `hmi_panel`, `depends_on`, `used_by`, `tags`, `status` (`documented`|`imported`|`verified`), `source`, `build`, `run`, `evidence`, `level`. Licencia/evidencia: documentadas en texto/calidad (no hay campo `license` en frontmatter); sin datos de cliente, secretos, binarios innecesarios o pruebas ficticias.  
**Comandos exactos:**
```
python scripts/generate_catalog.py          # actualiza CATALOG.md
python scripts/generate_matrix.py           # actualiza MATRIZ-TRAZABILIDAD.md (requerido; CONTRIBUTING lo omite)
python scripts/check-resource-index.py      # 0 errores
python scripts/generate-content-from-readmes.py  # genera fichas Astro + descargas + búsqueda (prebuild)
```
**Editar a mano (no generado):** `README.md` (listado por categoría) y, si se agrega recurso, el contador en `prototipo-astro/src/lib/legacy-routes.js` (`26` → `27`).  
**PR:** rama desde `main`, cambios exactos, sin editar generados a mano, sin `_interno/` ni `src/content/docs/` (ignorados por git).

---

## 6. Cambios exactos de la propuesta (diff, sin commitear)

**Archivos modificados (2):**
- `AGENTS.md` (1 inserción, 1 devolución): versión de toolchain acorde al lock (astro 7.5.2).
- `prototipo-astro/scripts/test-third-party-notices.mjs` (16 inserciones, 1 devolución): derivar versiones de `astro`, `@astrojs/starlight`, `pagefind` desde `package-lock.json`; pines literales de fuentes archivadas de Pagefind.

**Archivos nuevos (2):**
- `prototipo-astro/scripts/verify-publication.py` (verificador candidato/rollback, solo lectura).
- `prototipo-astro/scripts/test_publication_verifier.py` (32 pruebas sin red, todas pasando).

**SHA / artefacto candidato:**
- Base: `25c88d3cff4ee1305654cbdf37e6fcea185d779f`
- Candidato publicado último (referencia): `06bab1d` / artefacto `17220022682` / ZIP SHA `9df42c4a68d70c8fdae27b276cf2bd1ac2c286777dbecd53385cebf54fdb2302` / despliegue `#50284802916` (caduca 2027-01-01).

**Vuelta atrás (rollback):** archivar ZIP vivo como release `web-<YYYY-MM-DD>` con asset `awesome-tia-portal-web-<suffix>.zip` + `publication-evidence-web-<suffix>.json` (digest SHA-256), validar modo rollback antes de publicar; el antiguo publicador rechaza `main` (no es rollback válido).

---

## 7. Estado de entrega

**`listo para contenido; publicación web pendiente`.**  
El ensayo de aportación pasa. Pages queda pendiente de validación de candidato/rollback y OK explícito para publicar. No se ha hecho force-push, merge, cambio de protecciones ni `workflow_dispatch` de publicación.

**Evidencia guardada:** `_interno/evidencia-cierre/2026-12-21-estabilizacion/` (checks limpios, 6 errores locales, smoke público, prueba móvil) y `%TEMP%\opencode\pages-verify\` (logs de propuesta, tests del publicador, muestra de API).
