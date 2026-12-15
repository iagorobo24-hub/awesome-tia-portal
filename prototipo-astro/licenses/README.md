# Licencias de terceros del portal

El `LICENSE` MIT del repositorio no cambia las licencias de sus dependencias.

- Vite produce `THIRD-PARTY-BUNDLED.txt` desde los módulos empaquetados.
- El build publica `THIRD-PARTY-NOTICES.txt` a partir de las licencias
  instaladas de los paquetes que suministran o generan runtime y las
  licencias de fuentes preempaquetadas por Pagefind.
- `pagefind-1.6.0-notices.txt` procede del
  [run 49622667236](https://github.com/iagorobo24-hub/awesome-tia-portal/actions/runs/49622667236).
  El inventario `pagefind-1.6.0-inputs.json` contiene las integridades de
  los tarballs de siete paquetes npm y 35 crates del lock del código
  fuente de Pagefind; todos se comprobaron antes de extraer textos.
  El informe `pagefind-1.6.0-review.json` registra los resultados.
- El suplemento recoge el aviso MIT/BSD de Snowball/rust-stemmers del
  código fuente de Pagefind y el MIT declarado por hifijson 0.5.0.
  Esta última versión no proporciona un archivo de licencia separado;
  se identifica el texto publicado después por su autor, no se inventa
  un aviso de copyright de la versión antigua.
- SHA-256 de los avisos recopilados: `688dac2e53bfb755b82a5fb6c1382fcbd7fa6a94a0da4db8d2d70b779fe1ad61`.

El inventario de fuentes incluye dependencias de compilación de WASM que
pueden no estar presentes en el binario. No se certifica una composición
binaria exhaustiva. Las capturas históricas de Siemens se distinguen del
código MIT del proyecto. No se redistribuyen fuentes tipográficas ni DLL
de Siemens. La revisión de procedencia no es un dictamen jurídico.

Actualizar los avisos cuando cambie la versión de Pagefind o las
dependencias empaquetadas. El generador normal no consulta la red para
licencias: utiliza el lock instalado y los avisos revisados. La
recopilación original se conserva en el historial experimental y el
script de revisión reproducible en `scripts/license-review/collect.py`,
con el inventario de integridades en esta carpeta. Ejecutarlo solo al
revisar fuentes, no durante el build normal. No reutilizar estos avisos para otra
versión sin revisar sus fuentes.
