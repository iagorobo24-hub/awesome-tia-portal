# Exportar FB_EdgeCounter a XML y validarlo en TIA Portal V20

**Etiquetas sugeridas:** `good first issue`, `documentation`

**Recurso:** [`fb-edge-counter`](../../bloques-de-funcion/fb-edge-counter/)

## En español

### Qué hay que hacer

La ficha de `FB_EdgeCounter` describe un contador de flancos con reset, pero la carpeta solo tiene el `README.md`. Falta el `.xml` que TIA Portal importa. Crea el bloque en TIA Portal V20 siguiendo la ficha, expórtalo como XML y adjúntalo en un comentario.

### Dónde está la ficha

[`bloques-de-funcion/fb-edge-counter/README.md`](../../bloques-de-funcion/fb-edge-counter/) tiene la interfaz, el ejemplo de uso y las limitaciones.

### Cómo exportar el bloque desde TIA Portal V20

1. Abre TIA Portal V20 y crea un proyecto de prueba con una CPU S7-1500 (por ejemplo `CPU 1513`) o S7-1200.
2. Crea `FB_EdgeCounter` en **Bloques de programa** con las variables de la ficha.
3. Compila el PLC.
4. Clic derecho sobre el bloque → **Exportar bloque** y guarda el archivo como `FB_EdgeCounter.xml`.
5. Arrastra el archivo a este issue.

### Qué evidencia adjuntar

- El archivo `FB_EdgeCounter.xml`.
- Una captura de la compilación con **0 errores y 0 avisos**.
- La versión de TIA Portal y la familia de CPU usadas (por ejemplo: V20 + S7-1500, `CPU 1513`).
- Cómo has resuelto el límite de cuenta si la ficha lo deja abierto.

### Qué NO hace falta saber

- No hace falta tocar el código del repositorio: no hay scripts que editar ni CI que entender.
- No hace falta saber usar Git: puedes adjuntar el archivo en el propio issue.
- No hace falta usar Openness, PLCSIM ni una CPU real.
- No hace falta programar SCL desde cero: la ficha ya trae la interfaz.

### Criterio de aceptación

- El XML crea `FB_EdgeCounter` al importarlo en un proyecto V20 por defecto.
- El PLC compila con **0 errores y 0 avisos**.
- El issue incluye el XML, la captura y la versión usada.
- El mantenedor actualiza la ficha, `CATALOG.md` y `MATRIZ-TRAZABILIDAD.md` con el resultado.

## In English

### What to do

The `FB_EdgeCounter` page describes an edge counter with reset, but the folder only has a `README.md`. The `.xml` that TIA Portal imports is missing. Build the block in TIA Portal V20 from the page, export it as XML and attach it to this issue.

### Where the page is

[`bloques-de-funcion/fb-edge-counter/README.md`](../../bloques-de-funcion/fb-edge-counter/) has the interface, a usage example and the limits.

### How to export the block from TIA Portal V20

1. Open TIA Portal V20 and create a test project with an S7-1500 CPU (for example `CPU 1513`) or an S7-1200.
2. Create `FB_EdgeCounter` under **Program blocks** with the variables of the page.
3. Compile the PLC.
4. Right click on the block → **Export block** and save the file as `FB_EdgeCounter.xml`.
5. Drag the file into this issue.

### What to attach

- The `FB_EdgeCounter.xml` file.
- A screenshot of the compile window with **0 errors, 0 warnings**.
- The TIA Portal version and CPU family you used (for example: V20 + S7-1500, `CPU 1513`).
- How you handled the count limit if the page leaves it open.

### What you do not need to know

- You do not need to touch the repository code: no scripts to edit, no CI to understand.
- You do not need Git: attach the file in the issue.
- You do not need Openness, PLCSIM or a real CPU.
- You do not need to write SCL from scratch: the page already gives the interface.

### Acceptance criteria

- The XML creates `FB_EdgeCounter` when imported into a default V20 project.
- The PLC compiles with **0 errors and 0 warnings**.
- The issue has the XML, the screenshot and the version used.
- The maintainer updates the page, `CATALOG.md` and `MATRIZ-TRAZABILIDAD.md` with the result.
