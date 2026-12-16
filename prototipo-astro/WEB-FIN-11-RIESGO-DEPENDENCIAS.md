# WEB-FIN-11 · Riesgo residual de dependencias

Revisión de la evidencia de CI del 16/12/2026. La revisión inicial precedió a la decisión específica de aceptación
limitada registrada al final de este documento.

## Hallazgo confirmado

npm audit de la campaña 49748349502 detectó seis entradas moderadas,
cero altas y cero críticas. Son tres avisos raíz de css-what, propagados
a css-select, svgo, astro, @astrojs/mdx y @astrojs/starlight.

| Aviso | Efecto | Rango corregido |
| --- | --- | --- |
| [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4) | Delimitadores CSS y escape de ámbito | 8.1.0 |
| [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942) | Desbordamiento de pila al analizar selectores | 8.1.0 |
| [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff) | Desbordamiento de pila al serializar AST CSS | 8.1.0 |

Lock vigente: css-what 7.0.0, css-select 6.0.0, svgo 4.1.0,
Astro 7.5.1, Starlight 0.43.3. SVGO 4.1.0 declara css-what ^7.0.0
y css-select ^6.0.0. css-select 7 migra a ESM y cambia varias
dependencias principales; css-what 8 migra a ESM. No hay solución
compatible acreditada simplemente cambiando la versión del lock.

Fuentes de la comprobación de contratos: [SVGO v4.1.0](https://github.com/svg/svgo/blob/v4.1.0/package.json),
[css-select v7](https://github.com/fb55/css-select/blob/v7.0.0/package.json),
[css-what v8.1.0](https://github.com/fb55/css-what/releases/tag/v8.1.0),
[optimizador de Astro 7.5.1](https://github.com/withastro/astro/blob/astro%407.5.1/packages/astro/src/assets/svg/svgo.ts).

## Exposición y límites de la evidencia

Astro carga SVGO de forma diferida en el optimizador SVG. El repositorio
contiene seis SVG versionados, incluido el logo configurado en Starlight.
La web candidata es estática; no se ha identificado servidor que acepte
SVG, selectores o AST de usuarios para pasarlos al optimizador. El aviso
de dependencias empaquetadas del candidato 2202f47 no contiene css-what.
Esto apoya una exposición principalmente de construcción, **no prueba
ausencia de código vulnerable en todos los bundles ni de alcanzabilidad
en todo contexto**. No se ha ejecutado un exploit ni se afirma
explotabilidad pública.

La CI ejecuta npm ci y build con entradas versionadas y permisos
contents: read, sin publicación; checkout no persiste credenciales.
No debe añadirse optimización de SVG arbitrario en un job privilegiado,
servicio público o flujo de promoción. Las contribuciones externas se
revisan antes de integrar; evitar pull_request_target que ejecute código
de la PR con privilegios del repositorio. La promoción, cuando se
autorice, reutilizará el artefacto validado sin recompilar.

## Decisión pendiente de publicación

- Mantener el gate npm audit --audit-level=high y conservar el JSON.
- Revisar avisos y versiones antes de aprobar el SHA de publicación;
  cualquier nueva alta/crítica bloquea la promoción.
- No ejecutar npm audit fix --force, downgrades de Astro/Starlight ni
  overrides mayores sin una prueba separada de compatibilidad completa.
- Si no existe versión compatible, registrar decisión del mantenedor:
  aceptar temporalmente los tres avisos raíz con límites anteriores,
  fecha de revisión y responsable, o aplazar publicación.
- Reabrir al cambiar dependencias, modelo de compilación o entradas SVG.

Estado de la decisión inicial: pendiente hasta la autorización
registrada en la sección siguiente.

## Decisión de aceptación temporal — 16/12/2026

El mantenedor ha autorizado expresamente completar los pasos de
prepublicación, incluida la resolución o aceptación de estos avisos.
Tras confirmar nuevamente los contratos y versiones publicados,
se adopta por delegación una aceptación temporal **limitada a los
tres avisos raíz identificados**, no una exención general del gate.

SVGO v4.1.0, css-select v7.0.0, css-what v8.1.0 y Starlight 0.43.3
continúan siendo las últimas releases verificadas en sus repositorios.
No hay una combinación compatible acreditada para el lock vigente.
El candidato es estático, sin procesamiento de SVG arbitrario en
servidor, y la promoción no recompila. CI de contenido conserva
permisos de solo lectura y no persiste credenciales.

Responsable: mantenedor del repositorio. Revisión: **15/01/2027**
o inmediatamente si cambian las dependencias, entradas SVG, contexto
de ejecución o severidad. Cualquier aviso alto/crítico bloquea futuras
promociones; cualquier aviso raíz nuevo exige una decisión específica.
No usar overrides mayores ni forzar una degradación. Los seis avisos
moderados permanecen abiertos; no se declara que estén corregidos.

La promoción 49785237583 se completó el 16/12/2026 sobre el artefacto
exacto aprobado, sin recompilar en el job privilegiado. El riesgo
moderado sigue vigente hasta su revisión específica.
