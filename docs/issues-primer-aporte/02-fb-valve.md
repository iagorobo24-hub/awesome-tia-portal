# Exportar FB_Valve a XML y validarlo en TIA Portal V20

**Etiquetas sugeridas:** `good first issue`, `documentation`

**Recurso:** [`fb-valve`](../../bloques-de-funcion/fb-valve/)

## En español

### Qué hay que hacer

La ficha de `FB_Valve` describe el control de una válvula, pero la carpeta solo tiene el `README.md`. Falta el `.xml` que TIA Portal importa. Crea el bloque en TIA Portal V20 siguiendo la ficha, expórtalo como XML y adjúntalo en un comentario.

### Dónde está la ficha

[`bloques-de-funcion/fb-valve/README.md`](../../bloques-de-funcion/fb-valve/) tiene la interfaz, el ejemplo de uso y las limitaciones.

### Cómo exportar el bloque desde TIA Portal V20

1. Abre TIA Portal V20 y crea un proyecto de prueba con una CPU S7-1500 (por ejemplo `CPU 1513`) o S7-1200.
2. Importa el UDT del que depende: [`udt-valve.xml`](../../tipos-de-datos/udt-valve/udt-valve.xml), con clic derecho en **Tipos de datos PLC** → **Importar**.
3. Crea `FB_Valve` en **Bloques de programa** con las variables de la ficha.
4. Compila el PLC.
5. Clic derecho sobre el bloque → **Exportar bloque** y guarda el archivo como `FB_Valve.xml`.
6. Arrastra el archivo a este issue.

### Qué evidencia adjuntar

- El archivo `FB_Valve.xml`.
- Una captura de la compilación con **0 errores y 0 avisos**.
- La versión de TIA Portal y la familia de CPU usadas (por ejemplo: V20 + S7-1500, `CPU 1513`).
- Si algún punto de la ficha no se puede implementar, dilo y explica qué cambiaste.

### Qué NO hace falta saber

- No hace falta tocar el código del repositorio: no hay scripts que editar ni CI que entender.
- No hace falta saber usar Git: puedes adjuntar el archivo en el propio issue.
- No hace falta usar Openness, PLCSIM ni una CPU real.
- No hace falta programar SCL desde cero: la ficha ya trae la interfaz.

### Criterio de aceptación

- El XML crea `FB_Valve` al importarlo en un proyecto V20 por defecto.
- El PLC compila con **0 errores y 0 avisos**.
- El issue incluye el XML, la captura y la versión usada.
- El mantenedor actualiza la ficha, `CATALOG.md` y `MATRIZ-TRAZABILIDAD.md` con el resultado.

## In English

### What to do

The `FB_Valve` page describes the valve control, but the folder only has a `README.md`. The `.xml` that TIA Portal imports is missing. Build the block in TIA Portal V20 from the page, export it as XML and attach it to this issue.

### Where the page is

[`bloques-de-funcion/fb-valve/README.md`](../../bloques-de-funcion/fb-valve/) has the interface, a usage example and the limits.

### How to export the block from TIA Portal V20

1. Open TIA Portal V20 and create a test project with an S7-1500 CPU (for example `CPU 1513`) or an S7-1200.
2. Import the UDT it needs: [`udt-valve.xml`](../../tipos-de-datos/udt-valve/udt-valve.xml), with a right click on **PLC data types** → **Import**.
3. Create `FB_Valve` under **Program blocks** with the variables of the page.
4. Compile the PLC.
5. Right click on the block → **Export block** and save the file as `FB_Valve.xml`.
6. Drag the file into this issue.

### What to attach

- The `FB_Valve.xml` file.
- A screenshot of the compile window with **0 errors, 0 warnings**.
- The TIA Portal version and CPU family you used (for example: V20 + S7-1500, `CPU 1513`).
- If part of the page cannot be built, say so and explain the change.

### What you do not need to know

- You do not need to touch the repository code: no scripts to edit, no CI to understand.
- You do not need Git: attach the file in the issue.
- You do not need Openness, PLCSIM or a real CPU.
- You do not need to write SCL from scratch: the page already gives the interface.

### Acceptance criteria

- The XML creates `FB_Valve` when imported into a default V20 project.
- The PLC compiles with **0 errors and 0 warnings**.
- The issue has the XML, the screenshot and the version used.
- The maintainer updates the page, `CATALOG.md` and `MATRIZ-TRAZABILIDAD.md` with the result.
