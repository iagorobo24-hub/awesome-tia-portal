# Candidato de desarrollo

Este portal sigue en revision. No es una version publicada ni aprobada
para despliegue. La web actual de main se conserva sin cambios.

## Validacion local del 15 de diciembre de 2026

- 73 paginas, Astro check sin errores ni avisos, 120 hints.
- 242 pruebas unitarias, 13 de diagramas y medios, 519 comprobaciones HTML,
  21 de descargas, 73 de navegador y 30 controles adicionales de usabilidad.
- Accesibilidad: 92 de 96 combinaciones reales sin infracciones.
  Pendiente corregir la jerarquia de encabezados del tutorial UDT.
- Auditoria npm: 1 critica, 3 altas, 5 moderadas, 3 bajas.
  No se autoriza el despliegue mientras no se resuelvan los riesgos.
- Pendiente inventariar cuatro archivos auxiliares de descargas, revisar
  privacidad de dos evidencias historicas, licencias, Lighthouse,
  verificacion Markdown y CI sobre Linux.

## Reanudacion

Ejecutar npm ci y npm run validate en prototipo-astro, con Node 24,
Python 3.12 y Chromium de Playwright. Las fuentes industriales originales
y sus hashes deben mantenerse intactos. Las herramientas generan ayudas
y borradores, no certificaciones industriales.

## Intervención remota del 15 de diciembre de 2026

El run 49569163233 sobre 3d06ffd confirmó npm ci, build y Playwright
(73/73); falló axe por cuatro variantes del tutorial UDT. La instalación
reportó 12 vulnerabilidades (1 crítica, 3 altas). Los validadores Python
posteriores no llegaron a ejecutarse.

Candidato de corrección: encabezados del tutorial y verificación de
un H1, inventario completo de descargas con origen relativo y
clasificación de auxiliares, comparación obligatoria del manifiesto con
original/public/dist/HTTP, regresiones de hashes y texto de ZIP
actualizado. El run 49608970150 sobre dbc0a88 terminó correctamente:
73 páginas, 242 pruebas unitarias, 13 de medios, 519 comprobaciones
HTML, 25 de descargas (24 archivos más prueba negativa), 73 Playwright,
96/96 variantes axe sin infracciones, 22 pruebas Python y 482 enlaces
locales sin roturas. Astro: 0 errores, 0 avisos y 120 hints.
La auditoría de instalación sigue reportando 12 vulnerabilidades.

Privacidad: se han identificado rutas locales únicamente en los campos
`log` y `environment.project` de las dos evidencias de reimportación.
El generador produce copias saneadas y el verificador comprueba tanto
el hash original como la igualdad semántica salvo esos dos campos.
Los originales y el historial de Git se conservan; no se afirma que la
información histórica haya desaparecido.

La rama fix/local-links-ignore-node-modules-20261215 diverge un commit
desde main; el candidato ya contiene exclusiones node_modules en
check-local-links.py y pruebas de regresión. No eliminar la rama aún.

CI ampliada: el candidato posterior incorpora Lighthouse, auditoría npm
con umbral alto, manifiesto de hashes de dist y comparación de dos builds,
artefactos de diagnóstico y verificación independiente de las etapas.
El job Markdown de la primera ejecución ampliada falló por sintaxis
pathspec de Git; se sustituye por inventario explícito en el workflow
canónico Estilo Markdown. Se habilita también la validación de recursos
y secretos en la rama de desarrollo. Estos gates deben ejecutarse y
comprobarse antes de aprobar el candidato.

Resolver los pendientes antes de consolidar main. El workflow de esta rama
solo valida; no publica. Los informes internos se conservan fuera de Git.

## Resultados de CI ampliada

Run 49609599665 (fcdf946): 26 controles de descargas, 96/96
variantes accesibles, Lighthouse 99–100 en rendimiento y 100 en
accesibilidad, buenas prácticas y SEO en las ocho rutas. LCP de 1,05 a
2,14 s; recursos transferidos de 65 a 201 kB. Los dos builds tienen
manifiestos SHA-256 idénticos. Diagnóstico disponible como artefacto.
No se inspeccionaron manualmente las capturas.

La auditoría npm del lock real falla: Astro (crítica, GHSA-26w7-cxv4-gfx2,
optimización AVIF), Sharp (alta, librerías nativas de imágenes), Zod
(alta, agotamiento de memoria) y zod-to-ts (alta, dependencia de Zod).
También hay avisos de SSRF y XSS en Astro. El candidato es estático y no
configura adaptador SSR ni un servicio remoto de optimización; eso limita
la superficie desplegada, pero no acredita seguridad del entorno de
desarrollo, CI ni del HTML generado. No publicar. npm recomienda Astro
7.5.1 y Starlight 0.43.3. Se abrió una rama experimental separada para
generar el lock con npm, sin desactivar las comprobaciones peer.

Run 49610442517 (75a1ccd): validadores de recursos y secretos correctos;
26 recursos (19 documentados, 5 importados, 2 verificados), 8 XML y 4 SCL
revisados, catálogo y matriz sincronizados, 482 enlaces sin roturas,
22 pruebas Python. Gitleaks solo escaneó el commit de push; se añade
escaneo explícito del historial completo con el binario de la acción.

Run 49610442531 (75a1ccd): Markdownlint comprobó 101 archivos, 0 problemas.
Se añade prueba permanente de todo el índice de rutas históricas y
navegación real, independiente de las cifras históricas de pruebas locales.

## Migración de seguridad validada

El run 49611998513 sobre cad2545 confirmó Astro 7.5.1 y Starlight
0.43.3: npm ci, audit con umbral alto, 73 páginas, 242 pruebas unitarias,
519 controles HTML, 26 de descargas, 73 Playwright y 96 variantes axe
sin infracciones. Quedan seis avisos moderados en la cadena css-what,
css-select y svgo. No se fuerza una vuelta a Astro 5.
Se trasladan únicamente los siete archivos de migración y el contrato
de dependencias al candidato de desarrollo, conservando test:legacy.
Pendiente validar todos los gates juntos sobre el nuevo SHA.

## Acabados del candidato

Se incorporan tokens Pagefind para ambos temas y pruebas de contraste
WCAG de texto y placeholder, normalización de cercas SCL a texto plano
sin modificar el código y licencia MIT disponible en el sitio estático.
Las pruebas del nuevo SHA son obligatorias antes de darlo por cerrado.

