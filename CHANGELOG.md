# Changelog

Formato compacto inspirado en Keep a Changelog. Cada versión enlaza su release en GitHub.

## [Sin publicar]

### Autoría de FB_AlarmLatch (2026-12-28)

- El autor de la cabecera pasa a `Iago Duran` en el SCL y el XML, sin cambios en
  la lógica. Las evidencias anteriores conservan los hashes de la versión previa.
- Tapada la ruta local en las dos capturas de TIA Portal del recurso.

### Dependencias de la web (2026-12-28)

- `svgo` usa `css-select` 7.0.0 y `css-what` 8.1.0 mediante `overrides`, que
  corrigen los avisos altos de `domutils` y `css-select`. Se podrá retirar
  cuando `svgo` publique una versión con esas dependencias.

### Cierre de publicación web (2026-12-18)

- `main` con la CI en verde (Validate Astro portal, Validar Recursos y Estilo
  Markdown) y sitio publicado desde un candidato congelado verificado.
- Build Astro 7.5.1 / Starlight 0.43.3 / Vite 8.4.4 reproducible: 99 HTML,
  313 archivos, 96 documentos Pagefind y diff vacío entre dos builds.
- `astro check`: 0 errores, 0 avisos y 171 pistas en 168 archivos.
- Suite local: `test:unit` 276 pruebas, `test:media` 7, `test:html` 701 PASS,
  `test:downloads` 30 PASS, `test:browser` 76 PASS, `test:experience` 144,
  `test:library` 336, `test:laboratory` 163, `test:academy` 265,
  `test:industrial-ai` 155, `test:seo` 3, `test:legacy` 368,
  `test:a11y` 112 combinaciones con 0 violaciones, `test:expanded` 99 rutas y
  396 resultados, Lighthouse con CLS 0 y rendimiento ≥ 0,96.
- `npm audit --audit-level=high` en verde; se mantienen 6 avisos moderados.
- Scripts Python: 22 validadores, 12 pruebas del verificador de release,
  111 XML y 64 SCL, 485 enlaces locales sin rotos, índice de 26 recursos
  sin errores, frontmatter Astro, catálogo y matriz sincronizados.
- markdownlint con 0 avisos; `AGENTS.md` y `AUDITORIA_SEGUIMIENTO.md` con
  cifras medidas y evidencia por comando.
- GitHub: ruleset en `main` sin borrado ni force-push, borrado automático de
  ramas al fusionar y Dependabot security updates activos.

### Candidato web Astro (en revisión, sin despliegue)

- Portal estático con biblioteca, búsqueda, herramientas, fichas, diagramas,
  demostraciones, paquetes SCL y compatibilidad histórica.
- Jerarquía accesible del tutorial UDT e inventario íntegro de descargas.
- Copias públicas saneadas de dos evidencias, con trazabilidad al original.
- CI de Linux con pruebas de navegador y accesibilidad, Lighthouse,
  auditoría de dependencias y comparación de builds por SHA-256.
- Migración a Astro 7.5.1 y Starlight 0.43.3: sin avisos altos ni críticos;
  seis moderados de la cadena SVG/CSS quedan documentados.
- Contraste Pagefind en ambos temas, presentación de SCL sin alterar el
  código, capturas saneadas y avisos de licencia de terceros.
- Cabecera y miniatura social actualizadas, sin recuentos obsoletos;
  se conserva la URL histórica en la salida Astro.
- Candidato en revisión, sin despliegue. Los estados de validación
  industrial no cambian.

### Añadido

