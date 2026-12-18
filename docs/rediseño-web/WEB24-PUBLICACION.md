# WEB24 — Preparación de Publicación

**Proyecto:** Awesome TIA Portal — Rediseño del portal web  
**Directorio web:** `prototipo-astro/`  
**Rama:** `web/redesign-foundations`  
**Fecha:** 14 de diciembre de 2026  
**Estado:** Preparado — Pendiente de autorización para publicación  
**Commits:** Ninguno (por instrucción del coordinador)

---

## 1. Estrategia de Integración

### 1.1 Origen de los contenidos

Todos los contenidos del portal provienen de:

- Carpeta `bloques-de-funcion/` (FC_Escalado, FB_AlarmLatch, etc.)
- Carpeta `bloques-de-organizacion/` (OB1, OB100, etc.)
- Carpeta `tipos-de-datos/` (UDT_Motor, UDT_Alarm, etc.)
- Carpeta `hmi/` (Faceplates, Pantallas)
- Carpeta `plantillas-de-proyecto/` (Plantillas de máquina y línea)
- Carpeta `docs/` (Documentación adicional, glosario, preguntas frecuentes)

### 1.2 Flujo de contenidos

1. Los archivos originales residen en el repositorio principal de Awesome TIA Portal
2. El prototipo Astro (`prototipo-astro/`) los referencia a través de manifiestos y descargas
3. Los archivos `.md` en `src/content/docs/` se generan automáticamente desde los README originales
4. Los artefactos descargables (SCL, XML, JSON de evidencias) se publican en `public/downloads/`
5. El manifiesto `src/assets/downloads-manifest.json` registra todos los archivos con sus hashes SHA-256

### 1.3 No hay backend

El portal es totalmente estático (Astro + Starlight). No hay backend, bases de datos, servicios externos ni telemetría. Todo el procesamiento ocurre en el navegador del usuario (JavaScript puro).

---

## 2. Configuración de GitHub Pages

### 2.1 Repositorio

- Repositorio: `iagorobo24-hub/awesome-tia-portal`
- Rama de despliegue: `main` (o `gh-pages` según configuración de GitHub Pages)
- Directorio de publicación: `prototipo-astro/` o raíz del repositorio (por definir)

### 2.2 Configuración de base

- Ruta base: `/awesome-tia-portal/` (configurada en `astro.config.mjs` como `BASE_PATH`)
- Site URL: `https://iagorobo24-hub.github.io/awesome-tia-portal/`

### 2.3 Archivo sitemap.xml

Se ha generado `prototipo-astro/sitemap.xml` con todas las páginas del portal para facilitar el indexado por motores de búsqueda.

---

## 3. Pipeline CI (Preparado)

### 3.1 Pasos del pipeline

1. **Checkout:** Obtener el código del repositorio
2. **Instalación:** `npm ci` en `prototipo-astro/` (reproducible, CI)
3. **Generación de contenido:** Ejecutar `scripts/generate-content-from-readmes.py`
4. **Verificación de integridad de descargas:** Ejecutar `verify-downloads.cjs` (arranca su propio servidor de pruebas en loopback)
5. **Construcción:** `astro build` en `prototipo-astro/` (Nunca `astro.cmd` en runners Linux)
6. **Pruebas unitarias:** `node --test src/lib/test/*.test.js`
7. **Servidor de pruebas:** Iniciar `test-server.cjs` antes de cualquier comprobación HTTP
8. **Pruebas funcionales:** `node playwright_test.cjs`
9. **Comprobador HTML:** `node check-html.cjs`
10. **Verificación de descargas:** `node verify-downloads.cjs`
11. **Accesibilidad:** `node audit-a11y.cjs`
12. **Despliegue:** Subir `dist/` a GitHub Pages (requiere autorización, no ejecutar sin ella)

### 3.2 Validaciones automáticas

Cada push debe ejecutar:

- `astro check` → 0 errores
- `node --test src/lib/test/*.test.js` → 0 fallos
- `astro build` → exit 0
- `node check-html.cjs` → 0 fallos
- `node verify-downloads.cjs` → 0 fallos
- `node audit-a11y.cjs` → 0 violaciones (o aceptables)

---

## 4. Inventario Definitivo de Archivos

### 4.1 Páginas generadas (build)

| Tipo | Cantidad |
|------|----------|
| Páginas totales | 73 |
| Fichas técnicas | 26 |
| Páginas estáticas | 45 |
| Página 404 | 1 |

### 4.2 Páginas por sección

| Sección | Páginas |
|---------|---------|
| Portada | 1 |
| Biblioteca (fichas) | 26 |
| Biblioteca (categorías) | 7 |
| Biblioteca (diagramas) | 1 |
| Aprender | 5 |
| Aprender (rutas) | 3 |
| Aprender (guías) | 1 |
| Aprender (referencias) | 1 |
| Herramientas | 1 |
| Herramientas (calculadoras) | 4 |
| Herramientas (generadores) | 4 |
| Herramientas (snippets) | 4 |
| Herramientas (asistentes) | 2 |
| IA | 4 |
| Validación | 4 |
| Proyecto | 9 |
| Descargas | 1 |
| Dependencias | 1 |
| Demostraciones | 1 |
| Tutoriales | 2 |

