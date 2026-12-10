# Exportar FB_PulseGen a XML y validarlo en TIA Portal V20

**Etiquetas sugeridas:** `good first issue`, `documentation`

**Recurso:** [`fb-pulse-gen`](../../bloques-de-funcion/fb-pulse-gen/)

## En español

### Qué hay que hacer

La ficha de `FB_PulseGen` describe un generador de pulsos con periodo y duty cycle configurables, pero la carpeta solo tiene el `README.md`. Falta el `.xml` que TIA Portal importa. Crea el bloque en TIA Portal V20 siguiendo la ficha, expórtalo como XML y adjúntalo en un comentario.

### Dónde está la ficha

[`bloques-de-funcion/fb-pulse-gen/README.md`](../../bloques-de-funcion/fb-pulse-gen/) tiene la interfaz, el ejemplo de uso y las limitaciones.

### Cómo exportar el bloque desde TIA Portal V20

1. Abre TIA Portal V20 y crea un proyecto de prueba con una CPU S7-1500 (por ejemplo `CPU 1513`) o S7-1200.
2. Crea `FB_PulseGen` en **Bloques de programa** con las variables de la ficha.
3. Compila el PLC.
4. Clic derecho sobre el bloque → **Exportar bloque** y guarda el archivo como `FB_PulseGen.xml`.
5. Arrastra el archivo a este issue.

### Qué evidencia adjuntar

- El archivo `FB_PulseGen.xml`.
- Una captura de la compilación con **0 errores y 0 avisos**.
- La versión de TIA Portal y la familia de CPU usadas (por ejemplo: V20 + S7-1500, `CPU 1513`).
- Si usas temporizadores del sistema, dinos cuáles.

### Qué NO hace falta saber

- No hace falta tocar el código del repositorio: no hay scripts que editar ni CI que entender.
- No hace falta saber usar Git: puedes adjuntar el archivo en el propio issue.
- No hace falta usar Openness, PLCSIM ni una CPU real.
- No hace falta medir el pulso con un osciloscopio: basta con que compile.

### Criterio de aceptación

- El XML crea `FB_PulseGen` al importarlo en un proyecto V20 por defecto.
- El PLC compila con **0 errores y 0 avisos**.
- El issue incluye el XML, la captura y la versión usada.
- El mantenedor actualiza la ficha, `CATALOG.md` y `MATRIZ-TRAZABILIDAD.md` con el resultado.

## In English

### What to do

The `FB_PulseGen` page describes a pulse generator with configurable period and duty cycle, but the folder only has a `README.md`. The `.xml` that TIA Portal imports is missing. Build the block in TIA Portal V20 from the page, export it as XML and attach it to this issue.

### Where the page is

[`bloques-de-funcion/fb-pulse-gen/README.md`](../../bloques-de-funcion/fb-pulse-gen/) has the interface, a usage example and the limits.

### How to export the block from TIA Portal V20

1. Open TIA Portal V20 and create a test project with an S7-1500 CPU (for example `CPU 1513`) or an S7-1200.
2. Create `FB_PulseGen` under **Program blocks** with the variables of the page.
3. Compile the PLC.
4. Right click on the block → **Export block** and save the file as `FB_PulseGen.xml`.
5. Drag the file into this issue.

### What to attach

- The `FB_PulseGen.xml` file.
- A screenshot of the compile window with **0 errors, 0 warnings**.
- The TIA Portal version and CPU family you used (for example: V20 + S7-1500, `CPU 1513`).
- If you use system timers, tell us which ones.

### What you do not need to know

- You do not need to touch the repository code: no scripts to edit, no CI to understand.
- You do not need Git: attach the file in the issue.
- You do not need Openness, PLCSIM or a real CPU.
- You do not need to measure the pulse with a scope: a clean compile is enough.

### Acceptance criteria

- The XML creates `FB_PulseGen` when imported into a default V20 project.
- The PLC compiles with **0 errors and 0 warnings**.
- The issue has the XML, the screenshot and the version used.
- The maintainer updates the page, `CATALOG.md` and `MATRIZ-TRAZABILIDAD.md` with the result.
