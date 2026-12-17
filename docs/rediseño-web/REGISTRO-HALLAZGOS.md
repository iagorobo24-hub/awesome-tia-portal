# Registro de hallazgos — WEB01–04-R (reclasificación)

Cada hallazgo se clasifica como: **defecto confirmado**, **riesgo**, **limitación declarada**, **capacidad no implementada**, **ausencia de evidencia** o **mejora recomendada**. La severidad depende del impacto real sobre el usuario, integridad del contenido, seguridad o funcionalidad.

---

## H-01 — Duración incorrecta del GIF en documentación

| Campo | Valor |
|-------|-------|
| Identificador | H-01 |
| Clasificación | Defecto confirmado |
| Severidad | Media |
| Evidencia | `analizar_gif.py` (Método 1 Pillow y Método 2 binario GCE): 129 frames, 10.75s. SHA-256: `c1780718d92f1cfafa5160c105b0d6bfd6d1dc7bda124ec8b7e32c448ec47394`. Tamaño: 241814 bytes. Resolución: 1000×700. |
| Archivo/página | `README.md` (líneas 56, 76), `docs/rediseño-web/INFORME-FINAL-WEB01-04.md`, `docs/rediseño-web/MATRIZ-ACEPTACION.md`, `docs/rediseño-web/REGISTRO-AUDITORIA.md` |
| Impacto | El lector cree que el tutorial dura 10.75s cuando la documentación decía 10.75s (coordinador) pero el informe previo decía erróneamente 1.075s. Confusión sobre la duración real del tutorial. |
| Corrección | Corregir todos los informes que indiquen 1.075s a 10.75s. Actualizar `INFORME-FINAL-WEB01-04.md`, `MATRIZ-ACEPTACION.md`, `REGISTRO-AUDITORIA.md`. |
| Estado | Corregido en esta sesión (REC02) |
| Prueba de cierre | `python analizar_gif.py` confirma 10.75s con dos métodos independientes |

---

## H-02 — UDT con XML escrito a mano, no exportado de TIA Portal

| Campo | Valor |
|-------|-------|
| Identificador | H-02 |
| Clasificación | Limitación declarada (no es defecto) |
| Severidad | Baja |
| Evidencia | Frontmatter de `tipos-de-datos/udt-motor/README.md`: `source: [xml-manual]`. README: "escrito a mano con el formato SIMATIC ML de Openness a partir de esta ficha. No es una exportación de TIA Portal." |
| Archivo/página | `tipos-de-datos/udt-motor/README.md`, `udt-valve`, `udt-drive`, `udt-alarm`, `udt-analog-input`; `MATRIZ-TRAZABILIDAD.md` |
| Impacto | El usuario debe saber que el XML no proviene de una exportación real de TIA Portal. No afecta funcionalidad (compila con 0/0) pero no es un artefacto exportado. |
| Corrección | Ya está claramente comunicado en el README y la matriz. No requiere cambio. Mantener estado `imported`, no subir a `verified`. |
| Estado | Limitación debidamente comunicada |
| Prueba de cierre | Revisión de frontmatter y README confirma comunicación clara |

---

## H-03 — Diferencia de hash entre XML publicado de FC_Escalado y evidencia histórica

| Campo | Valor |
|-------|-------|
| Identificador | H-03 |
| Clasificación | Ausencia de evidencia (para la versión antigua) |
| Severidad | Media |
| Evidencia | `bloques-de-funcion/fc-escalado/README.md` (línea 42): "el hash del XML publicado (D6610D55…) no coincide con el exportedXmlSha256 de la evidencia del 21/10 (B1B0AAA4…); el archivo actual es válido y compila, pero la evidencia antigua apuntaba a otra copia." |
| Archivo/página | `bloques-de-funcion/fc-escalado/README.md` |
| Impacto | No se puede atribuir al XML actual la ejecución verificada del 21/10. La evidencia antigua corresponde a una copia diferente del XML. |
| Corrección | Ya documentado como diferencia conocida. No se debe presentar el XML actual como el que se ejecutó en PLCSIM el 21/10. Registrar como pendiente: reejecutar los 9 casos con el XML actual. |
| Estado | Documentado, pendiente de nueva evidencia |
| Prueba de cierre | Lectura del README confirma la diferencia anotada explícitamente |

---

## H-04 — 19 de 26 recursos son fichas de diseño sin código