## Revisión de privacidad y licencias

Se inspeccionaron las cuatro capturas históricas de laboratorio del árbol
Git. Dos JPEG del editor TIA muestran una ruta local en la barra superior.
La copia web elimina los primeros 24 píxeles de altura, verificando el
blob original y las dimensiones, sin modificar la evidencia original ni
su historial. Se rechaza la descarga directa de esos originales y se
prueba la copia generada. Las otras dos muestran una dirección privada de
la CPU virtual de demostración, no una credencial; no se cambia su registro.
La miniatura social histórica de la raíz conserva cifras antiguas y queda
pendiente de actualización separada. No se altera la web Docsify vigente.

El LICENSE MIT canónico se copia al portal y a los tres ZIP SCL.
El proyecto distingue código propio, demostraciones documentales y capturas
de software ajeno. Las dos fuentes SCL de los ZIP y el LICENSE tienen hashes
revisados en build_download_packages.py. No se redistribuyen DLL de Siemens,
proyectos TIA, fuentes tipográficas ni herramientas nativas en esos ZIP.
La revisión no es una autorización jurídica de las capturas de terceros.

Dependencias: el lock de Astro 7 fija svgo 4.1.0, css-select 6.0.0 y
css-what 7.0.0. Los tres avisos directos moderados de css-what afectan a
selectores CSS; seis paquetes quedan marcados por propagación. La entrada
de build es contenido de Git revisado, no un servicio remoto de SVG/CSS;
el portal es estático y no acepta archivos SVG subidos por visitantes.
Se conserva el gate de npm audit alto/crítico; los avisos moderados siguen
visibles y no se usan overrides fuera del contrato semver ni audit fix force.

## Campaña integrada y revisión del artefacto

Run 49619046232, commit be0996c7: todos los gates web superados. Los
flujos 49619046421 (recursos y secretos) y 49619046492 (Markdown) también
están verdes. Se descargaron los artefactos 16917743730 y 16916348629:
231 archivos comprobados byte a byte contra el manifiesto SHA-256,
iguales en las dos compilaciones. SHA-256 del ZIP del candidato:
7e6011c7e228395ed7b46f06115d2ed959df6989b63ae39e32576ccb2f81d051.
242 unitarias, 519 HTML, 27 descargas, 75 Playwright, 368 comprobaciones
históricas, 96 variantes axe sin infracciones, 484 enlaces sin roturas.
Lighthouse 100/100 en las cuatro categorías de las ocho rutas.
Revisión visual de 28 capturas (siete rutas, dos temas, dos tamaños):
el buscador ya utiliza las superficies correctas. El contraste medido
es 13.35:1 y 18.50:1, placeholder 5.88:1 y 7.05:1 respectivamente.
En los 73 HTML no se encontraron cargas externas de imágenes, scripts,
CSS ni iframes; el escaneo de texto del ZIP no encontró las rutas locales
buscadas. Esto no es una auditoría de todos los posibles datos sensibles.

La revisión detectó que faltaban avisos de terceros para JS/CSS y
WebAssembly. Se añade inventario de paquetes preempaquetados de Pagefind
basado en locks de su fuente v1.6.0, avisos de los paquetes instalados y
licencias generadas por Vite. El run 49622667236 recopiló textos desde 42
archivos de registro verificados: 40 tenían licencia separada; los otros
se documentan en el suplemento. No equivale a un SBOM binario exhaustivo
ni sustituye una revisión legal. La nueva salida requiere nueva CI.

Riesgo residual: los avisos GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942 y
GHSA-9j36-46c5-8qff son de severidad moderada en css-what; la cadena de
seis paquetes se mantiene visible en npm audit. SVGO 4.1.0 exige css-select
6 y css-what 7, mientras el arreglo está en css-what 8.1.0. No se fuerza
un override incompatible. El control de alto/crítico sigue siendo gate,
la entrada de build es Git revisado y el sitio no recibe subidas SVG.
Revisar el lock cuando exista una actualización compatible; la aceptación
del riesgo residual corresponde al mantenedor, no a una CI verde.

Ramas a conciliar: main 94d581d (base sin modificar), desarrollo be0996c7
(9 commits por delante, ninguno por detrás en esta revisión), fix de
links 6577117 (un cambio ya cubierto funcionalmente por el validador del
candidato) y experimento Astro7 cad2545 más auditorías posteriores.
Los siete blobs de migración se incorporaron al desarrollo; la workflow
experimental nunca se incorpora como flujo productivo. No borrar refs
hasta integrar y confirmar la aprobación. La PR externa #10 se conserva.

## Miniatura y cabecera social

Run 49623218790: se renderizó y revisó la nueva miniatura PNG 1280 × 640
(artefacto generado a partir del SVG versionado). Elimina las cifras
obsoletas de la biblioteca y la afirmación de que no había XML.
Se conserva la URL histórica de la miniatura en el futuro sitio Astro,
con metadatos Open Graph/Twitter en las páginas propias. El banner SVG
mantiene la identidad del portal y categorías sin contadores volátiles.
SHA-256 del PNG: a54e35af6b41b1cd28b90154e1ee07c3980978f78ce98ed2f055e5d8d7fed561.
La prueba de descargas coteja el PNG original, dist y HTTP. No se publica
el sitio en esta fase. El PNG se regenera mediante
`node scripts/render-social-preview.mjs` desde prototipo-astro;
una revisión de la imagen nueva debe actualizar el hash de aceptación.

## Corrección de CI de secretos en PR

El run 49624333228 falló en el wrapper gitleaks-action por rate limit
anónimo de la API y posterior exigencia de licencia, no por un hallazgo.
El escaneo de la rama anterior y el historial habían pasado. Se sustituye
el wrapper por el CLI oficial Gitleaks 8.30.1, fijando SHA-256 del activo
Linux x64 según la release oficial. Se mantiene fetch-depth: 0,
redacción completa, las exclusiones existentes y exit 2 para hallazgos.
Se comprueban casos limpio y positivo sintético en un Git temporal;
se reduce el permiso del workflow a contents: read. Sin tokens extra,
licencias de la acción, bypass ni continue-on-error. Pendiente comprobar
los nuevos runs push/PR antes de integrar.

