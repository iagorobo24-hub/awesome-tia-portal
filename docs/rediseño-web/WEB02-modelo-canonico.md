# WEB02.1 — Modelo canónico de información

## Objetivo

Definir una fuente única de información a partir del frontmatter YAML de cada README de recurso, reutilizando los generadores actuales (`generate_catalog.py`, `generate_matrix.py`, `check-resource-index.py`) sin crear sistemas paralelos.

## Modelo de datos (campos del frontmatter)

Cada recurso debe tener un `README.md` con frontmatter YAML al inicio del archivo. El modelo canónico reutiliza los campos ya validados por los scripts existentes:

| Campo | Tipo | Obligatorio | Descripción | Ejemplo |
|-------|------|-------------|-------------|---------|
| `name` | string | Sí | Nombre del recurso (prefijo TIA: `UDT_`, `FB_`, `FC_`, `OB`, `Faceplate_`, `Pantalla_`) | `UDT_Motor` |
| `type` | string | Sí | Tipo de recurso: `udt`, `fb`, `fc`, `ob`, `hmi-faceplate`, `hmi-pantalla`, `plantilla` | `udt` |
| `status` | string | Sí | Estado del recurso: `imported`, `verified`, `documented`, `wip`, `planned` | `imported` |
| `level` | string | Sí | Dificultad: `basico`, `medio`, `avanzado` | `basico` |
| `tia_version` | string | No | Versión de TIA Portal objetivo | `V20` |
| `tia_compat` | list[string] | No | Versiones de TIA compatibles declaradas | `[V20]` |
| `plc_family` | list[string] | No | Familia de PLC compatible | `[s7-1500]` |
| `hmi_panel` | list[string] | No | Paneles HMI objetivo | `[comfort, unified]` |
| `depends_on` | list[string] | No | Recursos de los que depende (rutas relativas) | `[tipos-de-datos/udt-motor]` |
| `used_by` | list[string] | No | Recursos que usan este recurso | `[bloques-de-funcion/fb-motor]` |
| `tags` | list[string] | No | Etiquetas para clasificación y búsqueda | `[motor, control, udt]` |
| `source` | list[string] | No | Artefactos fuente en la carpeta: `scl`, `xml`, `xml-manual` | `[xml-manual]` |
| `build` | string | No | Resultado de compilación: `0 errores y 0 avisos` | `0 errores y 0 avisos` |
| `run` | string | No | Resultado de ejecución: `X/Y pasos, Z casos` | `65/65 pasos, 9 casos` |
| `evidence` | list[string] | No | Ficheros de evidencia en la carpeta | `[evidencia-plcsim-2026-10-21.json]` |

## Estados del recurso (WEB02.2)

El modelo distingue claramente los siguientes niveles, sin presupuestar que todos estén alcanzados:

| Estado | Significado | Requisito mínimo |
|--------|-------------|------------------|
| `planned` | Planificado | Recurso identificado, sin ficha |
| `documented` | Documentado | README con interfaz, uso y límites; sin artefacto |
| `imported` | Importable | README + `.xml` (escrito a mano o exportado) que importa y compila en V20 con 0/0; sin prueba de ejecución |
| `verified` | Ejecutado en simulación | Fuente + `.xml`, compilado, descargado a CPU virtual, casos de comportamiento observados con evidencia JSON |
| `wip` | En curso | Recurso identificado y en desarrollo activo |

## Distinción versión objetivo vs. verificada

- **Versión objetivo** (`tia_version`): la versión para la que se diseñó el recurso.
- **Compatibilidad declarada** (`tia_compat`): versiones que el autor considera compatibles, sin prueba.
- **Compatibilidad comprobada**: solo se puede afirmar tras prueba documentada en esa versión.
- **Identidad del artefacto**: hash SHA-256 del `.scl`/`.xml` en la evidencia.
- **Identidad del artefacto probado**: hash del artefacto que se descargó y ejecutó en PLCSIM.
- **Fecha y entorno de validación**: fecha, build de TIA Portal, CPU, firmware, PLCSIM version.

Una evidencia histórica de ejecución (por ejemplo, el 21/10/2026) **no** acredita automáticamente ejecución sobre cualquier versión posterior del XML. Cada cambio en el artefacto requiere nueva evidencia.

## Generadores reutilizados

- `scripts/generate_catalog.py`: genera `CATALOG.md` a partir del frontmatter.
- `scripts/generate_matrix.py`: genera `MATRIZ-TRAZABILIDAD.md` a partir del frontmatter.
- `scripts/check-resource-index.py`: verifica que README, matriz y sidebar cubran todas las carpetas.
- `scripts/check-referenced-files.py`: verifica que los archivos citados en cada README existan en su carpeta.
- `scripts/check-local-links.py`: verifica enlaces internos rotos.
- `scripts/validate-xml.py`: valida que los XML estén bien formados, UTF-8 sin BOM, sin datos sensibles.

## Contratos de bloque (WEB02.3)

Las llamadas SCL y las instrucciones de importación deben coincidir con los contratos reales:

- Un `FUNCTION` (FC) en TIA Portal V20 exige el tipo de retorno en la cabecera (`FUNCTION "X" : Void`) y rechaza `VERSION`, `AUTHOR` y `FAMILY`. La salida va por `VAR_OUTPUT`.
- Un `FUNCTION_BLOCK` (FB) permite `VERSION`, `AUTHOR`, `FAMILY` y usa `VAR_INPUT`, `VAR_OUTPUT`, `VAR_IN_OUT`.
- La importación de XML de tipos de datos PLC no se hace desde el árbol de TIA Portal; requiere la API Openness (herramienta `tools/import-udt/`).

## Corregciones documentales acreditadas

Durante WEB01 se identificaron las siguientes inconsistencias documentales (corregibles sin nueva prueba industrial):

1. **README principal**: la afirmación "Los 5 UDT se importan en un proyecto V20 por defecto y compilan con 0 errores y 0 avisos" está verificada (evidencia del 10/12/2026). No se modifica.
2. **README de `fb-alarm-latch`**: menciona una recompildación de hardware con 3 errores corregidos con `tia-inspect --isolated` y `DisableUnconfiguredPlcConfigurationProtection`. Esto es un hallazgo documentado, no un error a corregir.
3. **README de `fc-escalado`**: anota explícitamente la diferencia entre el hash del XML publicado (`D6610D55…`) y el `exportedXmlSha256` de la evidencia del 21/10 (`B1B0AAA4…`). Esto ya está documentado como diferencia conocida, no como error.
4. **Matriz de trazabilidad**: la columna "Ejecutado" para `fb-alarm-latch` dice "65/65 pasos, 9 casos" y para `fc-escalado` "33/33 pasos, 9 casos". Coincide con las evidencias JSON. No se modifica.

No se presenta ninguna operación como verificada sin la correspondiente prueba industrial.
