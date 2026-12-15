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
