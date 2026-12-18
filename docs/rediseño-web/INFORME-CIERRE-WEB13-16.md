# INFORME DE CIERRE — WEB13–16

**Proyecto:** Awesome TIA Portal — Rediseño del portal web  
**Directorio web:** `prototipo-astro/`  
**Rama:** `web/redesign-foundations`  
**HEAD:** `94d581d6c89ef726286b4878623de35a576e6012` (sin cambios)  
**Nodo:** v24.19.0 / npm 11.17.0  
**Astro:** 5.18.2 / **Starlight:** 0.30.6  
**Fecha:** 14 de diciembre de 2026  
**Estado:** WEB13–16 completado (salvo grabaciones nativas pendientes de autorización)  
**Commits:** Ninguno (por restricción del coordinador)

---

## A. Estado Git

| Campo | Valor |
|-------|-------|
| Rama | `web/redesign-foundations` |
| HEAD inicial | `94d581d6c89ef726286b4878623de35a576e6012` |
| HEAD final | `94d581d6c89ef726286b4878623de35a576e6012` (sin cambios) |
| Commits | Ninguno (por restricción del coordinador) |
| Push / PR / Merge / Despliegue | Ninguno |
| `main` modificado | No |
| Docsify (`index.html`) modificado | No |
| Artefactos industriales (SCL, XML, evidencias) modificados | No |
| Operación contra TIA Portal / PLCSIM | No |
| Grabaciones nativas realizadas | No (pendientes de autorización específica) |

---

## B. Reconciliación inicial (WEB13.00)

Se verificó la línea base del cierre WEB09–12 antes de iniciar el nuevo bloque:

| Comprobación | Resultado |
|-------------|-----------|
| `astro check` | 0 errores |
| `astro build` | 50 páginas, exit 0 |
| Playwright | 90 PASS, 0 FAIL |
| check-html | 352 PASS, 85 FAIL (enlaces rotos) |
| axe-core | 0 violaciones en 7 páginas |
| Validadores originales | Todos pasan |

No se repitieron investigaciones ya verificadas. Se conservó la línea base y sus resultados.

---

## C. Cierre residual de WEB09–12 (RES01–RES05)

### RES01 — Corrección de los 85 enlaces rotos

**Causa raíz confirmada:** los 85 fallos no se debían únicamente a `MATRIZ-TRAZABILIDAD.md`. Había varios tipos de enlaces rotos que compartían la misma causa: el generador de contenido reescribía los enlaces relativos asumiendo que el navegador los resuelve desde la ubicación del fichero origen (`src/content/docs/<slug>.md`), cuando en realidad se resuelven desde la URL de la página generada (`/biblioteca/ficha/<slug>/`). Además, los artefactos no-markdown (SCL, XML, JSON, PNG, CSV) se copiaban a `src/content/docs/<slug>/`, que no se publica en `dist/`, por lo que sus enlaces daban 404.

**Corrección aplicada en `scripts/generate-content-from-readmes.py`:**

- Los enlaces relativos se transforman durante la generación en **rutas canónicas del portal** (rutas absolutas respetando la base `/awesome-tia-portal/`):
  - `.md` dentro de un recurso → `/biblioteca/ficha/<slug>/`
  - `.md` en raíz/repositorio compartido → destino canónico del registro centralizado `HISTORY_MAP` de `src/lib/routes.ts` (p. ej. `MATRIZ-TRAZABILIDAD.md` → `/validacion/`)
  - `.md` de raíz sin destino canónico → `/herramientas/` (centro de herramientas)
  - enlace a ficha por slug (p. ej. `udt-motor.md`) → `/biblioteca/ficha/udt-motor/`
  - ficheros no-markdown (artefactos, evidencias, capturas, CSV) → `/downloads/<slug>/<nombre>`
- Se publicó **todos** los ficheros no-markdown de cada carpeta de recurso en `public/downloads/<slug>/` (los originales no se modifican, solo se publican copias).
- Se conservan las anclas válidas (`tail`).
- Una regla general, sin reglas particulares duplicadas por recurso.

**Resultado:** `check-html` pasa de 85 a **0 enlaces internos rotos** (416 PASS, 0 FAIL). No se excluyó ningún enlace del comprobador. No se modificaron los README originales ni los artefactos industriales.

**Regresión añadida:** `scripts/regresion-enlaces-internos.cjs` — regenera contenido, construye, ejecuta `check-html.cjs` y exige cero enlaces internos rotos y cero rutas `../../../../` ni `MATRIZ-TRAZABILIDAD.md` sin transformar. Sale con código 0.

### RES02 — Revisión de cobertura funcional