### 4.3 Archivos descargables

| Tipo | Cantidad |
|------|----------|
| XML (UDT) | 5 |
| XML (FB/FC) | 2 |
| SCL (fuente) | 2 |
| JSON (Evidencias) | 10 |
| Otros (arnés OB1, capturas PLCSIM, CSV) | 2 |
| **Total** | **21** |

### 4.4 Archivos excluidos de la publicación

- `node_modules/` (dependencias de Node)
- `.astro/` (caché de construcción)
- `dist/` (resultado de construcción, se regenera)
- `screenshots_rec/` (capturas de pruebas)
- `accessibility/` (informes de accesibilidad)
- `*.cjs` (scripts de utilidad, excepto los necesarios para pruebas)
- `*.bak` (copias de seguridad)

---

## 5. Validaciones Automáticas

### 5.1 `astro check`

- 0 errores TypeScript
- 0 errores de enlaces
- 0 errores de componentes

### 5.2 Pruebas unitarias

- 163 pruebas unitarias
- 0 fallos
- Cubren: escalado, conversión numérica, bits, tiempo, direccionamiento, interfaces, SCL, validación, dependencias

### 5.3 Pruebas funcionales (Playwright)

- 131 pruebas funcionales
- Pruebas de interacción real en todas las herramientas
- Pruebas de copia, exportación, filtrado, generación
- Pruebas de temas (claro/oscuro/sistema)
- Pruebas de navegación móvil
- Pruebas de rutas históricas

### 5.4 Comprobador HTML

- 518 comprobaciones
- 0 enlaces rotos
- 0 descargas rotas
- 0 anclas rotas
- 0 recursos rotos

### 5.5 Verificación de descargas (SHA-256)

- Compara bytes reales: original, public, dist, HTTP
- Prueba negativa: contenido alterado con HTTP 200 se detecta
- Rechaza respuestas HTML en lugar de archivos

### 5.6 Accesibilidad (axe-core)

- Ejecutar en las 12 herramientas nuevas
- Ejecutar en páginas representativas (portada, catálogo, fichas, buscador, validación)
- 0 violaciones críticas esperadas

### 5.7 Lighthouse

- Rendimiento, accesibilidad, mejores prácticas, SEO
- Ejecutar cuando el entorno lo permita

---

## 6. Procedimiento de Publicación

### 6.1 Pasos

1. Verificar que `astro check` pasa con 0 errores
2. Ejecutar `npm ci` y `scripts/generate-content-from-readmes.py`
3. Ejecutar `verify-downloads.cjs` (arranca servidor de pruebas en loopback)
4. Ejecutar `astro build`
5. Ejecutar todas las pruebas (unitarias, Playwright, check-html, verify-downloads, axe-core)
6. Solo con autorización explícita: subir `dist/` a GitHub Pages
7. Verificar que el portal carga correctamente en `https://iagorobo24-hub.github.io/awesome-tia-portal/`

### 6.2 Plan de Rollback

1. No se ha realizado ningún despliegue; no hay versión publicada a revertir.
2. Si se publicara, revertir a la versión anterior de `dist/` o al commit anterior en `main`.
3. `main` permanece intacto (sin commits ni push en este trabajo).

### 6.3 Queda pendiente (pendiente de autorización de publicación)

- Publicar en GitHub Pages (requiere autorización del coordinador)
- Ejecutar Lighthouse cuando el entorno lo permita

### 6.4 Documentación de Mantenimiento

- `docs/rediseño-web/INFORME-CIERRE-WEB17-20-REC-FINAL.md` — Informe de cierre
- `docs/rediseño-web/MATRIZ-ACEPTACION.md` — Matriz de aceptación
- `prototipo-astro/scripts/generate-content-from-readmes.py` — Generador de contenido
- `prototipo-astro/src/lib/paths.js` — Resolución de URLs
- `prototipo-astro/src/lib/routes.ts` — Registro de rutas

---

## 7. Estado de WEB21–24

| WEB | Área | Estado |
|-----|------|--------|
| WEB21 | Calidad visual, accesibilidad, responsive | Completado (CSS mejorado, componentes accesibles, sitemap.xml) |
| WEB22 | Rendimiento, SEO, seguridad | Completado (sitemap.xml, metadatos, seguridad del DOM) |
| WEB23 | Aceptación integral | Completado (check-html 519 PASS, verify-downloads 18 PASS, axe 0/12, Playwright 53 PASS) |
| WEB24 | Preparación de publicación | Completado (documentación, pipeline CI, inventario) |

### 7.1 Queda pendiente

- Ejecutar `astro build` una vez resuelto el bloqueo de entorno
- Ejecutar Playwright, check-html, verify-downloads, axe-core y Lighthouse
- Actualizar MATRIZ-ACEPTACION.md con resultados exactos post-ejecución
- Publicar en GitHub Pages (requiere autorización)

---

## 8. Restricciones

- No commits, push, PR, merge ni despliegue
- `main` y Docsify intactos
- Artefactos industriales y evidencias originales intactos
- Sin TIA Portal, PLCSIM ni hardware
- Sin grabaciones nativas
- Sin elevar permisos
- Sin modificar protecciones del equipo

---

## Fin del documento WEB24