## WEB-FIN-01 a 03 — Experiencia de portal

Rama independiente web/fin-01-03-experience, base estable 4e0644a.
Se preserva la PR #22 y main. CSS dividido por capas conservando orden;
componentes Icon y PortalCard sin fuentes externas; portada con métricas y
recursos de la colección, herramientas, diagramas, vídeos, rutas y accesos
rápidos. Menús agrupados, navegación activa, búsqueda Ctrl/⌘+K y consulta
por URL; favoritos locales, índices y anterior/siguiente de fichas.
Corregidos destinos vacíos de aprendizaje e IA y afirmaciones no acreditadas
de plantillas. CI incorpora pruebas de experiencia y capturas en cinco
anchuras y ambos temas. Pendiente comprobar resultados del candidato.

Se unifica el sidebar de Starlight con el mismo registro de navegación,
se enlazan los tres snippets existentes, se extiende la iconografía a
rutas y centros secundarios, y la búsqueda ignora navegación repetida
mediante el ámbito de contenido Pagefind. La consulta se limpia también
en la URL. Los favoritos tienen aviso temporal y no se indexan.

Hallazgo separado para WEB-FIN-04/05: la matriz web de trazabilidad se
presenta como completa, pero su tabla está escrita a mano y no enumera
los 26 recursos. Reconciliarla con la colección y la matriz canónica en
la siguiente fase, sin cambiar estados industriales ni añadir evidencias.

Acabados del bloque: clases compartidas para los metadatos de ficha y
etiquetas de teclado; al ampliar el viewport, el menú móvil se cierra y
restaura el foco sin dejar el contenido inerte. La prueba de experiencia
comprueba navegación real por clic, búsqueda y cambio de viewport.

Revisión visual del run 49647385988 (dd223dd): 118 pruebas de experiencia,
242 unitarias, 526 HTML, 30 descargas, 75 Playwright, 368 históricas, 96
variantes axe sin infracciones y Lighthouse 99–100 en rendimiento,
100 en accesibilidad, buenas prácticas y SEO en ocho rutas. Se inspeccionaron
capturas de portada a 320, 768 y 1366 px, en ambos temas. Se ajusta el flujo
visual de 320 px a pasos verticales para evitar texto comprimido, y se
obtienen las descripciones del bloque introductorio posterior al H1 de los
README canónicos, sin inventar estados ni editar los recursos originales.

## WEB-FIN-04/05 — Biblioteca y fichas técnicas

Base preservada: e6e1b88 (WEB-FIN-01/03, CI verde). Rama nueva
web/fin-04-05-library. El índice estático library-index.json deriva de
la colección, el manifiesto autorizado y los diagramas generados; no añade
fuentes industriales ni cambia sus estados. Catálogo con búsqueda tolerante
a acentos, filtros combinados, formatos, favoritos y tres vistas; selección
entre filtros, comparador de 2–4 recursos, manifiesto JSON documental.
Matriz completa derivada del mismo frontmatter que MATRIZ-TRAZABILIDAD.md.
Fichas con alcance, interfaz extraída cuando existe, código SCL de bytes
verificados, archivos/hashes/procedencia, evidencias y dependencias; se
conserva íntegro el README renderizado. Las fechas en archivos de evidencia
no se presentan como historial de versiones. Se corrigen listas manuales
del centro de descargas. No se publican proyectos TIA ni se realizan nuevas
pruebas industriales. Pendientes resultados de CI y revisión visual.

Primera campaña (52b1b28, run 49654479780): compilación, tipos, unitarias,
HTML, descargas, navegador y experiencia previa superados. Las pruebas de
biblioteca verificaron selección, comparador, manifiesto, las 26 fichas,
código y hash; fallaron al llegar a axe en tema claro. El informe de 112
variantes detectó contraste de enlaces de encabezados del comparador y
matriz, y del aviso de matriz (4 variantes). Corregido con color heredado
de la superficie contrastada y subrayado explícito. Se distingue asimismo
XML manual de XML exportado y se conserva el orden de comparación elegido.
La campaña posterior debe repetir todos los controles, sin excluir reglas.

La inspección de capturas a 320/1366 px y del Lighthouse inicial reveló
CLS 0,288 en ficha: su panel lateral se cerraba después de parsear el cuerpo.
El panel empieza cerrado y se ajusta al viewport antes de parsear el dossier.
Se exige CLS <= 0,1 y rendimiento >= 90 en la ficha representativa; Lighthouse
incluye también comparador y matriz. Se afinan rejilla de filtros, etiquetas
de métricas móviles y títulos de filas sin mayúsculas forzadas.

## WEB-FIN-06 — Laboratorio interactivo

Base a11ee5b, rama web/fin-06-laboratory. Cuatro nuevos talleres estáticos:
TON/TOF/TP con cronograma y CSV, histéresis, mapa de ocupación de bits
(unión por área) y comparador de tipos. Modelos puros acotados, sin conexión
PLC ni equivalencia afirmada con ejecución nativa; referencia Siemens V20
para temporizadores. Se integra simulación por eventos en máquina de estados
y lista de señales en el editor existente, evitando duplicación de herramientas.
Corrección de raíz: el anterior editor perdía bitInicio/bitFin al convertir
una dirección a bytes, provocando falsos solapamientos en una misma área.
Se valida ahora anchura de tipo/dirección, nombres sin duplicados sin distinguir
mayúsculas, intersecciones exactas y carga CSV/JSON transaccional.
Mejoras de escalado inverso y gráfico, bits, UDT, alarmas, enlaces de contexto
y grafo de dependencias con el motor compartido. Los borradores no se declaran
compilados ni importables. Pruebas unitarias, navegador, capturas, axe y
Lighthouse incorporados a CI. Resultados finales pendientes.

Primera campaña 32cb901 (49686676760): compilación, unitarias, HTML,
descargas, navegador previo, experiencia y biblioteca pasaron. El nuevo
recorrido verificó las funciones del laboratorio antes de fallar en el ancho
320 de señales. Astro check detectó 22 errores de tipado DOM (controles
HTML); corregidos mediante tipos específicos, no supresiones. La campaña
axe detectó nombres ARIA en contenedores genéricos de secuencias/dependencias,
corregidos con roles de grupo, y desbordamiento de la lista de señales.
Se ajustan ancho intrínseco de selección de archivos y tablas desplazables.
Se refuerza TIME (entrada completa y resolución de 1 ms, sin parseFloat parcial)
y se corrige la clasificación de snippets: el bloque origen verificado no
prueba por sí solo el fragmento. Se exige repetir las pruebas completas.

