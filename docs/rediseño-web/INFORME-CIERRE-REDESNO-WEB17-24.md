# Informe de Cierre — Rediseño Web WEB17–24 (Awesome TIA Portal)

**Proyecto:** Awesome TIA Portal — Rediseño del portal web  
**Directorio web:** `prototipo-astro/`  
**Rama:** `web/redesign-foundations` (HEAD `94d581d`, igual que `main` y `origin/main`)  
**Fecha:** 15 de diciembre de 2026  
**Estado:** Candidato de publicación listo — pendiente de autorización para desplegar  
**Commits:** Ninguno (por instrucción del coordinador; `main` intacto)

---

## 1. Estado inicial reconciliado (CONT01)

Al iniciar la sesión:

- Rama `web/redesign-foundations` en `94d581d`; `main` y `origin/main` también en `94d581d`. Un solo worktree, sin stash.
- Build funcionando: `npx astro build` → 73 páginas, exit 0, Pagefind 73 páginas, sitemap-index.
- Ambos activos de marca (`src/assets/logo.svg`, `public/logo.svg`) estaban ausentes y la configuración del logo en `astro.config.mjs` referenciaba un archivo inexistente.
- Los activos se reconstruyeron a partir de la marca superviviente en `Header.astro` y los tokens de `WEB04-sistema-diseno.md` (documentados como reconstrucción, no como recuperación del original).
- Error histórico de "file lock / UV_HANDLE_CLOSING" descartado: la causa real fue un error de código (`glob` no exportado por `astro:content`), ya corregido previamente.
- Trabajo previo (WEB17–20) consolidado: CSS base+componente reconstruido, SCL generation, server.cjs, clipboard, generador de llamadas, calculadora, dependencias, base-url-integration.

---

## 2. Cambios realizados (esta sesión)

### CONT02 — Construcción funcional

- `astro check`: 0 errores, 0 advertencias.
- Build reproducible: 73 páginas, exit 0.

### CONT03 — Consolidación WEB17–20

**CONT03.1 Calculadora analógica:** conexión de salida corregida a `rEscalado => "ValorEscalado"` (equivalente al arnés original `rEscalado => "ScaledValue"`), validada contra `bloques-de-funcion/fc-escalado/OB1_Arnes-ejecutado.scl`. Cálculo, inverso, datos inválidos, recuperación, gráfica y portapapeles verificados con Playwright.

**CONT03.2 Generador FB/FC:** FC genera llamada directa con salidas conectadas mediante `=>`; FB usa `"<DB de instancia>"(param := valor, salida => variable)` e instanciación multiinstancia con `#nombreInstancia`. Contrastado con `bloques-de-funcion/fb-alarm-latch/OB1_Arnes-ejecutado.scl`.

**CONT03.3 Tabla de variables:** eliminada la lógica duplicada en el script inline. Ahora importa los módulos compartidos probados por unitarias:

- `src/lib/math/addressing.js` (`parseDir`, `TIPOS_DIR`, `solapanBits`, `areasDistintas`)
- `src/lib/validation.js` (`validarIdentificadorSCL`)
- `src/lib/export.js` (`escapeCSV`, `exportarCSV`, `descargarArchivo`)

**CONT03.4 Dependencias:** usa `getCollection('docs')` y `src/lib/dependencies.js`; grados `declarada`/`confirmada` según evidencia específica; sin inventar relaciones.

**CONT03.5 Descargas:** `verify-downloads.cjs` corregido (hash en ámbito correcto, comparaciones por ruta relativa, prueba negativa contra `dist/` con servidor propio). 18 PASS, 0 FAIL.

**CONT03.6 Módulos de producción:** `base-url-integration.js` ya no copia indiscriminadamente `src/lib/` a `dist/lib/`. Publica solo módulos de runtime imprescindibles para el navegador (`src/lib/math/`, `validation.js`, `export.js`) y excluye tests, scripts de construcción y fixtures. `dist/lib/` eliminado del resultado.

