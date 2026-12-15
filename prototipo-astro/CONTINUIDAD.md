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
