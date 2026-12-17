# Registro de auditoría — WEB01–04

## Hallazgos críticos

| ID | Hallazgo | Evidencia | Impacto | Corrección propuesta | Severidad |
|----|----------|-----------|---------|----------------------|-----------|
| C-01 | El GIF `empieza-aqui.gif` tiene una duración real de 1.075s, no 10.75s como indicaba el coordinador | Parsing binario del GIF: 129 bloques GCE, suma de delays = 1075ms | La documentación del repositorio menciona una duración incorrecta | Actualizar la documentación del README y de WEB01.4 con los datos reales | Alta |
| C-02 | Los UDT tienen XML escrito a mano, no exportado de TIA Portal | Frontmatter: `source: [xml-manual]`; README de udt-motor | No se puede afirmar que sea una exportación real de TIA; el comportamiento en ejecución no está probado | Mantener el estado como `imported`, no subir a `verified` sin prueba de ejecución | Alta |
| C-03 | `fc-escalado` tiene diferencia de hash entre el XML publicado y la evidencia del 21/10 | README de fc-escalado: "el hash del XML publicado (D6610D55…) no coincide con el exportedXmlSha256 de la evidencia del 21/10 (B1B0AAA4…)" | La evidencia antigua apunta a una copia diferente del XML | Ya documentado como diferencia conocida en la ficha; no requiere acción | Media |

## Hallazgos de prioridad alta

| ID | Hallazgo | Evidencia | Impacto | Corrección propuesta |
|----|----------|-----------|---------|----------------------|
| H-01 | 19 de 26 recursos son fichas de diseño sin código | Matriz de trazabilidad: 19 con `Sin código` en Fuente | No son importables; solo sirven como especificación | Documentado en hoja de ruta: cerrar fichas una a una con `.xml` + evidencia |
| H-02 | No hay ejecución de UDT en PLCSIM | README: "no se ha probado en ejecución" para los 5 UDT | Los UDT no tienen acreditación de comportamiento | Registrado como pendiente en WEB02.2 y hoja de ruta |
| H-03 | Compatibilidad V18/V19/S7-1200 no verificada | README de UDT: "V18 y V19 no comprobados" | No se puede afirmar compatibilidad con versiones anteriores | Mantener como declarada, no comprobada; documentar en WEB02.2 |

## Hallazgos de prioridad media

| ID | Hallazgo | Evidencia | Impacto | Corrección propuesta |
|----|----------|-----------|---------|----------------------|
| M-01 | El buscador de Docsify es limitado | index.html: docsify-search con depth 4 | Búsqueda básica, sin filtros avanzados | El prototipo Astro + Starlight incluye Pagefind (WEB03.2) |
| M-02 | No hay catálogo filtrable en el sitio actual | Docsify muestra tablas estáticas | El usuario no puede filtrar por estado, tipo o etiqueta | El prototipo Astro + Starlight incluye filtrado en cliente (WEB03.2) |
| M-03 | No hay modos claro/oscuro integrado | index.html usa solo tema dark.css de Docsify | Limitado para usuarios que prefieren modo claro | Astro + Starlight incluye modos claro/oscuro nativamente |

## Correcciones realizadas

| Corrección | Archivo | Estado |
|------------|---------|--------|
| Documentación de datos reales del GIF | WEB01.4, REGISTRO-AUDITORIA | Completado |
| Modelo canónico de frontmatter | docs/rediseño-web/WEB02-modelo-canonico.md | Completado |
| Mapa de contenidos y preservación URLs | docs/rediseño-web/WEB02-mapa-contenidos.md | Completado |
| ADR de arquitectura (Astro + Starlight) | docs/rediseño-web/WEB03-ADR-arquitectura.md | Completado |
| Sistema de diseño y tokens | docs/rediseño-web/WEB04-sistema-diseno.md | Completado |
| Prototipo técnico Astro + Starlight | prototipo-astro/ | Completado (build exitoso) |

## Riesgos pendientes

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--------------|---------|------------|
| Regresiones en contenido durante migración a Astro | Media | Alto | Mantener Docsify como fallback; validar cada página migrada |
| Enlaces rotos tras cambio de URL | Media | Alto | Redirecciones 301 + página 404 personalizada |
| Complejidad de Starlight para catálogo filtrable | Baja | Medio | Prototipo WEB03.2 valida viabilidad |
| Dependencia de Node.js en CI | Baja | Medio | GitHub Actions soporta Node.js nativamente |