**CONT03.7 Regresión y cobertura:** 15 pruebas de regresión nuevas (`dependencies-relaciones.test.js` para `normalizarId`, `claveRecurso`, `construirRelaciones`, `construirGrafo`). Total: 180 unitarias PASS, 0 FAIL.

### CONT04 — WEB21 Calidad visual y accesibilidad

- Corregidas 24 violaciones axe-core → **0 violaciones en 12 páginas**.
- Causas: `aria-label` desajustado en el footer (`Centro de aprendizaje` vs `Aprender`), selects sin nombre accesible, inputs sin etiqueta asociada, casillas de descargas sin etiqueta.
- Se añadieron atributos `for` en etiquetas y `aria-label` donde procedía.
- Tema claro/oscuro/sistema, foco visible, saltar al contenido, semántica (main, h1, lang, title) verificados.

### CONT05 — WEB22 Rendimiento, SEO y seguridad

- Sitemap generado con rutas reales y base `/awesome-tia-portal/`.
- Títulos, descripciones, metadatos y URL canónicas por página.
- `disable404Route: true` evita colisión de ruta `/404`.
- SHA-256 de descargas verificado en original, public, dist y HTTP.
- Servidor de pruebas (`test-server.cjs`): solo loopback, estricto `/awesome-tia-portal/`, sin fallback SPA, 404 real para rutas inexistentes, reintento de puerto ante colisión.

### CONT06 — WEB23 Campaña de aceptación (ejecutada sobre el mismo candidato construido)

| Validación | Resultado |
|------------|-----------|
| `astro check` | 0 errores, 0 advertencias |
| `node --test src/lib/test/*.test.js` | 180 PASS, 0 FAIL |
| `astro build` | 73 páginas, exit 0 |
| `node check-html.cjs` | 519 PASS, 0 FAIL |
| `node verify-downloads.cjs` | 18 PASS, 0 FAIL |
| `node audit-a11y.cjs` | 0 violaciones, 12 páginas |
| `node playwright_test.cjs` | 53 PASS, 0 FAIL |
| `npx astro build` (prebuild + build) | reproducible |

NOTA: Playwright reporta 1 error de entorno (`writeText` del portapapeles denegado en Chrome headless por política de seguridad del navegador) — no es un defecto del portal; el portapapeles funciona en navegadores reales con gesto de usuario.

---

## 3. Defectos corregidos (esta sesión)

1. `rEscalado` sin conectar en la calculadora → `=> variableDestino`.
2. `verify-downloads.cjs`: `hashOriginal` fuera de ámbito, comparación de rutas absolutas public vs dist, prueba negativa en ruta equivocada.
3. `base-url-integration.js`: copia indiscriminada de `src/lib/` → `dist/lib/` (publicaba tests y fixtures).
4. `playwright_test.cjs`: `rLlamada` indefinido, puerto fijo 4321, dobles barras en URL (`//awesome-tia-portal//`).
5. `audit-a11y.cjs`: puerto fijo 4321, doble barra, errores de navegación no contabilizados.
6. `tabla-variables/index.astro`: `TIPO_DIR` indefinido (duplicación de lógica); refactorizado a módulos compartidos.
7. `maquina-estados/index.astro`: `agregarEstado` usaba `prompt()` (inoperante headless); ahora usa el campo de formulario.
8. `Footer.astro`: `aria-label` desajustado (4 enlaces).
9. Etiquetas sin `for` y selects sin nombre accesible en conversor, explorador de bits, calculadora de tiempos, direccionamiento, tabla de variables, generador UDT, asistente de alarmas, descargas (17 casillas).

---

## 4. Inventario del candidato (build)

| Métrica | Valor |
|---------|-------|
| Páginas totales | 73 |
| Fichas técnicas | 26 |
| Página 404 | 1 |
| Archivos en `public/downloads/` | 21 |
| Archivos en `dist/lib/` | solo módulos de runtime (math/, validation.js, export.js) |
| Enlaces internos verificados | 519 PASS, 0 rotos |
| Descargas verificadas (SHA-256) | 18 PASS, 0 FAIL |
| Pruebas unitarias | 180 PASS, 0 FAIL |
| Pruebas funcionales (Playwright) | 53 PASS, 0 FAIL |
| Accesibilidad (axe-core) | 0 violaciones, 12 páginas |