### Cierre verificado WEB-FIN-06 (2026-12-16)

- Candidato funcional inmutable: `386b4e80c7152a28b73f991da0c0e143bc666674`.
- CI: 49688413569 (web), 49688413537 (recursos), 49688413544 (Markdown): las tres exitosas.
- 79 páginas; 161 comprobaciones específicas de laboratorio, 143 de experiencia, 336 de biblioteca y 368 de compatibilidad histórica; 0 violaciones axe en auditoría general. Lighthouse: 98–100 rendimiento, 100 accesibilidad/buenas prácticas; SEO 100 indexables, 60 comparador noindex. Ficha CLS 0.
- Artefactos 16950540136 y 16948854693 descargados e inspeccionados: CRC correcto, 264/264 archivos dist comprobados SHA-256, manifiestos de compilación y recompilación idénticos. SHA-256 del ZIP candidato: `14282a339e99b3ea5fe8f637fe2cc499d152068002c74dd4f9bef48f2d174486`.
- Revisión de 42 capturas (7 vistas × 3 anchos × 2 temas): sin bloqueo visual de cierre; tablas y cronogramas se desplazan dentro de su región en móvil. Las capturas largas pueden mostrar cabecera fija en posición intermedia por desplazamiento previo de la prueba; no constituyen una prueba de navegación manual completa.
- 66 archivos industriales originales intactos. Se mantienen los seis avisos moderados de dependencias, sin altos/críticos. Sin nuevas pruebas PLC, fusión ni publicación.
- WEB-FIN-06 cerrado respecto al alcance web. Siguiente: WEB-FIN-07/08 academia y multimedia; la nueva grabación nativa requiere entorno de laboratorio autorizado y queda fuera de esta sesión exclusivamente GitHub.

## WEB-FIN-07/08 — Academia y multimedia

Base funcional de WEB-FIN-06 sellada en 386b4e8, documentación e295367.
Rama web/fin-07-08-academy. Cuatro itinerarios con 16 lecciones, objetivos,
requisitos, prácticas que reutilizan el laboratorio, ejercicios con explicación,
progreso local voluntario y navegación anterior/siguiente. Se conservan las
URLs históricas de las rutas y se sustituyen tarjetas inertes de tutoriales por
procedimientos documentales de preparación (no pruebas nativas).
Multimedia: dos MP4 históricos sin modificar, capítulos navegables, VTT,
transcripciones descargables verificadas en build contra sus hashes,
procedencia y acceso a evidencia publicada. Captura histórica anotada con SVG
superpuesto, sin modificar imagen original. Integración de interfaz UDT
extraída desde XML en tutorial, vínculos a ejercicios reproducibles.
Se corrigen afirmaciones contradictorias de la guía de conexión: Openness
local no requiere por defecto abrir puertos; el importador compila mediante
la API. Las nuevas grabaciones nativas, GIF de procedimiento y ejecución
real de tutoriales de lectura/escritura quedan pendientes de laboratorio.
Sin nuevas dependencias, sin cambios industriales ni publicación. Pruebas
unitarias, navegador, integridad, accesibilidad y capturas incorporadas; CI pendiente.

Primera campaña 03fb2c7 (49691990801): validación de recursos y Markdown
superadas; web falló en salto al capítulo FC_Escalado, después de comprobar
las 16 lecciones, rutas, enlaces, feedback y persistencia del progreso.
El servidor estático de pruebas no distinguía MIME MP4/VTT ni atendía Range;
se implementan respuestas 206/416 y verificación byte a byte. El reproductor
confirma el capítulo al terminar el seek, no al solicitarlo. Se comprueba
reproducción real, pistas cargadas y navegación sin autoplay. La portada
reutiliza el registro de los cuatro itinerarios. Validación posterior pendiente.

### Cierre del alcance web WEB-FIN-07/08 (2026-12-16)

- Candidato funcional inmutable: `1f4af94afa87394dccfeac8b827051715d00d772`.
- CI push: 49693327203 (web), 49693327228 (recursos) y 49693327202
  (Markdown), las tres exitosas. Los pasos de academia, multimedia,
  compilación, tipado, compatibilidad, accesibilidad y reproducibilidad
  finalizaron correctamente. 263 comprobaciones de academia/multimedia,
  144 de experiencia, 336 de biblioteca, 161 de laboratorio y 368 históricas.
- Artefactos 16952297788 y 16951413639 descargados: CRC correcto en ambos;
  310/310 archivos dist coinciden byte a byte con SHA-256 del manifiesto;
  manifiestos de compilación y recompilación idénticos. SHA-256 ZIP candidato:
  `2936131246d3306d4bd4441c6339e18dd6fa48ecee92ff347b278d201ec3a44a`.
- Revisión visual panorámica de 36 capturas (6 vistas, 3 tamaños, 2 temas),
  sin defecto de disposición evidente; no sustituye revisión manual de cada
  interacción ni lectura a tamaño completo de cada captura larga. Axe: cero
  violaciones detectadas, con comprobaciones incompletas que requieren juicio
  manual. Lighthouse academia 99, lección 100 y multimedia 98 en rendimiento;
  100 en accesibilidad, buenas prácticas y SEO, CLS 0 en las tres.
- Diff frente a e295367: 36 archivos exclusivamente web/CI; recursos industriales
  originales intactos. Seis avisos moderados de dependencias, ninguno alto/crítico.
- Alcance web aceptado. Por indicación del mantenedor, nuevas grabaciones TIA V20,
  PLCSIM, GIF de procedimiento y ejecución nativa de tutoriales se trasladan
  a la revisión final multimedia en la oficina. No sustituir por evidencias
  simuladas ni declarar validación industrial nueva. Sin fusión ni publicación.
- Próxima fase: WEB-FIN-09, IA industrial; conservar la arquitectura estática,
  no conectar PLC ni introducir ejecución remota, secretos o servicios nuevos.

## WEB-FIN-09 — IA industrial