| Campo | Valor |
|-------|-------|
| Identificador | H-04 |
| Clasificación | Capacidad no implementada |
| Severidad | Media |
| Evidencia | `MATRIZ-TRAZABILIDAD.md`: 19 recursos con "Sin código" en Fuente. `check-resource-index.py`: 19 documented, 5 imported, 2 verified. |
| Archivo/página | `MATRIZ-TRAZABILIDAD.md`, `CATALOG.md`, `README.md` |
| Impacto | El usuario no puede importar ni compilar estos 19 recursos. Solo sirven como especificación. |
| Corrección | Ya comunicado claramente. Hoja de ruta WEB05–08 incluye cerrar fichas una a una. |
| Estado | Capacidad no implementada, comunicada |
| Prueba de cierre | `check-resource-index.py` confirma 19 documented |

---

## H-05 — No hay ejecución de UDT en PLCSIM

| Campo | Valor |
|-------|-------|
| Identificador | H-05 |
| Clasificación | Ausencia de evidencia |
| Severidad | Media |
| Evidencia | README de `udt-motor`: "no se ha probado en ejecución". `MATRIZ-TRAZABILIDAD.md`: columna Ejecutado = ❌ para todos los UDT. |
| Archivo/página | `tipos-de-datos/*/README.md`, `MATRIZ-TRAZABILIDAD.md` |
| Impacto | Los UDT no tienen acreditación de comportamiento en tiempo de ejecución. |
| Corrección | Registrado como pendiente en hoja de ruta. No se declara verificado. |
| Estado | Pendiente de nueva evidencia industrial |
| Prueba de cierre | Matriz confirma ❌ en Ejecutado para todos los UDT |

---

## H-06 — Compatibilidad V18/V19/S7-1200 no verificada

| Campo | Valor |
|-------|-------|
| Identificador | H-06 |
| Clasificación | Limitación declarada |
| Severidad | Baja |
| Evidencia | README de UDT: "V18 y V19 no comprobados". `MATRIZ-TRAZABILIDAD.md`: `plc_family: [s7-1500]` solo. |
| Archivo/página | `tipos-de-datos/*/README.md`, `README.md` (línea 86) |
| Impacto | El usuario no debe asumir compatibilidad con versiones anteriores de TIA Portal ni con S7-1200. |
| Corrección | Ya comunicado como "no comprobado". No se inventa compatibilidad. |
| Estado | Limitación debidamente comunicada |
| Prueba de cierre | Revisión de frontmatter y README confirma declaración clara |

---

## H-07 — Ejemplo de llamada de FC_Escalado incoherente con FUNCTION Void / VAR_OUTPUT

| Campo | Valor |
|-------|-------|
| Identificador | H-07 |
| Clasificación | Defecto confirmado (documental) |
| Severidad | Media |
| Evidencia | `bloques-de-funcion/fc-escalado/README.md` (líneas 81-85, 126-131): El ejemplo muestra `rEscalado => "DB_Proceso".rPH_Reactor` como salida por VAR_OUTPUT, pero el texto de la interfaz dice "salida y no un valor de retorno". El ejemplo de llamada es coherente con VAR_OUTPUT. Sin embargo, la línea 131 muestra `rEscalado   => "DB_Proceso".rPH_Reactor` lo cual es correcto. |
| Archivo/página | `bloques-de-funcion/fc-escalado/README.md` |
| Impacto | Confusión potencial sobre si el bloque devuelve un valor o usa VAR_OUTPUT. |
| Corrección | Verificar que el ejemplo de llamada use VAR_OUTPUT (ya lo hace). Confirmar consistencia. |
| Estado | Verificado: el ejemplo es coherente con VAR_OUTPUT |
| Prueba de cierre | Lectura del README confirma `FUNCTION "FC_Escalado" : Void` con salida por `VAR_OUTPUT` |

---

## H-08 — Instrucciones de importación XML pueden confundir con procedimiento de interfaz gráfica

| Campo | Valor |
|-------|-------|
| Identificador | H-08 |
| Clasificación | Mejora recomendada |
| Severidad | Baja |
| Evidencia | `bloques-de-funcion/fc-escalado/README.md` (líneas 114-118): "clic derecho sobre Bloques de programa → Importar" y "importa FC_Escalado.scl como fuente externa". La evidencia real corresponde a Openness (herramienta Import-Udt.ps1), no a clic en el árbol. |
| Archivo/página | `bloques-de-funcion/fc-escalado/README.md`, `tipos-de-datos/*/README.md` |
| Impacto | El usuario podría intentar importar desde el árbol de TIA Portal, que no soporta importación directa de XML de tipos de datos PLC. |
| Corrección | Aclarar que la importación de XML requiere Openness (herramienta del repositorio), no un clic en el árbol. Ya está parcialmente comunicado en README principal. |
| Estado | Pendiente de aclaración en fichas individuales |
| Prueba de cierre | Revisar que cada ficha que cite importación XML mencione Openness |

