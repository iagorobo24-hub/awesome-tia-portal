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

Resolver los pendientes antes de consolidar main. El workflow de esta rama
solo valida; no publica. Los informes internos se conservan fuera de Git.