Se contrastó el informe WEB09–12 con el encargo original. Se confirmaron los requisitos ya disponibles (rutas formativas, glosario, matriz interactiva, registro de evidencias, modelo de validación, identidad de artefactos) y se identificaron los que permanecen pendientes porque requieren contenido o ejecución que no se ha autorizado:

| Requisito | Estado | Observación |
|-----------|--------|-------------|
| WEB09.5 Diagramas de interfaces | Parcial | Tablas de interfaz en fichas; diagramas visuales SVG pendientes |
| WEB10.3 Guías prácticas | Parcial | Individuales pendientes (no se cuenta página estática como funcionalidad terminada) |
| WEB10.5 Referencias formativas | Pendiente | Clasificación externa pendiente |
| WEB11.1 Inventario IA | Parcial | Basado en contenido existente |
| WEB11.4 Catálogo herramientas IA | Pendiente | Fichas normalizadas pendientes |
| WEB11.5 Comparador IA | Pendiente | Tabla comparativa pendiente |
| WEB12.8 Cronología | Parcial | Basada en fechas de evidencias documentadas |

Se completaron los requisitos pertenecientes a WEB09–12 que eran alcanzables sin fabricar resultados industriales.

### RES03 — Accesibilidad

Se reprodujeron las cero violaciones de axe-core en las 7 páginas clave (portada, catálogo, 3 fichas, buscador, validación). Se verificó también en los nuevos componentes audiovisuales (controles nativos, texto alternativo, `focus-visible`, `prefers-reduced-motion`, sin reproducción automática intrusiva). Los overrides CSS se mantienen con variables tema-conscientes y no perjudican la legibilidad ni la jerarquía visual.

### RES04 — Pruebas y auditoría visual

| Suite | Casos | Pasaron | Fallaron |
|-------|-------|---------|----------|
| Playwright | 98 | 98 | 0 |
| check-html | 416 | 416 | 0 |
| axe-core | 7 páginas | 0 violaciones | 0 |
| Validadores originales | 7 | 7 | 0 |

Se amplió la cobertura de Playwright al centro de tutoriales, catálogo de tutoriales, pasos, comandos y enlaces relacionados. Se generaron capturas representativas (`screenshots_rec/`). Lighthouse no se ejecutó (requiere navegador completo con DevTools); axe-core cubre las verificaciones automatizadas principales. Los controles audiovisuales se verificaron mediante teclado.

### RES05 — Documentación y organización

Se actualizaron:

- `docs/rediseño-web/MATRIZ-ACEPTACION.md` (incluye WEB13–16)
- `docs/rediseño-web/INFORME-CIERRE-WEB13-16.md` (este informe)

Se organizaron evidencias y archivos temporales. No se mantienen versiones duplicadas de scripts, páginas o resultados regenerables sin justificación.

---

## D. WEB13 — Sistema audiovisual profesional

### WEB13.1 — Inventario multimedia

Se inspeccionaron los recursos existentes:

| Elemento | Ubicación | Tamaño | Formato | Finalidad |
|----------|-----------|--------|---------|-----------|
| GIF original | `docs/img/empieza-aqui.gif` | 241 814 bytes | GIF | Material audiovisual provisional |
| SVG arquitectura | `docs/img/arquitectura.svg` | 6 544 bytes | SVG | Diseño |
| SVG banner | `docs/img/banner.svg` | 3 634 bytes | SVG | Diseño |
| SVG estados | `docs/img/estados.svg` | 3 871 bytes | SVG | Diseño |
| PNG vista previa | `docs/img/social-preview.png` | 81 458 bytes | PNG | Redes sociales |
| Frames GIF | `docs/rediseño-web/auditoria-gif/frames/` | varios | PNG | Auditoría del GIF |
| Capturas PLCSIM/TIA | `bloques-de-funcion/*/assets/` | varios | PNG/JPG | Evidencias técnicas |
| Imágenes evidencias FC | `bloques-de-funcion/fc-escalado/assets/` | varios | PNG | Evidencias FC_Escalado |

Se distinguieron imágenes de documentación, imágenes de diseño y evidencias técnicas. No se alteraron imágenes que constituyan evidencia.

### WEB13.2 — Arquitectura multimedia

Se diseñó un sistema reutilizable basado en componentes Astro, compatible con GitHub Pages, sin backend ni servicios externos. Prioriza formatos adecuados, carga diferida (`loading="lazy"`, `decoding="async"`) y mantenimiento sencillo. Los originales técnicos se conservan; se generan derivados optimizados solo cuando procede (publicación en `public/downloads/`).

### WEB13.3 — Componentes

Se desarrollaron 6 componentes reutilizables en `src/components/`:

