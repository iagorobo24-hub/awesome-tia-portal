# Exportar el faceplate Faceplate_Valve a XML y validarlo en TIA Portal V20

**Etiquetas sugeridas:** `good first issue`, `documentation`

**Recurso:** [`faceplate-valve`](../../hmi/faceplate-valve/)

## En español

### Qué hay que hacer

La ficha de `Faceplate_Valve` describe el faceplate que se enlaza a `UDT_Valve`, pero la carpeta solo tiene el `README.md`. Falta el archivo que TIA Portal importa. Crea el faceplate en TIA Portal V20 siguiendo la ficha, expórtalo y adjúntalo en un comentario.

### Dónde está la ficha

[`hmi/faceplate-valve/README.md`](../../hmi/faceplate-valve/) tiene los elementos, los enlaces de variables y las limitaciones por panel.

### Cómo exportar el faceplate desde TIA Portal V20

1. Abre TIA Portal V20 y crea un proyecto de prueba con una CPU S7-1500 y un panel **Comfort** o **Unified** (los Basic no tienen faceplates).
2. Importa [`udt-valve.xml`](../../tipos-de-datos/udt-valve/udt-valve.xml) en **Tipos de datos PLC** → **Importar**.
3. Crea el faceplate en el HMI con los elementos y los enlaces de la ficha.
4. Compila el PLC y el HMI.
5. Clic derecho sobre el faceplate en el árbol del HMI → **Exportar** y guarda el archivo como `Faceplate_Valve.xml`.
6. Arrastra el archivo a este issue.

> Si tu versión no exporta faceplates como XML, dilo en el issue y adjunta una captura del faceplate en el editor y del árbol del proyecto. El mantenedor decidirá el formato.

### Qué evidencia adjuntar

- El archivo exportado del faceplate.
- Una captura de la compilación con **0 errores y 0 avisos**.
- La versión de TIA Portal, la familia de CPU y el panel usados (por ejemplo: V20 + S7-1500 + Comfort).
- Qué campos del UDT has enlazado y cuáles has dejado fuera.

### Qué NO hace falta saber

- No hace falta tocar el código del repositorio: no hay scripts que editar ni CI que entender.
- No hace falta saber usar Git: puedes adjuntar el archivo en el propio issue.
- No hace falta conectar el panel a una máquina real ni usar PLCSIM.
- No hace falta diseñar gráficos nuevos: la ficha ya indica los elementos.

### Criterio de aceptación

- El archivo crea el faceplate al importarlo en un proyecto V20 por defecto, o la captura y el árbol demuestran que existe y compila.
- El PLC y el HMI compilan con **0 errores y 0 avisos**.
- El issue incluye el archivo, la captura y las versiones usadas.
- El mantenedor actualiza la ficha, `CATALOG.md` y `MATRIZ-TRAZABILIDAD.md` con el resultado.

## In English

### What to do

The `Faceplate_Valve` page describes the faceplate linked to `UDT_Valve`, but the folder only has a `README.md`. The file that TIA Portal imports is missing. Build the faceplate in TIA Portal V20 from the page, export it and attach it to this issue.

### Where the page is

[`hmi/faceplate-valve/README.md`](../../hmi/faceplate-valve/) has the elements, the tag links and the limits per panel.

### How to export the faceplate from TIA Portal V20

1. Open TIA Portal V20 and create a test project with an S7-1500 CPU and a **Comfort** or **Unified** panel (Basic panels have no faceplates).
2. Import [`udt-valve.xml`](../../tipos-de-datos/udt-valve/udt-valve.xml) under **PLC data types** → **Import**.
3. Create the faceplate in the HMI with the elements and links of the page.
4. Compile the PLC and the HMI.
5. Right click on the faceplate in the HMI tree → **Export** and save the file as `Faceplate_Valve.xml`.
6. Drag the file into this issue.

> If your version cannot export faceplates as XML, say so in the issue and attach a screenshot of the faceplate in the editor and of the project tree. The maintainer will decide the format.

### What to attach

- The exported faceplate file.
- A screenshot of the compile window with **0 errors, 0 warnings**.
- The TIA Portal version, CPU family and panel you used (for example: V20 + S7-1500 + Comfort).
- Which UDT fields you linked and which ones you left out.

### What you do not need to know

- You do not need to touch the repository code: no scripts to edit, no CI to understand.
- You do not need Git: attach the file in the issue.
- You do not need a real panel or PLCSIM.
- You do not need new graphics: the page already lists the elements.

### Acceptance criteria

- The file creates the faceplate when imported into a default V20 project, or the screenshot and the tree show it exists and compiles.
- The PLC and the HMI compile with **0 errors and 0 warnings**.
- The issue has the file, the screenshot and the versions used.
- The maintainer updates the page, `CATALOG.md` and `MATRIZ-TRAZABILIDAD.md` with the result.
