# WEB03.4 — Decisión Arquitectónica (ADR)

## Título

Adoptar Astro + Starlight como motor del nuevo portal web de Awesome TIA Portal, reemplazando Docsify como motor de presentación (sin eliminar Docsify del repositorio).

## Estado

Propuesto (pendiente de aceptación del coordinador para WEB05–08)

## Contexto

El actual portal usa Docsify v4 con renderizado en cliente (CSR). Esto limita:

- Interactividad del catálogo (no se puede filtrar sin recargar).
- Componentes de herramientas de ingeniería ejecutados en el navegador.
- SEO y rendimiento (CSR con bundle de JS grande).
- Modos claro/oscuro y accesibilidad requieren CSS personalizado extensivo.

Se necesita una arquitectura de sitio estático que permita:

- Catálogo filtrable desde datos reales del frontmatter.
- Componentes interactivos (herramientas de ingeniería).
- Búsqueda rápida.
- Modos claro y oscuro.
- Despliegue en GitHub Pages bajo `/awesome-tia-portal/`.
- Migración progresiva desde los archivos Markdown existentes.

## Alternativas evaluadas

### Opción A: Docsify (mantener el statu quo)

- **Ventajas**: Ya funciona, cero migración, Markdown nativo.
- **Desventajas**: Renderizado en cliente, sin interactividad avanzada, SEO limitado, difícil de extender con componentes React.
- **Decisión**: No seleccionada para el nuevo portal, pero se mantiene en el repositorio.

### Opción B: MkDocs Material

- **Ventajas**: Generación estática, tema accesible, búsqueda integrada, Python.
- **Desventajas**: Menos flexible para componentes interactivos personalizados, no tiene "islands" de JS, ecosistema Python (no Node.js).
- **Decisión**: No seleccionada.

### Opción C: Astro + Starlight (seleccionada)

- **Ventajas**: Generación estática, islands de JS selectivo, colecciones de contenido con Zod, búsqueda Pagefind, modos claro/oscuro, excelente SEO y rendimiento, compatible con GitHub Pages.
- **Desventajas**: Nueva pila tecnológica (Node.js), complejidad de migración media, curva de aprendizaje de Astro.
- **Decisión**: Seleccionada.

## Decisión

Se adopta **Astro + Starlight** como motor del nuevo portal web. Se mantiene Docsify en el repositorio para la documentación original accesible desde GitHub, pero el portal publicado usará Astro + Starlight.

## Justificación

- **Catálogo interactivo**: Astro permite generar páginas desde colecciones de contenido y filtrar en cliente sin recarga.
- **Herramientas en navegador**: Los islands de Astro permiten componentes React interactivos solo donde se necesitan.
- **Rendimiento**: Astro envía cero JS por defecto; solo los componentes interactivos hidratan.
- **SEO**: Generación estática con HTML completo en cada página.
- **GitHub Pages**: `astro build` genera sitio estático desplegable en `gh-pages` con base path `/awesome-tia-portal/`.
- **Reutilización de Markdown**: Starlight lee archivos Markdown con frontmatter, compatible con el modelo actual.

## Costes

| Coste | Descripción |
|-------|-------------|
| Tiempo de migración | Estimado 2–4 semanas para WEB05–08 (portal principal) |
| Aprendizaje | Equipo debe aprender Astro + Starlight |
| Dependencias | Node.js, Astro, Starlight, Pagefind, TypeScript |
| Mantenimiento | Nuevo pipeline de build (Node.js en lugar de solo Markdown) |

## Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|--------------|---------|------------|
| Regresiones en contenido durante migración | Media | Alto | Mantener Docsify como fallback; validar cada página migrada |
| Enlaces rotos tras cambio de URL | Media | Alto | Redirecciones 301 + página 404 personalizada |
| Complejidad de Starlight para catálogo filtrable | Baja | Medio | Prototipo en WEB03.2 valida viabilidad |
| Dependencia de Node.js en CI | Baja | Medio | GitHub Actions soporta Node.js nativamente |

## Estrategia de migración

1. **WEB03.2**: Prototipo técnico de Astro + Starlight validando catálogo, búsqueda, rutas base, componentes.
2. **WEB05–08**: Construcción del portal principal página por página.
3. **WEB09–12**: Migración de centros de contenido técnico (fichas, validación, IA).
4. **WEB13–16**: Multimedia (nuevo GIF, vídeos).
5. **WEB17–20**: Herramientas de valor añadido.
6. **WEB21–24**: Estabilización, auditoría final, publicación.

## Estrategia de rollback

- El repositorio mantiene todos los archivos Markdown originales en sus ubicaciones actuales.
- Docsify sigue funcionando desde `index.html` si se necesita revertir.
- Las redirecciones 301 pueden eliminarse y el tráfico volver a Docsify.
- No se eliminan archivos originales durante la migración.

## Limitaciones

- No se construyen todas las páginas definitivas en WEB01–04 (solo prototipo).
- No se activa el despliegue público del nuevo sitio en esta fase.
- Se mantiene la web actual en producción hasta que el nuevo portal esté listo.