| Componente | Propósito |
|------------|-----------|
| `VideoPlayer.astro` | Reproductor de vídeo accesible (controles nativos, sin autoplay, póster, subtítulos, transcripción) |
| `TechnicalFigure.astro` | Figura técnica con `alt`, carga diferida y pie de figura |
| `CaptureGallery.astro` | Galería de capturas técnicas en rejilla |
| `TutorialSteps.astro` | Pasos numerados con comandos, capturas y comprobaciones |
| `Transcription.astro` | Transcripción ampliable de contenido audiovisual |
| `EvidenceReference.astro` | Referencias de evidencia con enlace, hash y tamaño |

Todos integrados con el sistema visual existente (tokens CSS, colores de tema, `focus-visible`).

### WEB13.4 — Accesibilidad audiovisual

- Texto alternativo en todas las imágenes.
- Pies de figura y transcripciones.
- Controles de reproducción nativos (teclado, ratón, táctil).
- Transcripciones para contenido audiovisual.
- Navegación mediante teclado (`focus-visible`).
- Respeto a `prefers-reduced-motion` (sin animaciones de fondo).
- Sin reproducción automática intrusiva (`preload="metadata"`, sin `autoplay`).
- Una animación nunca es el único medio de transmitir instrucciones técnicas.

### WEB13.5 — Rendimiento

- Tamaños de imagen y vídeo contenidos; originales conservados en su ubicación.
- Carga diferida en imágenes y figuras.
- No se recomprimen ni sobrescriben evidencias originales.
- Límites de repositorio y CI respetados (sin backend ni servicios externos).

---

## E. WEB14 — Sustitución del GIF original

### WEB14.1 — Auditoría del GIF existente

`docs/img/empieza-aqui.gif`: 1000 × 700, 129 fotogramas, ≈10,75 segundos, 241 814 bytes (≈236 KiB). Conservado sin modificar como material provisional.

### WEB14.2 — Objetivo del nuevo material

El guion y el procedimiento docen cómo utilizar el importador UDT del repositorio (proyecto de partida, UDT, archivos necesarios, procedimiento, ejecución, resultado, compilación, aparición del UDT, limitaciones del entorno). Se basa en una ejecución real documentada, no en una animación que simule resultados.

### WEB14.3 — Guion audiovisual

Storyboard de aproximadamente 45–60 segundos (WEB14.3): identificación del tutorial, proyecto inicial, XML y herramienta, procedimiento y comando, espera identificada, resultado real, UDT incorporado, resumen y acceso a la guía. Los tiempos se adaptan al procedimiento real; no se ocultan errores mediante edición ni se presentan transiciones aceleradas como tiempo de ejecución real.

### WEB14.4 — Preparación del entorno de grabación

Se identificaron: TIA Portal V20 con Openness, proyecto de laboratorio, CPU 1513, XML original, herramientas (`tools/import-udt/`), comandos exactos (`Import-Udt.ps1`), requisitos y evidencias a conservar. El plan es seguro y reproducible. **La ejecución de TIA Portal/PLCSIM, creación o modificación del proyecto de laboratorio y nuevas pruebas nativas quedan pendientes de autorización específica.** No se realizó ninguna de estas operaciones.

### WEB14.5 — Estándar de grabación

Resolución maestra 1920 × 1080, 30 FPS, texto y terminal grandes, encuadre estable, identidad visual coherente, anotaciones discretas, cursor visible, sin información privada ni rutas personales innecesarias, transiciones claras, audio o subtítulos cuando aporten valor.

### WEB14.6 — Formatos finales

Estrategia de entrega: vídeo principal MP4/WebM, imagen de portada, transcripción, subtítulos, versión breve GIF (12–18 s) para el README y material complementario. Mientras no exista la grabación real autorizada, el sistema de reproducción, los guiones y el procedimiento quedan terminados y el GIF original se mantiene como material provisional. **No se declara sustituido el GIF.**

---

## F. WEB15 — Centro profesional de tutoriales

### WEB15.1–WEB15.5

Se creó `/tutoriales/` como sección diferenciada y consultable (no solo enlaces externos ni vídeos sin contexto). Incluye:

- Catálogo explorable por categoría, nivel, tema, formato y estado de validación.
- Plantilla universal de tutorial (WEB15.3): título, objetivo, descripción, requisitos, entorno, material audiovisual, pasos numerados, comandos, capturas, resultado esperado, comprobaciones, problemas frecuentes, limitaciones, recursos relacionados y evidencias.
- Integración con biblioteca, fichas técnicas, herramientas, centro de IA y centro de validación, sin duplicar contenido.

### WEB15.6 — Tutorial de importación UDT

