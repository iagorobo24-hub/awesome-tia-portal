# Guía para agentes — Awesome TIA Portal

Reglas obligatorias para cualquier persona o agente que trabaje en este repositorio.

## Evidencia

- Cada cifra, estado o «OK» necesita el comando exacto y su salida literal. Guarda la salida en `_interno/evidencia-cierre/` (carpeta ignorada por git).
- No copies cifras de informes anteriores. Mide de nuevo.
- Lo que no se ejecutó se escribe como `NO EJECUTADO`.

## Entorno y versiones

- Antes de medir, ejecuta `npm ci` en `prototipo-astro/` y comprueba que astro, vite y `@astrojs/starlight` coinciden con `package-lock.json` (en la base actual: astro 7.5.2, vite 8.4.4 y `@astrojs/starlight` 0.43.3).
- La guardia `prototipo-astro/scripts/check-toolchain.mjs` (paso previo de `build` y `dev`) falla si `node_modules` no coincide con `package-lock.json`. Si falla, ejecuta `npm ci`.
- Los tests de navegador necesitan `npx playwright install chromium` con la versión de Playwright del lock.

## Archivos que no se editan a mano

- `MATRIZ-TRAZABILIDAD.md`: se regenera con `python scripts/generate_matrix.py`.
- `CATALOG.md`: se regenera con `python scripts/generate_catalog.py`.
- `prototipo-astro/src/content/docs/**`: se genera con `python prototipo-astro/scripts/generate-content-from-readmes.py`.
- El frontmatter `build:` de los UDT, los XML, las fuentes SCL y las evidencias de recursos no se tocan.
- No escribas rutas locales ni nombres de usuario de Windows en archivos versionados.

## Pruebas

- No relajes umbrales ni te saltes tests para que pasen.
- Si un test falla, busca la causa raíz en el entorno o en el código.
- Si el arreglo pide una decisión de diseño o de contenido, para y pregunta.
- El lint de Markdown debe quedar en 0 avisos con `.markdownlint-cli2.jsonc` y el inventario versionado:

```bash
git -c core.quotepath=false ls-files -- '*.md' | grep -vE '^(_plantillas|_interno)/'
```

## Script de evidencia (tools/evidencia-suite.mjs)

`tools/evidencia-suite.mjs` ejecuta la batería de verificación declarada al principio del archivo y guarda la salida literal de cada comando con su código de salida en `_interno/evidencia-cierre/<fecha>/<nombre>.txt`, generando además un `RESUMEN.md` en tabla markdown.

- Sin argumentos: ejecuta toda la batería.
- `--lista`: imprime solo los nombres de comandos disponibles y sale.
- `--solo=<nombre>`: ejecuta únicamente el comando indicado.

Cada afirmación de este documento (y de los informes de cierre) debe ir acompañada del comando exacto y su salida literal, guardada en `_interno/evidencia-cierre/`.

## Git

- Usa `git add` por ruta. Nunca `git add .` ni `git add -A`.
- Nunca `git push --force` ni reescribas la historia.
- Un mensaje de commit convencional por bloque de cambio.

## Candidato de publicación

- El publicador `.github/workflows/publish-validated-pages.yml` solo despliega un candidato congelado y rechaza cualquier cambio posterior fuera de su lista permitida de 8 archivos.
- Después de fijar un candidato, no cambies ningún otro archivo versionado. Un cambio nuevo exige un candidato nuevo con su propia validación.
- Un despliegue, un borrado de rama o tag, o un ajuste de GitHub necesita OK explícito en el chat.
