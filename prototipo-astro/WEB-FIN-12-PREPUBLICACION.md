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

## Registro final de candidato congelado — 16/12/2026

Candidato funcional autorizado para **evaluación de promoción**, no
para publicar automáticamente. SHA exacto:
`63a108a50c6623b3e82f78b3e9330d41995fa59c`, rama web/fin-11-audit.
Base main observada: `94d581d6c89ef726286b4878623de35a576e6012`,
60 commits por delante, cero por detrás, 239 archivos modificados.
Reconciliar nuevamente al integrar; no sustituir el SHA por el HEAD
documental posterior.

| Evidencia | Run / artefacto | Resultado |
| --- | --- | --- |
| Validación web | 49773829291 | success, dos jobs |
| Recursos y secretos | 49773829209 | success |
| Markdown | 49773829107 | success |
| Candidato estático | 16987122619 | 312 archivos, 99 HTML |
| Build independiente | 16987496598 | manifiesto idéntico, 96 variantes Firefox/WebKit |
| Diagnósticos | 16986913163 | 396 variantes Chromium, informes y capturas |

SHA-256 del candidato ZIP:

```text
c15ee2bf2bb885de81db0f2a60da7b9ec4a99812d7c6e05f844996a4a05501a4
```

SHA-256 del ZIP de evidencia independiente:

```text
50b6a97d59d81d26ae84a8910f8fdf243b58088640200522c0fae42fba5277a7
```

SHA-256 del ZIP de diagnósticos:

```text
6b31510cb9bdaf25aac027f3de86cd312f9e7029eeab7ccfd19869b033b7a8b6
```

Los tres ZIP se descargaron y comprobaron contra sus digests de Actions
y CRC. Se verificó el conjunto exacto del payload y todos sus hashes,
y se compararon manifiestos de ambos runners. Se conserva copia
descargable fuera de Actions en la sesión de cierre; la retención de
Actions sigue siendo 14 días. El mantenedor debe archivar el ZIP de
publicación y evidencias en almacenamiento persistente antes de que
expiren; no asumir que la sesión sustituye ese archivo.

### Evaluación final de gates

| Gate | Resultado |
| --- | --- |
| Candidato, base y reconciliación | Superado para el SHA fijado; repetir antes de integrar |
| Regresiones AUD11-01 a 05 | Superado |
| Tres workflows y reproducibilidad | Superado |
| Chromium, Firefox, WebKit | Superado, 492 variantes de la matriz y smoke |
| Accesibilidad manual completa | Pendiente; 88 variantes con contraste incompleto, revisión visual parcial |
| Dependencias | 6 moderadas, 0 altas/críticas; decisión del mantenedor pendiente |
| Integridad, licencias, fuentes y descargas | Superado en el alcance comprobado; revisar privacidad de originales históricos |
| ZIP y manifiestos | Superado; conservar archivo persistente |
| Configuración efectiva Pages | No accesible desde conector; URL pública tampoco accesible desde herramienta |
| Rollback operativo del sitio publicado | Procedimiento definido; recuperar origen/artefacto anterior cuando se confirme Pages |

**Preparación técnica no destructiva completada. Promoción bloqueada.**
La validación de CI no autoriza aceptar vulnerabilidades, sustituir el
sitio, modificar ajustes Pages ni fusionar ramas. Para el paso operativo,
confirmar configuración y backup del origen real, decidir riesgo de
dependencias y política de publicación de evidencias, completar revisión
manual de accesibilidad y aprobar explícitamente la integración y el
despliegue del artefacto exacto. No recompilar durante la promoción.

## Autorización y preflight operativo — 16/12/2026

El mantenedor autorizó completar los controles pendientes, integrar
main, publicar y limpiar ramas históricas después de verificar el sitio.
Se mantiene la congelación del candidato funcional 63a108a.

### Origen y recuperación confirmados