- `tools/import-udt/`: herramienta de línea de comandos (PowerShell + C#) que importa un `.xml`
de UDT en un proyecto por la API Openness, compila el PLC y devuelve un código de salida. Modos
`-Project`, `-New` y `-Attach` (se conecta a un TIA ya abierto). Comprobada el 2026-12-10 con TIA
V20 y CPU 1513: 0 errores y 0 avisos en proyecto nuevo, en proyecto existente y con `-Attach`.
- `docs/img/empieza-aqui.gif`: grabación de una importación real con la herramienta
(`-Attach`), de menos de 250 KB.

### Cambiado

- README raíz y `README.en.md`: la importación del `.xml` ya no se describe como un clic en el
árbol. El bloque pasa a llamarse **«Empieza aquí (5 minutos)»** y da tres caminos: la herramienta
(comprobada), el espacio de trabajo VCI (marcado como no comprobado) y recrear el tipo a mano.
Mismo cambio en las cinco fichas de `tipos-de-datos/`.

## [v0.3.0] - 2026-12-10 — Primera versión con UDT importables

Los cinco UDT se importan en un proyecto TIA Portal V20 por defecto y el PLC compila con 0
errores y 0 avisos. La ejecución de su lógica en PLCSIM sigue pendiente.

### Añadido

- Los cinco XML de UDT (`udt-motor`, `udt-valve`, `udt-drive`, `udt-analog-input`, `udt-alarm`)
se importaron en un proyecto V20 limpio con una CPU 1513 y compilaron con **0 errores y 0
avisos**. Son borradores escritos a mano con el formato SIMATIC ML de Openness, no exportaciones
de TIA Portal: el estado sigue en 📝 y la matriz marca la fuente con ⚠, pero la columna *Compilado*
ya está en verde.
- `docs/releases/v0.3.0.md`: notas de la versión, con lo que incluye, lo que está probado y lo
que no.
- README raíz: bloque **«Empieza aquí en 2 minutos»** con enlaces directos a los cinco `.xml`, los
pasos de importación y la nota de que solo está probado en V20.

### Cambiado

- `docs/rutas/` se divide en `principiante.md`, `intermedio.md` y `avanzado.md`, con un
`README.md` que hace de índice. Los enlaces a la carpeta siguen funcionando.
- `MATRIZ-TRAZABILIDAD.md` se genera ahora desde el frontmatter con
`scripts/generate_matrix.py`; el CI falla si se desincroniza. Cuatro campos nuevos y opcionales
(`source`, `build`, `run`, `evidence`) llevan la trazabilidad de cada ficha: fuente incluida,
resultado de compilación, resultado en CPU virtual y fichero de evidencia.
- La leyenda de 📝 en el catálogo remite a la matriz para saber si el XML importa y compila: cinco
UDT lo hacen en V20. Lo mismo en el dibujo `docs/img/estados.svg` (19 documentados, 5 importables
y 2 verificados) y en la respuesta de la FAQ sobre XML importables (8 archivos, 5 de ellos
borradores ya importados).
- Badge de estado del README, tabla «Estado del proyecto», «Índice de recursos», «Cómo usar un
recurso», «Límites conocidos», `README.en.md` y `tipos-de-datos/README.md`: el XML de los UDT ya
no aparece como «sin importar».
- Frontmatter de los 5 UDT: campo `build: 0 errores y 0 avisos`, que la matriz muestra en la
columna *Compilado*. `_plantillas/README-recurso.md` documenta ese campo.
- `validate-resources.sh` imprime "XML PRESENTE" en vez de "EXPORTACIÓN PRESENTE": el XML puede
ser un borrador. `generate_matrix.py` reutiliza el parser de frontmatter del catálogo en vez de
copiarlo.

### Pruebas

- `scripts/tests/test_validators.py`: 19 pruebas de los validadores con la biblioteca estándar
(referencias a archivos, XML con BOM o con datos sensibles, frontmatter y columnas de la
matriz). El CI las ejecuta en cada cambio de `scripts/`.

## [v0.2.0] - 2026-12-09 - Dos bloques verificados

La release adjunta un ZIP con los XML, las fuentes SCL y las evidencias de los
dos bloques probados. El XML sigue sin importarse desde cero en un proyecto
limpio.

### Añadido

- `README.en.md`: resumen en inglés del estado real (26 recursos, 2 con
evidencias, 24 diseños) y de los límites. Enlazado desde la portada.
- `SECURITY.md`: qué avisar en privado (datos de cliente, secretos, código
peligroso) y qué queda fuera de alcance.
- `.github/dependabot.yml`: PR semanal agrupada para las acciones del CI fijadas
por SHA.
- `fc-escalado` deja de ser una ficha de diseño y pasa a **bloque verificado**: fuente SCL, XML exportado, arnés con OB1 en SCL y tabla de tags `Agent_Escalado`, y nueve casos de escalado observados sobre una CPU 1513 virtual (33/33 pasos, 0 errores y 0 avisos en compilación y descarga). Incluye la nota de las dos desviaciones respecto a la ficha original: la salida es un `VAR_OUTPUT` y no un valor de retorno, porque el generador de fuentes SCL de TIA V20 exige el tipo de retorno en la cabecera y no admite `VERSION`, `AUTHOR` ni `FAMILY` en un `FUNCTION`; y las variables de prueba son `Real` porque la API de PLCSIM no expone acceso simbólico a `Int`.
- `MATRIZ-TRAZABILIDAD.md`: inventario trazable de las 26 carpetas de recursos (fuente, compilación, ejecución y evidencia), con los pasos que faltan para cerrar cada ficha. Hoy hay 2 recursos con evidencia de simulación y 24 fichas de diseño sin código importable.
- Evidencias de PLCSIM con los valores observados de los dos bloques verificados, y capturas del Control Panel de PLCSIM Advanced con la instancia virtual en marcha y su dirección.

### Cambiado

- `_sidebar.md` destaca los dos bloques verificados y enlaza la matriz, el
changelog y la política de seguridad. `scripts/check-resource-index.py` falla
si el sidebar pierde una categoría o uno de esos enlaces.
- `fb-alarm-latch` pasa a estado **verificado**: descarga a CPU virtual (`Download Success`, 0 errores y 0 avisos) y nueve casos de comportamiento observados (65/65 pasos), con su evidencia y su captura. La matriz de compatibilidad ya no marca PLCSIM como bloqueado.
- Catálogo: nuevo estado `verified` con su leyenda, y `scripts/generate_catalog.py` lo reconoce y lo genera.
- `snippets/filtro-ton` pasa a verificado en ejecución: es el filtro `OnDelay` del `FB_AlarmLatch`, ejecutado en PLCSIM.
- `prueba-plcsim.md` y `protocolo-plcsim.md` recogen las cuatro condiciones que la API de PLCSIM Advanced impone a la vez, para que la repetición no choque con las mismas paredes.

## [v0.1.0] - 2026-10-16 - Base consolidada

Primera base limpia: un solo `main`, CI completo en verde y web pública.

### Añadido

- `FB_AlarmLatch`: primera fuente SCL real con compilación V20 evidenciada (0/0), capturas del fixture y pack de cierre (arnés OB1, protocolo PLCSIM, plantilla de evidencia, procedimiento de exportación XML).
- Catálogo auto-generado desde frontmatter (`scripts/generate_catalog.py`) con estados ✅/🔧/📝/⏳ y niveles 🟢/🟡/🔴; CI falla si se desincroniza.
- Validaciones: estructura de recursos, artefactos XML (bien formado, sin BOM ni datos sensibles), 350+ enlaces locales, peso de binarios, markdownlint a cero avisos, gitleaks y lychee semanal de externos.
- Contenidos: rutas de aprendizaje, glosario ES-EN, FAQ, vídeos curados, plantilla VAT, CSV de textos de alarma, snippets SCL y prerrequisitos en tutoriales.
- Web pública con buscador (GitHub Pages + docsify) y tarjeta social.

### Cambiado

- README rediseñado con estado honesto (sin `.xml` todavía) y curación de fichas de IA no verificadas a fichas históricas.
- 8 ramas integradas o eliminadas; `main` como única rama.