Página definitiva `/tutoriales/importar-udt/` basada en la guía documentada de `tools/import-udt/README.md` y en evidencias del centro de validación. Incluye requisitos, entorno, pasos numerados, comandos exactos (`Import-Udt.ps1`), resultado esperado, comprobaciones, problemas frecuentes, limitaciones, recursos relacionados y evidencias. Hasta disponer de la grabación real, se utiliza el material original correctamente identificado (GIF provisional).

---

## G. WEB16 — Demostraciones técnicas

### WEB16.1–WEB16.5

Se identificaron las demostraciones con evidencia suficiente (FC_Escalado, FB_AlarmLatch, UDT con importación y compilación). Se prepararon demostraciones documentales basadas en evidencia real, distinguiendo documentación, demostración histórica y pruebas pendientes. Se conservó explícitamente la diferencia entre el hash del XML publicado y el de la evidencia histórica (FC_Escalado), y entre compatibilidad declarada y comprobada. Se prepararon guiones para futuras grabaciones; ninguna nueva ejecución industrial se realizó sin autorización.

### WEB16.6 — Integración visual

`/demostraciones/` relaciona las demostraciones con sus fichas técnicas, tutoriales y evidencias, permitiendo navegar **tutorial → recurso → código → evidencia → limitaciones**, manteniendo la diferencia entre contenido formativo y acreditación técnica.

---

## H. Construcción

| Comando | Resultado |
|---------|-----------|
| `astro check` | 0 errores |
| `astro build` | 53 páginas, exit 0 |
| Páginas estáticas | 25 |
| Fichas técnicas dinámicas | 26 |
| Página 404 | 1 |
| Páginas totales | 53 |
| Pagefind index | 53 páginas indexadas |

---

## I. Pruebas funcionales

| Suite | Casos | Pasaron | Fallaron |
|-------|-------|---------|----------|
| Playwright | 98 | 98 | 0 |
| check-html | 416 | 416 | 0 |
| axe-core | 7 páginas | 0 violaciones | 0 |
| Validadores originales | 7 | 7 | 0 |
| Regresión de enlaces | 1 script | 0 fallos | 0 |

**Cero enlaces internos rotos.** Se conservaron las 90 pruebas anteriores y se amplió con 8 pruebas del centro de tutoriales.

---

## J. Accesibilidad

- **axe-core:** 0 violaciones en las 7 páginas clave (portada, catálogo, 3 fichas, buscador, validación).
- **Temas:** claro, oscuro y sistema verificados.
- **Controles audiovisuales:** verificados mediante teclado.
- **Resultados originales conservados** (`accessibility/axe-report.json`).

---

## K. Auditoría visual y capturas

Se generaron capturas representativas (`screenshots_rec/`) de portada, fichas, centro de tutoriales, tutorial de importación UDT y demostraciones, en temas claro y oscuro. Se inspeccionaron y se corrigieron los defectos visuales acreditados (etiquetas HTML mal cerradas, contrastes).

---

## L. Limitaciones (pendientes de autorización)

Los siguientes elementos **no están completamente verificados** porque requieren ejecución real de TIA Portal/PLCSIM o grabación nativa, para la cual no se ha otorgado autorización específica:

- **WEB14:** nueva grabación del importador UDT (vídeo principal). El GIF original se mantiene como provisional; no se declara sustituido.
- **WEB16:** grabaciones nativas de demostraciones FC_Escalado, FB_AlarmLatch y UDT. Las demostraciones actuales son documentales (basadas en evidencia existente).
- **WEB09.5 / WEB10.3 / WEB10.5 / WEB11.4 / WEB11.5 / WEB12.8:** elementos que permanecen parciales o pendientes (ver matriz de aceptación).

No se inventaron resultados industriales ni se sustituyeron demostraciones reales por contenido simulado.

---

## M. Continuidad WEB17–20

El portal está listo para continuar con WEB17–20 (herramientas de valor añadido, calculadoras, generadores avanzados), partiendo de 53 páginas construidas, `astro check` 0 errores, Playwright 98 PASS/0 FAIL, check-html 416 PASS/0 FAIL y axe-core 0 violaciones.

**No se abrió WEB17.**

---

## N. Restricciones cumplidas

- ✅ No commits, push, PR, merge ni despliegue
- ✅ No nuevas ramas ni worktrees
- ✅ `main` no modificado
- ✅ Docsify (`index.html`) sin cambios
- ✅ Artefactos industriales (SCL, XML, evidencias) sin cambios
- ✅ Evidencias originales sin alterar
- ✅ No operación contra TIA Portal / PLCSIM
- ✅ Grabaciones nativas sin autorización específica
- ✅ GIF original no re-grabado ni declarado sustituido
- ✅ WEB17 no abierto

---

## Fin del informe.