La preinspección de solo lectura 49783168538 (job 153371376145) consultó
Pages y el sitio público real: build_type legacy, main /, status built,
HTTPS obligatorio, sin dominio personalizado. Último build y despliegue
8438022158 apuntan al SHA 94d581d6c89ef726286b4878623de35a576e6012.
El HTML servido es Docsify. Se corroboró con GitHub CLI autenticado
como el propietario del repositorio, sin extraer credenciales.
Se creó y verificó la referencia de recuperación
`archive/pages-docsify-20261216` en ese SHA exacto. No debe borrarse.
La recuperación consiste en restaurar Pages a legacy con esa rama /,
comprobar build y contenido público, sin force-push ni reset de main.
Se conservará el candidato ZIP exacto y el manifiesto.

### Revisión residual de accesibilidad y privacidad

Campaña específica 49783967316 sobre el ZIP congelado, sin recompilar.
Artefacto 16991173667, SHA-256
`1e8a6fe2bfc0d5dff1729bce97c5443d55b1a904ee9428ef8f3612d00c50f048`.
CRC y digest comprobados. 88 variantes, 936 nodos de las 30 rutas
con incompletos; cero selectores ausentes. Todos visibles y alcanzables
por hit-test al desplazarlos a la vista. Cero textos sobre fondo sólido
por debajo del umbral calculado; 592 parcialmente ocultos mínimo 6,59:1
y 160 caracteres nonBmp mínimo 9,16:1. En gradientes (68), se verifica
el fondo real de portada de 9 % y los límites conservadores ya medidos.
En gráficos (52) y solapamientos (4), relación con fondo base mínima
7,24:1 y 5,73:1; revisión visual de gráficos y captura anotada.
Los 6 resultados aparentes de ratio 1 en SVG blanco sobre fondo de
página claro se deben a que el cálculo no incluye el círculo SVG:
se comprobó el círculo #075e55 bajo cada número blanco (7,66:1),
con captura de ambas temáticas y texto equivalente en lista.
La revisión de las 30 rutas incluyó hojas de contacto de cabecera y pie
móviles en ambos temas y comprobaciones puntuales a tamaño original.
Se observaron recortes de scroll después de forzar scrollIntoView en
algunas fichas; capturas de entrada y gate de desbordamiento de Chromium
y motores adicionales superados. No se acredita certificación WCAG
completa, revisión exhaustiva con lector de pantalla ni zoom físico.
No se identificó un nuevo incumplimiento de contraste confirmado que
justifique bloquear el candidato. Los límites de la revisión se conservan.

Se inspeccionaron los ocho JSON de evidencia descargables, los medios
publicados, metadatos de imágenes y MP4, y patrones de secretos/rutas.
Cero coincidencias de claves privadas, tokens o rutas personales en el
payload. Los correos detectados son créditos de terceros o cadenas
de bundles, no información personal de evidencias. Se conservan IP
privadas ya publicadas de fixtures PLCSIM desechables: están
contextualizadas como configuración virtual histórica, no equipos
reales ni instrucciones de conexión. Las dos evidencias de reimportación
publican log y ruta de proyecto omitidos, con trazabilidad de origen.
Las capturas visibles corresponden a laboratorio (panel PLCSIM y
proyecto demo); los MP4 son documentales generados, sin audio ni
metadatos personales detectados. No se reescribe historial público.
Se aprueba el alcance publicable exacto del ZIP, sin nuevos datos
privados, y se mantiene el criterio de revisión ante nuevas evidencias.

### Promoción

Aceptación temporal de dependencias registrada en
WEB-FIN-11-RIESGO-DEPENDENCIAS.md. El flujo manual
publish-validated-pages.yml solo se ejecuta en main, comprueba los
tres runs exactos, SHA y digest del artefacto, ancestry, lista cerrada
de cambios no funcionales y verificador ZIP. Publica únicamente dist;
sin recompilar. Permisos pages: write e id-token: write solo en el
job de despliegue. El smoke público comprueba todos los hashes,
HTTP 404 real, Range de los MP4 y una búsqueda Pagefind real.
La limpieza se realizará solo después del éxito del smoke y
preservando commits exclusivos mediante referencias de archivo.

## Acta de publicación — 16/12/2026