Primera implementación desde e0bdac0, rama web/fin-09-industrial-ai.
Catálogo de cinco integraciones basado en fichas del repositorio de 2026-12-10,
con procedencia fijada al commit y diferenciación explícita de documentación,
uso histórico reportado y ausencia de prueba. Comparador seleccionable sin
rankings ni etiquetas de verificación industrial falsas. Centro de IA con
capas y controles, enlaces a procedimientos de academia y preparador de
encargos en navegador, sin API, almacenamiento, ejecución ni nuevas dependencias.
Pruebas unitarias de datos y límites del generador incorporadas. Pendientes:
pruebas específicas de navegador, accesibilidad y capturas, revisión de fuentes
y campaña final de CI. Sin cambios en recursos originales, sin publicación.

Se añade recorrido Playwright específico: filtrado, selección, fuentes fijadas,
plantillas, portapapeles, invalidación, limpieza, ausencia de solicitudes durante
preparación y persistencia de contexto, enlaces a procedimientos, capturas y axe
para cinco vistas en tres anchos y ambos temas. Lighthouse incorpora tres rutas IA.
El formulario evita campos con nombre y queda inactivo hasta iniciar el script,
para que un fallo de JavaScript no envíe el texto por GET. Pendiente CI completa.

## WEB-FIN-10 — SEO técnico

Rama web/fin-10-seo, derivada del candidato WEB-FIN-09 7d8d498
antes de finalizar su CI; no constituye aceptación de la fase anterior.
Preauditoría independiente del artefacto 16951413639: 99 HTML, 96 indexables,
3 noindex; 98 URLs en sitemap, con comparador y favoritos indebidamente
incluidos. Sin títulos/descripciones duplicados ni canónicas ausentes en
indexables. Corrección del sitemap probada sobre copia local: elimina solo
las dos URLs excluidas, 96 restantes, idempotencia confirmada por SHA-256.
Se integra reconciliación determinista postbuild con inventario de HTML,
canonicals y robots; rechaza duplicados, URLs ausentes o desconocidas.
Se centraliza URL del sitio, se amplía Open Graph/Twitter, se añade JSON-LD
WebSite/WebPage/BreadcrumbList de jerarquía real sin ratings ni certificaciones,
y descripciones de lecciones con contexto de práctica. Pruebas negativas y
validación integral de metadatos incorporadas a CI. No se añade robots.txt
engañosa a una subruta de GitHub Pages: el robots válido vive en raíz del origen,
fuera del control de este proyecto. Indexación real y Search Console requieren
publicación autorizada. Pendiente CI, artefactos y revisión del candidato.

Primera CI SEO (49737639923): test:seo completado correctamente, incluida
la validación integral de metadatos. Reproduce el fallo de contraste de la
fase 09; se traslada exactamente el CSS corregido de 3847e29 sin fusionar
ramas ni modificar pruebas. Se requiere una campaña completa nueva.

La revisión de cascada detectó que accessibility.css define el color de
los enlaces con !important. El primer ajuste no podía prevalecer sobre
esa regla. Se acota la prioridad al enlace de cabecera de fila, igual que
el patrón ya validado de library.css. Se mantienen los criterios axe y
el recorrido completo, sin modificar pruebas ni otras superficies.

### Cierre verificado WEB-FIN-09 (2026-12-16)

- Candidato funcional inmutable: `11df9956aa457f0eaedf54f0caaf0faa396830f2`.
- CI: 49739142896 (web), 49739142926 (recursos) y 49739142837
  (Markdown), las tres exitosas. 155 comprobaciones específicas de IA,
  incluidas 30 variantes de página/tamaño/tema sin infracciones axe.
  También pasaron compilación, tipado, unitarias, multimedia, licencias,
  HTML, descargas, navegador, experiencia (144), biblioteca (336),
  laboratorio (161), academia (263) y compatibilidad histórica (368).
- Contraste: la cascada global tenía prioridad !important. Se verificó
  en Chromium con la hoja de estilos compilada y una celda de prueba:
  claro 3,27:1 antes y 11,60:1 después, oscuro 9,79:1 después; resultado
  estable a 320/768/1366 px. La CI completa confirma el comparador real.
- Artefactos 16971568707 y 16971808151: CRC correcto, 311/311 archivos
  dist comprobados SHA-256, manifiestos de compilación y recompilación
  idénticos. SHA-256 ZIP candidato:
  `b89f1936a9beffc3d258bea4e29bfd9b666b1457b13c566934a1945ffa2fc6d0`.
- Revisión panorámica de las 30 capturas (5 rutas, 3 anchos, 2 temas)
  del candidato integrado SEO, verificadas idénticas byte a byte a las
  30 del candidato IA: sin defecto de disposición que bloquee el cierre.
  El comparador se desplaza dentro de su región en móvil. Lighthouse
  100/100 en las cuatro categorías de las tres rutas IA, CLS 0.
  Global: 98–100 rendimiento, 100 accesibilidad y buenas prácticas.
- Las cinco fichas se cotejaron con las fuentes documentales fijadas;
  son datos históricos, no una nueva validación de los proveedores.
  No hay conexión, ejecución industrial, servicios externos ni nuevas
  dependencias. Se conservan seis avisos moderados de dependencias,
  sin altos/críticos. La reproducción local del portal mediante servidor
  HTTP estuvo bloqueada por la política del entorno; se usa la evidencia
  Playwright de CI y la inspección directa del artefacto.
- WEB-FIN-09 cerrado respecto al alcance web. Sin fusionar ni desplegar.
  El defecto de sitemap se trata exclusivamente en WEB-FIN-10.

### Cierre verificado WEB-FIN-10 (2026-12-16)

- Candidato integrado inmutable: `276925c72ac7ec52eb84a11555ffcf842a3dee20`.
  Contiene exactamente los mismos blobs de IA corregidos del candidato
  WEB-FIN-09, sin fusión de ramas.
- CI: 49739157244 (web), 49739157403 (recursos) y 49739157320
  (Markdown), las tres exitosas. 155 comprobaciones IA, tres pruebas
  específicas SEO (incluidos subcasos negativos) y validación de todos
  los metadatos. Campaña completa previa y auditoría axe sin infracciones
  detectadas. Lighthouse 98–100 rendimiento, 100 accesibilidad y buenas
  prácticas en 17 rutas, SEO 100 indexables; 60 comparador de biblioteca
  deliberadamente noindex. CLS 0 en las tres vistas IA.
