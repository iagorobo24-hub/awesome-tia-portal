# WEB-FIN-12 · Preparación de publicación

Estado: preparación, NO autorización de merge ni despliegue. El candidato
de SEO se conserva y el candidato de auditoría debe completar WEB-FIN-11.

## Gates de entrada

- [ ] Fijar SHA exacto de candidato y HEAD de main; revisar diff, ancestro
  común, ramas concurrentes, recursos industriales y pruebas.
- [ ] Resolver AUD11-01 a 05; verificar regresiones funcionales y búsqueda.
- [ ] CI web, recursos y Markdown completas, incluyendo comparación de
  hashes en runner independiente. Cualquier fallo bloquea la promoción.
- [ ] Revisar informe expandido, pruebas de teclado/foco/zoom y casos
  axe incompletos; pruebas Firefox/WebKit cuando estén disponibles.
  No declarar conformidad WCAG completa por resultados automatizados.
- [ ] Revisar avisos npm: no introducir overrides incompatibles.
  Documentar y solicitar decisión explícita del mantenedor si queda riesgo.
- [ ] Revisar evidencias publicables y originales del historial.
  No reescribir historial ni retirar evidencia sin autorización.
- [ ] Comprobar procedencia, licencias, rutas de documentos, privacidad,
  y enlaces externos relevantes. No declarar nuevas pruebas nativas.
- [ ] Descargar artefacto de CI validado, verificar CRC, SHA-256 del ZIP,
  lista completa de archivos y manifiesto individual; archivar evidencia
  fuera de los artefactos temporales de Actions.
- [ ] Confirmar estado real de Pages, origen publicado, rama/carpeta,
  dominios, permisos, configuración de Actions y último despliegue válido.

## Preparación técnica

El sitio mantiene la base /awesome-tia-portal/. Publicar exclusivamente
el contenido de dist del artefacto validado, no el ZIP contenedor de
diagnósticos ni los manifiestos fuera de dist. Verificar de nuevo cada
archivo después de extraerlo. No recompilar al promover. Asegurar la
ausencia de archivos internos, credenciales o artefactos de pruebas.
Conservar la licencia, avisos de terceros, sitemap, medios, Pagefind
y descargas, y comprobar el comportamiento de .nojekyll según el origen.

Preparar un flujo de promoción manual con el mínimo permiso necesario:
lectura de contenidos para validar, pages: write e id-token: write solo
en el job de publicación si se adopta GitHub Actions Pages. Validar que
el run de origen pertenece al repositorio, al SHA aprobado y tiene todas
las comprobaciones requeridas en éxito; usar artefacto e ID exactos.
No ejecutar scripts de una rama no confiable con permisos de despliegue.
La configuración y activación del workflow de publicación requieren
autorización específica.

## Ejecución autorizada y aceptación pública

- [ ] Registrar estado de Pages y conservar el sitio anterior con SHA y
  artefacto recuperable; definir quién autoriza y ejecuta el rollback.
- [ ] Aprobar estrategia de integración y revisión final de main.
- [ ] Aprobar activación de Pages y promoción exacta; no borrar ramas.
- [ ] Comprobar HTTPS, base, portada, 404 real, rutas directas y hashes
  históricos Docsify; verificar anclas, medios con Range, descargas,
  búsqueda real y navegación por móvil/escritorio.
- [ ] Comprobar sitemap de 96 indexables (o cifra nueva justificada),
  canonical, noindex y metadatos de URLs públicas; revisar cabeceras,
  MIME y caché de assets/versiones. Search Console solo tras autorización.
- [ ] Verificar accesibilidad, errores JS, solicitudes externas, respuesta
  a fallos, y SHA de muestra de binarios públicos frente al candidato.
- [ ] Registrar URL, commit, run, artefacto, fecha, validaciones y riesgos.

## Rollback

Activar si falla navegación base, búsqueda, descargas, rutas históricas,
integridad, privacidad o acceso a recursos esenciales. Detener promoción;
restaurar el último artefacto funcional o el origen de Pages anterior
según el procedimiento aprobado. Repetir smoke público y documentar
la incidencia. No usar force-push ni reset de main para recuperar Pages.

## Exclusiones

No se autoriza desde este documento una publicación, modificación de
permisos, cambio de DNS, merge, limpieza destructiva de ramas ni ejecución
PLC. Grabaciones nativas y ejecución de procedimientos se mantienen
aplazadas a la oficina.

## Verificación local del ZIP de CI

Desde `prototipo-astro`, con Python 3.12:

```bash
python scripts/verify-web-candidate.py candidato.zip --sha256 HASH_AUTORIZADO
```

El hash esperado procede de un registro confiable de la descarga de Actions,
no de calcularlo sobre un ZIP desconocido y aceptarlo como auténtico.
La herramienta valida CRC, SHA-256, conjunto de archivos y rutas seguras
sin extraer ni desplegar. La autenticación del repositorio, run, commit y
éxito de todos los jobs es una condición previa independiente.

Estado del origen: main contiene el index.html Docsify y .nojekyll, y no
hay workflow de publicación Astro. La API Pages no está accesible desde
el conector utilizado y la URL pública no pudo consultarse desde el
navegador de investigación. No inferir el estado real de Pages a partir
de estos archivos. Confirmar configuración efectiva antes de promover.

La revisión de dependencias se documenta en `WEB-FIN-11-RIESGO-DEPENDENCIAS.md`.
La aceptación del riesgo por el mantenedor sigue pendiente. El verificador
ZIP tiene pruebas positivas y negativas en CI; el runner independiente
verifica también los bytes del artefacto extraído antes de comparar builds.

## Reconciliación de ramas previa a la integración

Inventario del 16/12/2026, HEAD de auditoría bd97ae5, main 94d581d:
55 commits por delante, cero por detrás, 237 archivos cambiados.
Repetir la comparación con el SHA finalmente aprobado antes del merge.

| Rama | HEAD | Evaluación |
| --- | --- | --- |
| main | 94d581d | Ancestro del candidato; sin cambios en esta fase |
| web/fin-10-seo | 2585bdb | Ancestro directo; conservar evidencia |
| web/fin-09-industrial-ai | 889220a | Tres commits exclusivos de corrección y documentación; CSS industrial-ai idéntico por blob al candidato |
| fix/local-links-ignore-node-modules-20261215 | 6577117 | Cambio cubierto por EXCLUDED_DIRS del candidato (incluye node_modules, .astro y dist) |
| experiment/astro7-security-20261215 | 9f3332a | Siete commits exclusivos; experimento anterior, no fusionar indiscriminadamente |

La rama experimental utiliza las mismas versiones Astro 7.5.1 y Starlight
0.43.3; no aporta una actualización compatible de los avisos actuales.
Sus SVG de banner y social-preview, y script render-social-preview,
coinciden por SHA de blob con el candidato. Los cambios de migración de
Astro, licencias y componentes se han evolucionado en el candidato;
no se presupone equivalencia completa de los siete commits exclusivos.
Revisar los archivos exclusivos de licencia antes de una eventual
limpieza histórica. No fusionar la rama experimental sobre el sitio
actual sin una justificación y comparación de contenido.

El HEAD observado de main no está protegido según el campo protected
de la API de ramas. No se han consultado todas las reglas de repositorio
ni se han cambiado protecciones. La integración, limpieza histórica,
protecciones y activación de Pages se mantienen fuera del alcance
autorizado.