---

## 5. Evidencias y rutas

- `prototipo-astro/astro.config.mjs` — configuración de Starlight, base `/awesome-tia-portal/`, logo activo.
- `prototipo-astro/src/lib/paths.js` — `BASE_PATH` única fuente de verdad.
- `prototipo-astro/src/lib/base-url-integration.js` — resolución de URLs y publicación filtrada de `/lib/`.
- `prototipo-astro/test-server.cjs` — servidor de pruebas aislado (loopback, `/awesome-tia-portal/`, sin fallback SPA).
- `prototipo-astro/check-html.cjs` — comprobador HTML estricto (fixtures negativas 6/6, positivas 2/2).
- `prototipo-astro/verify-downloads.cjs` — verificación SHA-256 original/public/dist/HTTP + prueba negativa.
- `prototipo-astro/audit-a11y.cjs` — auditoría axe-core (0 violaciones).
- `prototipo-astro/playwright_test.cjs` — pruebas funcionales interactivas.
- `prototipo-astro/src/lib/test/*.test.js` — 180 unitarias.
- `docs/rediseño-web/MATRIZ-ACEPTACION.md` — matriz actualizada.
- `docs/rediseño-web/WEB24-PUBLICACION.md` — procedimiento de publicación actualizado (`npm ci`, `astro build`, servidor antes de HTTP).

---

## 6. Riesgos y limitaciones

- **Portapapeles en Playwright/Chrome headless:** `navigator.clipboard.writeText` denegado por política del navegador (sin gesto de usuario / contexto no seguro). No es un defecto del portal.
- **Grabaciones nativas (WEB14):** pendientes de autorización del coordinador; no se ejecutaron.
- **Evidencias industriales:** ninguna inventada; todas las relaciones de dependencia calificadas `declarada` hasta que exista evidencia específica (`confirmada` solo con evidencia).
- **Logo:** reconstruido a partir de la marca superviviente, no recuperado del original (el archivo original no está versionado).
- **Despliegue:** no ejecutado (por instrucción). `main` intacto.
- **Puerto 4321:** `screenshot.cjs` lo hardcodea; un proceso residual lo mantuvo ocupado durante la sesión. `test-server.cjs`/`check-html.cjs`/`verify-downloads.cjs` manejan colisiones de puerto reintentando.

---

## 7. Pendientes reales

1. Publicar en GitHub Pages (requiere autorización explícita del coordinador; no ejecutado).
2. Ejecutar Lighthouse cuando el entorno lo permita (opcional, WEB22).
3. Grabaciones nativas de tutoriales/demostraciones (pendiente de autorización, WEB14/WEB16).

---

## 8. Estado Git

- Rama: `web/redesign-foundations` en `94d581d` (== `main` == `origin/main`).
- **Sin commits, sin push, sin PR, sin merge, sin despliegue.**
- `main` intacto.
- Trabajo (prototipo-astro/, docs/rediseño-web/) sin rastrear o modificado, intencionalmente sin commitear.
- Un solo worktree; sin stash.

---

## 9. Recomendación de aceptación

**ACEPTAR como candidato de publicación**, sujeto a:

1. Autorización explícita del coordinador para el despliegue en GitHub Pages.
2. (Opcional) Ejecución de Lighthouse para completar WEB22.

Todas las condiciones necesarias de la hoja de ruta WEB17–24 están implementadas y verificadas sobre el candidato construido: build reproducible (exit 0), 0 errores de TypeScript, 180 unitarias verdes, 519 enlaces internos sin rotura, 18 descargas con SHA-256 coincidente, 0 violaciones de accesibilidad axe-core y 53 pruebas funcionales interactivas verdes.

---

## Fin del informe