- Auditoría independiente del ZIP mediante parser HTML/XML: 99 HTML,
  96 indexables con una canónica propia, 96 URLs únicas en sitemap,
  3 noindex excluidos (404, favoritos, comparador de biblioteca),
  cero URLs ausentes o adicionales, cero títulos/descripciones duplicados.
  96 grafos JSON-LD, 86 BreadcrumbList; coherencia con título, descripción,
  canonical y metadatos sociales. Ninguna carga externa de imagen,
  script o iframe detectada en los HTML. El postbuild elimina solo las
  dos entradas indebidas, y la validación posterior no requiere modificar
  el sitemap. La recompilación reproduce el resultado byte a byte.
- Artefactos 16972036523 y 16971069534: CRC correcto, 312/312 archivos
  dist cotejados con SHA-256, manifiestos de build y rebuild idénticos.
  SHA-256 ZIP candidato:
  `68f8fc43f25f0e4cbc46878a39fefb8ef03fdb47aafb269f7f2a40900d122981`.
- Revisión de 30 capturas IA, idénticas a WEB-FIN-09; no se detectó una
  regresión visual atribuible a los metadatos. Sin cambios en recursos
  industriales originales frente al cierre de academia. No se modificaron
  gates, no se fusionó main ni se desplegó. Seis avisos moderados de
  dependencias, sin altos/críticos; mantienen la revisión de riesgo del
  mantenedor antes de publicar.
- WEB-FIN-10 cerrado en alcance SEO técnico estático. No se afirma
  indexación ni posicionamiento real: publicación, Search Console y
  revisión de URLs públicas corresponden a WEB-FIN-12. Siguiente:
  WEB-FIN-11, auditoría ampliada del candidato integrado; nuevas
  grabaciones nativas siguen aplazadas a la oficina.

## WEB-FIN-11 — Auditoría ampliada y correcciones

Base SEO funcional 276925c y cierre documental 2585bdb; rama
`web/fin-11-audit`. Auditoría de 99 HTML, 13.253 enlaces,
24 descargas, 312 blobs del artefacto y 15.803 comprobaciones
matemáticas sobre el candidato anterior; los hallazgos son AUD11-01
(dominio REAL), 02 (CSV), 03 (enlace de origen), 04 (reproducibilidad
Pagefind entre runners) y 05 (mapas de direccionamiento).
Los originales industriales no se modifican; solo se corrige el enlace
documental del README de FB_AlarmLatch. La estimación web no emula
una CPU: rechaza extremos y operaciones no representables, sin afirmar
equivalencia bit a bit. CSV conserva números y BigInt calculados, pero
mantiene protección de textos con apariencia de fórmula.
Pagefind 1.6.0 se declara explícitamente sin cambiar versión: postbuild
indexa HTML público en orden lexicográfico mediante addHTMLFile, evitando
el recorrido no ordenado descrito en Pagefind #1395. El gate de
recompilación permanece y se añade comparación de todos los hashes
contra otro runner limpio del mismo commit.
Se añade matriz exhaustiva de Chromium para todas las rutas estáticas,
320/1366 px, claro/oscuro, H1/main, HTTP, peticiones, desbordamiento,
errores JS y axe, incluidos resultados incompletos; se conservan
los gates previos. CI inicial 49748048575: build, check y unit superados;
1.060 comprobaciones directas de las funciones modificadas, incluida
muestra de 1.000 resultados aritméticos, sin fallos. La campaña nueva,
la comparación entre runners y la revisión manual están pendientes.
Se mantienen avisos moderados de css-what: no forzar versiones
incompatibles ni asumir ausencia de riesgo. No hay publicación autorizada.
Consultar `WEB-FIN-12-PREPUBLICACION.md` para la siguiente fase.

### Campaña expandida 49748349502

Recursos y Markdown exitosos. La web pasó build, tipado, unitarias,
todos los recorridos previos, SEO, licencias, descargas, Lighthouse
y recompilación local; la nueva matriz encontró 12 fallos de 396
variantes, todos en tres rutas. 404: salto H1 a H3 y tres nombres
ARIA incongruentes con texto visible. Guías: salto H1 a H3.
Plantillas: dos nombres ARIA no coincidentes. Se corrigen encabezados
y se eliminan etiquetas redundantes; PortalCard permite nivel 2
explícito, conservando nivel 3 por defecto y presentación equivalente.
No se cambia axe ni se excluyen rutas. La regresión de calculadora
pasó. La comparación independiente quedó omitida por el fallo de
la matriz. Se requiere campaña nueva. Los seis avisos moderados
persisten; css-what 8.1.0 es ESM y SVGO 4.1.0 todavía requiere 7.x.
No hay base para forzar esa actualización ni aceptar riesgo sin
revisión del mantenedor.

### Revisión de resultados incompletos y cobertura multinavegador

En el informe 49748349502, 108 variantes de 35 rutas registraron
algún resultado axe incompleto: 88 variantes por contraste, 12 por
tablas vacías, cuatro por nombre de botón, cuatro por atributo ARIA
y cuatro por enlace dentro de vídeo. Son comprobaciones pendientes,
no 108 incumplimientos confirmados. Se corrigen estados vacíos con
mensajes y ocultación real de las tablas, nombre visible y recuperación
del foco al eliminar campo UDT, región nombrada de código generado
y enlace subrayado en fallback de vídeo. Se conservan detalles de
checks incompletos, incluidos datos y mensajes, para revisar contraste.
Se añade smoke Firefox/WebKit de 96 combinaciones representativas,
con foco, búsqueda, calculadora y estados dinámicos. No sustituye
pruebas manuales ni lectores de pantalla. Validación pendiente.

La segunda campaña 49768396058 supera las 396 variantes Chromium,
incluidas las 12 previamente fallidas; comprobación independiente
todavía no confirmada al preparar este cambio. Se añaden regresiones
de descarga CSV real para tipo firmado y muestra negativa, e
incorporación del verificador ZIP de WEB-FIN-12 al repositorio.

### Revisión del contraste de estados y gradientes

