# Exportar OB100 (startup) a XML y validarlo en TIA Portal V20

**Etiquetas sugeridas:** `good first issue`, `documentation`

**Recurso:** [`ob100-startup`](../../bloques-de-organizacion/ob100-startup/)

## En español

### Qué hay que hacer

La ficha de `OB100 — Startup` describe el bloque de arranque con la inicialización típica, pero la carpeta solo tiene el `README.md`. Falta el `.xml` que TIA Portal importa. Crea el OB en TIA Portal V20 siguiendo la ficha, expórtalo como XML y adjúntalo en un comentario.

### Dónde está la ficha

[`bloques-de-organizacion/ob100-startup/README.md`](../../bloques-de-organizacion/ob100-startup/) tiene la estructura, el ejemplo de uso y las limitaciones.

### Cómo exportar el bloque desde TIA Portal V20

1. Abre TIA Portal V20 y crea un proyecto de prueba con una CPU S7-1500 (por ejemplo `CPU 1513`) o S7-1200.
2. Añade el `OB100` a **Bloques de programa** y escribe la inicialización de la ficha, con comentarios.
3. Compila el PLC.
4. Clic derecho sobre `OB100` → **Exportar bloque** y guarda el archivo como `OB100.xml`.
5. Arrastra el archivo a este issue.

### Qué evidencia adjuntar

- El archivo `OB100.xml`.
- Una captura de la compilación con **0 errores y 0 avisos**.
- La versión de TIA Portal y la familia de CPU usadas (por ejemplo: V20 + S7-1500, `CPU 1513`).
- Si el OB se llama de otra forma en tu proyecto, dilo.

### Qué NO hace falta saber

- No hace falta tocar el código del repositorio: no hay scripts que editar ni CI que entender.
- No hace falta saber usar Git: puedes adjuntar el archivo en el propio issue.
- No hace falta usar Openness, PLCSIM ni una CPU real.
- No hace falta escribir lógica de proceso: el OB solo inicializa valores.

### Criterio de aceptación

- El XML crea el OB al importarlo en un proyecto V20 por defecto.
- El PLC compila con **0 errores y 0 avisos**.
- El issue incluye el XML, la captura y la versión usada.
- El mantenedor actualiza la ficha, `CATALOG.md` y `MATRIZ-TRAZABILIDAD.md` con el resultado.

## In English

### What to do

The `OB100 — Startup` page describes the startup block with the usual initialization, but the folder only has a `README.md`. The `.xml` that TIA Portal imports is missing. Build the OB in TIA Portal V20 from the page, export it as XML and attach it to this issue.

### Where the page is

[`bloques-de-organizacion/ob100-startup/README.md`](../../bloques-de-organizacion/ob100-startup/) has the structure, a usage example and the limits.

### How to export the block from TIA Portal V20

1. Open TIA Portal V20 and create a test project with an S7-1500 CPU (for example `CPU 1513`) or an S7-1200.
2. Add the `OB100` under **Program blocks** and write the initialization of the page, with comments.
3. Compile the PLC.
4. Right click on `OB100` → **Export block** and save the file as `OB100.xml`.
5. Drag the file into this issue.

### What to attach

- The `OB100.xml` file.
- A screenshot of the compile window with **0 errors, 0 warnings**.
- The TIA Portal version and CPU family you used (for example: V20 + S7-1500, `CPU 1513`).
- If your project names the OB differently, say so.

### What you do not need to know

- You do not need to touch the repository code: no scripts to edit, no CI to understand.
- You do not need Git: attach the file in the issue.
- You do not need Openness, PLCSIM or a real CPU.
- You do not need process logic: the OB only sets start values.

### Acceptance criteria

- The XML creates the OB when imported into a default V20 project.
- The PLC compiles with **0 errors and 0 warnings**.
- The issue has the XML, the screenshot and the version used.
- The maintainer updates the page, `CATALOG.md` and `MATRIZ-TRAZABILIDAD.md` with the result.
