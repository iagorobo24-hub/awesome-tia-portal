# Portal web Astro

El portal es una vista de los recursos canónicos del repositorio. La
documentación, fuentes SCL, XML y evidencias originales permanecen en sus
carpetas de recurso. Los estados de validación industrial no se deducen de
las pruebas web.

## Desarrollo y comprobación

Requisitos: Node.js 24 recomendado (mínimo 22.23.4) y Python 3.12 en PATH.

Desde esta carpeta:

```bash
npm ci
npx playwright install chromium
npm run dev
```

Para comprobar un candidato estático, detener el servidor de desarrollo y
ejecutar:

```bash
npm run validate
```

El comando construye el portal y ejecuta el comprobador Astro, las pruebas
unitarias, las pruebas de diagramas y medios, las verificaciones HTML y de
descargas, Playwright, compatibilidad histórica y axe-core. En Linux puede ser necesario instalar las
dependencias de Chromium con `npx playwright install --with-deps chromium`.

El prebuild regenera fichas, imágenes derivadas, descargas, paquetes SCL,
manifiesto y diagramas. No editar esas copias ni versionar los resultados
de compilación, informes locales o dependencias instaladas. Los vídeos
documentales revisados y sus subtítulos sí son fuentes de publicación;
consulta [su mantenimiento](scripts/README-media.md).

El generador recorta la barra de título de dos capturas históricas con
rutas locales cuando se usan en la web. Usa Sharp 0.35.6 del lock de Astro
(instalación npm ci con dependencias opcionales), fija el blob original
y elimina metadatos de la copia. No se distribuye el JPEG original desde
el portal ni se altera la evidencia histórica de Git.

El manifiesto inventaría cada archivo publicado con tipo, origen relativo,
tamaño y SHA-256. Los arneses de prueba, las capturas y los CSV de ejemplo
no son bloques industriales de biblioteca. Los tres ZIP contienen sólo
fuentes SCL revisadas y metadatos de licencia. Las dos evidencias de
reimportación del 10/12/2026 omiten las rutas locales de `log` y
`environment.project` en la copia pública: `sourceHash` identifica los
bytes originales y `hash` identifica los publicados. No se alteran los
originales ni se elimina información del historial.

El flujo [de validación web](../.github/workflows/validate-web.yml) comprueba
el candidato sin publicar ni desplegar. Añade Lighthouse en ocho rutas,
audit npm con fallo ante severidad alta o crítica y comparación de dos
builds por SHA-256. Los informes y capturas se conservan como artefactos de
CI, no como fuentes. Los flujos de recursos y estilo Markdown son gates
independientes; un artefacto web no acredita por sí solo su aprobación. La salida para una futura
publicación es `dist/`, con base `/awesome-tia-portal/`. La publicación
y la sustitución de Docsify son operaciones independientes, posteriores a
la aceptación del candidato.

## Licencias de distribución

El candidato publica el LICENSE del proyecto, los avisos de los paquetes
de runtime y Expressive Code, los avisos de código empaquetado generados
por Vite y el inventario conservador de las fuentes preempaquetadas de
Pagefind 1.6.0. Los textos se derivan de los paquetes fijados por el lock y
de los archivos de origen con integridad verificada. La documentación de
procedencia está en [licenses](licenses/README.md). La prueba
`npm run test:licenses` impide que una actualización de Pagefind reutilice
los avisos de una versión anterior. Los avisos de paquetes de build no
implican que esos paquetes se distribuyan al navegador.

## Recuperación y contribución

Los cambios deben partir de los recursos canónicos y pasar los validadores;
consulta [CONTRIBUTING](../CONTRIBUTING.md) y [CHANGELOG](../CHANGELOG.md).
Para reproducir un candidato, usar su SHA y un checkout limpio con npm ci.
Si falla una actualización, conservar el lock revisado y comparar la rama
experimental antes de integrarla. La restauración de la web pública no se
ensaya aquí: la publicación actual usa Astro (Starlight) desplegado vía GitHub Actions.