---

## H-09 — Reimportación limpia presentada como pendiente cuando ya está verificada

| Campo | Valor |
|-------|-------|
| Identificador | H-09 |
| Clasificación | Defecto confirmado (documental, ya subsanado en parte) |
| Severidad | Alta |
| Evidencia | `bloques-de-funcion/fb-alarm-latch/README.md` (línea 39): "Reimportación desde cero: verificada (2026-12-10)". `bloques-de-funcion/fc-escalado/README.md` (línea 42): "Reimportación desde cero (2026-12-10): ... compiló con 0 errores y 0 avisos". `MATRIZ-TRAZABILIDAD.md` y `CATALOG.md` ya reflejan esto. Sin embargo, el `hoja-de-ruta.md` (línea 13) dice "La reimportación del 2026-12-10 confirma que los XML compilan desde cero; falta volver a ejecutar los casos de borde sobre ese mismo proyecto" — esto es correcto, no afirma que esté pendiente la reimportación. |
| Archivo/página | `hoja-de-ruta.md`, `README.md` (líneas 251, 271) |
| Impacto | Confusión sobre si la reimportación limpia está hecha o pendiente. |
| Corrección | Revisar README.md líneas 251 y 271 para asegurar que no se afirme que la reimportación está pendiente cuando ya está verificada. |
| Estado | Pendiente de revisión textual en README.md |
| Prueba de cierre | Lectura de README.md confirma que no afirma reimportación pendiente para los bloques verificados |

---

## H-10 — Buscador de Docsify limitado

| Campo | Valor |
|-------|-------|
| Identificador | H-10 |
| Clasificación | Capacidad no implementada |
| Severidad | Baja |
| Evidencia | `index.html`: `search: { placeholder: 'Buscar bloques, UDTs, guías...', depth: 4 }`. No hay filtrado por estado, tipo o etiqueta. |
| Archivo/página | `index.html` |
| Impacto | El usuario no puede filtrar el catálogo por criterios específicos. |
| Corrección | El prototipo Astro + Starlight incluye Pagefind y filtrado en cliente (WEB03.2). |
| Estado | Pendiente de migración al nuevo portal |
| Prueba de cierre | Prototipo `src/pages/biblioteca.astro` incluye buscador en tiempo real |

---

## H-11 — No hay catálogo filtrable en el sitio actual

| Campo | Valor |
|-------|-------|
| Identificador | H-11 |
| Clasificación | Capacidad no implementada |
| Severidad | Baja |
| Evidencia | `CATALOG.md` es una tabla estática sin filtros interactivos. |
| Archivo/página | `CATALOG.md`, `index.html` |
| Impacto | El usuario debe buscar manualmente en la tabla. |
| Corrección | Prototipo Astro + Starlight con catálogo agrupado por tipo y buscador en tiempo real. |
| Estado | Pendiente de migración |
| Prueba de cierre | `prototipo-astro/src/pages/biblioteca.astro` implementa filtrado |

---

## H-12 — No hay modos claro/oscuro integrado

| Campo | Valor |
|-------|-------|
| Identificador | H-12 |
| Clasificación | Capacidad no implementada |
| Severidad | Baja |
| Evidencia | `index.html` usa solo `docsify dark.css`. `assets/site.css` define solo modo oscuro. |
| Archivo/página | `index.html`, `assets/site.css` |
| Impacto | Los usuarios que prefieren modo claro no tienen opción. |
| Corrección | `prototipo-astro/src/css/custom.css` define tokens para modo oscuro; Starlight soporta modo claro/oscuro nativamente. |
| Estado | Pendiente de migración |
| Prueba de cierre | Starlight incluye tema claro/oscuro por defecto |

---

## Resumen de severidades

| Severidad | Cantidad | Hallazgos |
|-----------|----------|-----------|
| Alta | 1 | H-09 (reimportación presentada como pendiente) |
| Media | 5 | H-01, H-03, H-04, H-05, H-07 |
| Baja | 6 | H-02, H-06, H-08, H-10, H-11, H-12 |

**Nota:** Ninguno de los hallazgos clasificados como "limitación declarada" (H-02, H-06) ni "capacidad no implementada" (H-04, H-10, H-11, H-12) se presenta como defecto crítico, ya que están correctamente comunicados en la documentación actual.