**Publicación verificada y consolidación de ramas completada.**
La condición de promoción indicada en las secciones históricas
anteriores quedó satisfecha en el alcance de esta entrega, con
aceptación temporal específica del riesgo moderado y los límites
de accesibilidad ya documentados.

| Elemento | Evidencia |
| --- | --- |
| Integración main | 94d581d → 573459d, fast-forward sin force |
| Configuración efectiva | GitHub Actions, workflow, HTTPS, built |
| Candidato funcional | 63a108a50c6623b3e82f78b3e9330d41995fa59c |
| Promoción | 49785237583, verify/deploy/smoke success |
| Deployment | 8598044762, ref main, SHA 573459d |
| Artefacto Pages | 16993645481 |
| Manifiesto de smoke | 16992103755 |
| Payload público | 312/312 hashes exactos |
| Pruebas públicas | 404 real, Range MP4, búsqueda y ficha FC_Escalado |
| Archivo persistente | Draft release web-2026-12-16, asset 890139827 |
| Recuperación | archive/pages-docsify-20261216 → 94d581d |

URL pública: <https://iagorobo24-hub.github.io/awesome-tia-portal/>

Archivo persistente: `awesome-tia-portal-web-2026-12-16.zip`,
3.045.167 bytes, digest verificado antes de subir y en metadata del
asset: `c15ee2bf2bb885de81db0f2a60da7b9ec4a99812d7c6e05f844996a4a05501a4`.
El borrador no publica una release a terceros. Tras expiración de
Actions, recuperar el ZIP de ese asset con autenticación de
mantenedor y verificarlo con el mismo script y digest antes de
autorizar una nueva promoción. No modificar el flujo para aceptar
artefactos no aprobados.

### Inventario de ramas archivadas

| Rama histórica eliminada | SHA de punta | Conservación |
| --- | --- | --- |
| experiment/astro7-security-20261215 | 9f3332a879e0cab387b6fb87825ba1a5f1c5eb68 | tag archive/astro7-security-20261215 |
| fix/local-links-ignore-node-modules-20261215 | 65771175ca6be1939713c3f292771b9826de5bc5 | tag archive/local-links-20261215 |
| web/fin-01-03-experience | e6e1b8892221f006ae5e8063f3a8959eb787ad1a | ancestro main |
| web/fin-04-05-library | a11ee5b559c2627e682bf13d2ef82037a42ee367 | ancestro main |
| web/fin-06-laboratory | e29536758d98951b776140fbe486852aa28dd371 | ancestro main |
| web/fin-07-08-academy | e0bdac087598c592f4d1c5b1cfcc664c736b4992 | ancestro main |
| web/fin-09-industrial-ai | 889220af87aee3f1df47d108e73c11ae9b5e6daf | tag archive/web-fin-09-industrial-ai |
| web/fin-10-seo | 2585bdb00bab748c29eef547cceb29f16f146642 | ancestro main |
| web/fin-11-audit | 573459d9c5a5759b10fb3ee3a117702741ee4956 | ancestro main |
| web/redesign-foundations | 4e0644a0de61b2f0ee43f8f48aa2dd583103a737 | ancestro main |

Se comprobó el inventario de PR antes de borrar, y la coincidencia
de puntas mediante leases de Git. La operación atómica borró
exactamente diez ramas; main y backup Docsify permanecen. La PR
externa #10 no forma parte de la consolidación. No se fusionaron
los cambios experimentales exclusivos. El tag web-2026-12-16 fija
el SHA funcional aprobado, independientemente de commits
documentales posteriores.

### Recuperación operativa

Si se detecta regresión crítica del sitio publicado, un mantenedor
puede cambiar Pages a legacy con source branch
archive/pages-docsify-20261216 y path /, después de verificar el SHA
94d581d6c89ef726286b4878623de35a576e6012. Conservar HTTPS y dominio
sin cambios, comprobar build y HTML Docsify. El retorno a Astro
requiere source workflow, verificación del ZIP exacto y promoción
manual aprobada. No se ejecutó rollback real porque el despliegue
y smoke resultaron correctos; la referencia y configuración anterior
sí se verificaron. No usar reset ni force-push sobre main.
