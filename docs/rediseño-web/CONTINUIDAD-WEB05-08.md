# Documento de continuidad — WEB05–08

## Estado actual alcanzado (fin de WEB04)

- Rama de trabajo: `web/redesign-foundations` (HEAD en `main`, sin push)
- Repositorio original sin modificaciones (working tree limpio en `main`)
- Prototipo Astro + Starlight en `prototipo-astro/` (build exitoso, 3 páginas)
- Documentación del rediseño en `docs/rediseño-web/`
- Todos los validadores del repositorio original pasan en verde

## Qué se debe hacer en WEB05–08

### WEB05 — Portal principal (inicio)

- Migrar la portada de Docsify a Astro + Starlight
- Reutilizar el prototipo de `src/pages/index.astro`
- Mantener el contenido de README.md y _coverpage.md

### WEB06 — Biblioteca y catálogo

- Migrar CATALOG.md y MATRIZ-TRAZABILIDAD.md al nuevo portal
- Implementar catálogo filtrable usando colecciones de contenido de Astro
- Crear páginas individuales por recurso desde `src/content/docs/`

### WEB07 — Aprender y herramientas

- Migrar `docs/rutas/` a `/aprender/rutas/`
- Migrar `tools/` y `snippets/` a `/herramientas/`
- Implementar buscador con Pagefind

### WEB08 — IA, validación y proyecto

- Migrar `ia-tia-portal/` a `/ia/`
- Migrar evidencias de validación a `/validacion/`
- Migrar CONTRIBUTING.md, STYLE.md, CHANGELOG.md a `/proyecto/`

## Estrategia de migración

1. No eliminar Docsify del repositorio (mantener `index.html` y archivos Markdown originales)
2. Construir el nuevo portal en paralelo bajo `prototipo-astro/` o como sitio separado
3. Una vez listo, configurar redirecciones 301 desde URLs antiguas de Docsify
4. Desplegar en GitHub Pages bajo `/awesome-tia-portal/`

## Archivos de referencia

- `docs/rediseño-web/WEB02-mapa-contenidos.md`: mapeo de URLs antiguas → nuevas
- `docs/rediseño-web/WEB03-ADR-arquitectura.md`: decisión arquitectónica y estrategia de rollback
- `docs/rediseño-web/WEB04-sistema-diseno.md`: tokens y componentes del design system
- `prototipo-astro/`: prototipo técnico funcional de Astro + Starlight

## Criterio de parada para WEB05–08

- Todas las 7 páginas del mapa de contenidos construidas
- Redirecciones 301 configuradas para todas las URLs antiguas
- Búsqueda Pagefind funcionando
- Modos claro y oscuro integrados
- Build estático exitoso sin errores
- Validadores del repositorio original siguen pasando