Cálculo independiente sobre los tokens reales: texto rojo #ef4444
sobre superficie media clara #c3cedb = 2,36:1, y sobre superficie
media oscura #2a3b4f = 3,04:1. Se cambia el color de texto de peligro
y hover a tokens por tema (#991b1b claro, #ff9a9a oscuro); mínimos
calculados 5,21:1 y 5,63:1. La mezcla de fondo de la portada
(9 % del acento) mantiene contraste de texto/acento mínimo
4,61:1 en claro y 6,00:1 en oscuro. Se comprueba la paleta efectiva
en ambos motores y temas. Estos cálculos no sustituyen la revisión
de cada nodo de código, scroll, fondo compuesto y caso incompleto.

### Reproducibilidad independiente confirmada (candidato 2202f47)

Campaña 49768396058: web y runner independiente exitosos; recursos
49768395868 y estilo 49768395877 exitosos. 396/396 variantes de Chromium.
Artefacto 16986060824, ZIP SHA-256
`ce7f938f30c9f8661d33c515ad9973e6cb4754d50539fbf22f69086518f2b16f`.
Verificado por herramienta local: 312/312 hashes, CRC, conjunto exacto
de archivos, 99 HTML, 8.467.683 bytes descomprimidos. Evidencia del
runner independiente 16985720836, ZIP SHA-256
`ecf0b9483f1e3c9b621cfc36df488b2cda8cc289b5af3d820a3dc9909cc63dfe`.
Se descargaron ambos artefactos, verificaron sus digests de Actions
y compararon los manifiestos: idénticos byte a byte, 312 entradas.
Pagefind 1.6.0: 96 documentos en español, hash de orden de entrada
`66d9b0e17f4a7558ecf0d2b38fc7f22985c0d07f6424c4a7e92d9549e9e4c0bd`.
AUD11-04 resuelto en ese SHA, sin normalización ni exclusión de archivos.
Este candidato se conserva como punto de recuperación validado, no como
aprobación del siguiente HEAD. Los cambios de accesibilidad y motores
adicionales posteriores requieren nueva CI completa.

### Revisión de preparación y paridad del buscador

El análisis directo de los fragmentos Pagefind comprimidos de los
artefactos 16971499249 (SEO) y 16986060824 (auditoría) confirma el mismo
conjunto de 96 URLs únicas; 95 registros completos son idénticos
(incluidos contenido, anchors, metadatos y filtros). El único registro
modificado es /herramientas/calculadora-analogica/, coherente con la
corrección funcional. Ninguna URL desaparece o se añade al índice.
No sustituye una prueba de ranking para cada consulta.

La nueva campaña 49770973927 ha superado nuevamente la matriz completa
de 396 variantes Chromium; resto de campaña pendiente en esta revisión.
Se prepara un verificador ZIP reforzado, con pruebas sintéticas para
digest no autorizado, hashes internos, CRC, conjunto exacto, rutas
no portables, duplicados, colisiones y enlaces simbólicos. Comprobación
local de una implementación equivalente: candidato 2202f47, caso
positivo sintético y 17 escenarios negativos correctos. La ejecución
del script exacto versionado queda incluida en CI.

La revisión de dependencias y la reconciliación de ramas constan en
WEB-FIN-11-RIESGO-DEPENDENCIAS.md y WEB-FIN-12-PREPUBLICACION.md.
No se modifica main ni se acepta riesgo ni despliega desde esta fase.

### Resultados del candidato bd97ae5

Job web 153329354808 exitoso: 276 unitarias, cero fallos; descarga
negativa de histéresis y tipo firmado verificadas, 396/396 variantes
Chromium, cero violaciones. Artefacto 16987135763: digest
`5078a611ba0f8f78be3676aaed620f76c7fdce7a4cdd187f0afb88c1c038e17a`;
312 hashes verificados, 99 HTML, 8.468.501 bytes. Diagnóstico
16986213982, digest
`8edbe2790a66eaf9445b351fa6c34094464c51a83762b980fd1005383d9454b3`.
Comparación exacta en runner independiente superada. Firefox/WebKit
aún pendientes de resultado al registrar esta evidencia.

88 variantes de 30 rutas tienen incompletos, frente a 108 anteriores.
No quedan th-has-data-cells, aria-prohibited-attr ni
label-content-name-mismatch incompletos. El detalle de 936 nodos
de contraste: 592 parcialmente ocultos, 160 nonBmp, 68 gradiente,
60 texto breve, 52 fondo gráfico, cuatro solapamiento. No son
violaciones confirmadas. Se conserva la comprobación manual para
colores compuestos, texto recortado y gráficos; los tokens de peligro
y gradiente se comprueban por separado. El otro incompleto
(link-in-text-block, cuatro variantes) es un error interno de axe
al calcular el color de un enlace en el fallback oculto de video.
Se mueve a un enlace MP4 visible y accesible siempre, también en
navegadores sin reproducción, y se añade regresión de presencia.
No se deshabilita ninguna regla.

### Resultado Firefox/WebKit del candidato bd97ae5

Job 153337209644: la comparación de todos los hashes entre runners
superó el gate. Smoke multinavegador: 92/96 variantes sin fallos,
cuatro fallos en portada clara (ambos motores, 320/1366 px).
Causa confirmada en logs: el parser de contraste de la prueba
aceptaba solo hexadecimal de seis dígitos; la CSS compilada
devuelve #fff. No es un fallo de contraste demostrado ni se
reduce el umbral 4,5:1. Se admite sintaxis CSS hexadecimal de
tres o seis dígitos, expandida exactamente; se repite la campaña,
incluidas las interacciones de teclado en claro que quedaron
sin ejecutar tras el error del harness.

### Cierre técnico WEB-FIN-11 — 16/12/2026

**Candidato funcional congelado:** `63a108a50c6623b3e82f78b3e9330d41995fa59c`.
Los tres workflows del SHA son success: web 49773829291 (jobs
153339121672 y 153345984775), recursos 49773829209, Markdown
49773829107. Evidencia directa de logs y artefactos descargados:

- 276 unitarias, cero fallos; 12 pruebas del verificador ZIP, cero fallos.
- 99 rutas, 396/396 variantes Chromium; Firefox 48/48, WebKit 48/48.
  Los recorridos previos, controles de foco/teclado, descargas CSV
  negativas, descarga y reproducción de vídeo, licencias, SEO,
  recursos, enlaces y detección de secretos también superados.
- 17 auditorías Lighthouse: rendimiento 98–100, accesibilidad y buenas
  prácticas 100; SEO 60–100 (incluye comparador noindex).
- 96 registros Pagefind. Rebuild local e independiente idénticos.
  El segundo runner valida además todos los hashes del artefacto
  recibido. AUD11-01 a AUD11-05 superados en el alcance web.
- 312/312 hashes del ZIP y manifiesto independiente iguales byte a byte;
  99 HTML, 8.468.905 bytes de payload. CRC y SHA-256 de los tres ZIP
  descargados comprobados independientemente. 24/24 descargas públicas
  coinciden con tamaño y hash declarados. Escaneo heurístico final de
  claves privadas, tokens GitHub y rutas de usuario sin coincidencias;
  no constituye una certificación exhaustiva de privacidad.
- Integridad industrial: 63 blobs en las cinco familias definidas
  (bloques de función, organización, tipos de datos, HMI y plantillas).
  Frente a SEO: 62 idénticos y un README con el enlace master a main.
  Frente a main: 15 blobs diferentes (13 cambios de fin de línea
  previamente comprobados, dos README documentales), ninguna baja ni
  cambio de lógica industrial atribuido a WEB-FIN-11.
- 88 de 396 variantes conservan comprobaciones incompletas de contraste,
  en 30 rutas, 936 nodos: 592 parcialmente ocultos, 160 nonBmp,
  68 gradiente, 60 texto breve, 52 fondo gráfico, cuatro solapamiento.
  Ninguna otra regla incompleta en la matriz; cero violaciones
  detectadas. Contraste de peligro mínimo 5,21:1 en claro y 5,63:1
  en oscuro; contraste del gradiente de portada mínimo 4,61:1 y 6,00:1.
  Resultados medidos en los dos motores adicionales y ambos temas.
  Se revisaron capturas móviles de portada, academia, calculadora y
  demostraciones; el título de esta última parte una palabra a 320 px,
  sin desbordamiento detectado. No se acredita revisión manual exhaustiva,
  zoom de usuario real ni lector de pantalla. No declarar WCAG completa.

WEB-FIN-11.4 y 11.5 cerrados. WEB-FIN-11.6 y 11.7 cerrados en el
alcance técnico automatizado. Los pendientes manuales y de aceptación
se trasladan al gate de promoción de WEB-FIN-12, no se marcan realizados.
Los seis avisos npm moderados (tres raíz) siguen sin solución compatible
acreditada; cero altas/críticas. La decisión de aceptación de riesgo
corresponde al mantenedor. Las pruebas nativas industriales aplazadas
no se han ejecutado. El candidato queda fijado al SHA anterior, no al
commit documental posterior. No hay merge, despliegue ni limpieza
de ramas. Ver registro de promoción en WEB-FIN-12-PREPUBLICACION.md.

### WEB-FIN-12 — Preflight y aceptación del candidato

Autorización del mantenedor recibida el 16/12/2026 para integrar,
publicar y limpiar ramas después de validar. Configuración efectiva
de Pages y recuperación verificadas; copia de referencia
archive/pages-docsify-20261216 en el SHA publicado anterior.
Revisión de los 936 nodos residuales de contraste, 88 variantes,
30 rutas y privacidad del ZIP congelado completada en el alcance
descrito en WEB-FIN-12-PREPUBLICACION.md. Sin nuevo incumplimiento
confirmado; no se declara conformidad WCAG completa. Aceptación
temporal específica de tres avisos raíz de css-what hasta 15/01/2027.
Flujo manual de promoción del artefacto 16987122619 preparado.
No declarar publicación realizada hasta confirmar despliegue y smoke.

### WEB-FIN-12 — Publicación efectiva y consolidación final

El 16/12/2026 se integró main por fast-forward no destructivo desde
94d581d hasta `573459d9c5a5759b10fb3ee3a117702741ee4956`.
Se cambió Pages de legacy a workflow con permisos de propietario
verificados y se despachó la promoción manual 49785237583.
Los tres jobs verify/deploy/smoke terminaron success. Despliegue
github-pages 8598044762, estado built, HTTPS activo, sin dominio
personalizado. URL pública:
<https://iagorobo24-hub.github.io/awesome-tia-portal/>

Se publicó el contenido exacto del artefacto 16987122619 del
candidato funcional 63a108a (no una compilación nueva).
Smoke público: 312/312 hashes, 404 real y byte ranges MP4; búsqueda
FC_Escalado y navegación a su ficha superadas. Comprobación
independiente desde Portatiltek del HTML raíz: SHA-256
`2d7648ce3b2a9d1c72a31ca80dfa9dda5202e0c1d589fbeb7115c6192fb92775`,
idéntico al manifiesto aprobado.

Copia persistente del ZIP original en un borrador de GitHub Releases
(tag web-2026-12-16, asset 890139827, 3.045.167 bytes, digest
c15ee2bf2bb885de81db0f2a60da7b9ec4a99812d7c6e05f844996a4a05501a4).
No se ha publicado una release adicional al público.
Recuperación Docsify: rama archive/pages-docsify-20261216 en 94d581d.

Limpieza posterior: diez ramas históricas eliminadas de forma atómica
con lease exacto, tras verificar la publicación y preservar las
tres puntas divergentes mediante tags archive/. Permanecen main y
la rama de recuperación. PR #22 absorbida por la integración;
PR #10 de contribuidor externo sigue abierta y no se toca.
No se reescribió historial ni se forzó main.
WEB-FIN-12 cerrado en alcance de publicación y consolidación.
Los avisos moderados están aceptados temporalmente, no corregidos;
revisión 15/01/2027. Sin certificación WCAG integral ni pruebas
nativas nuevas de PLC; quedan fuera del cierre automatizado/web.

## Historial reescrito y candidato nuevo (28/12/2026)

- El titular del repositorio pidió corregir la autoría de `FB_AlarmLatch` y
  autorizó reescribir el historial y las etiquetas. Es una excepción a la norma
  general de no reescribirlo. Los archivos de `main` no cambiaron.
- Los identificadores de commit anteriores a esta fecha que citan este documento
  y otros informes pertenecen al historial previo y ya no están en `main`.
- El candidato anterior queda sustituido. El nuevo incluye el autor corregido y
  las dos capturas sin ruta local.
- Los ZIP de las copias web del 16 y del 21 de diciembre se retiran de GitHub
  Releases, porque contienen la cabecera anterior. Se conserva copia privada.
