# WEB02.4 — Nueva arquitectura de información

## Mapa de páginas (futuro portal)

| # | Página | URL (futuro) | Propósito | Audiencia | Estado actual | Futura ubicación |
|---|--------|--------------|-----------|-----------|---------------|------------------|
| 1 | Inicio | `/` | Portada con hero, estado del proyecto, CTAs principales | Todos | `index.html` (Docsify) | `/` |
| 2 | Biblioteca | `/biblioteca/` | Catálogo filtrable de todos los recursos (UDT, FB/FC, OB, HMI, plantillas) | Ingenieros PLC | `CATALOG.md` | `/biblioteca/` |
| 3 | Aprender | `/aprender/` | Rutas de aprendizaje (principiante, intermedio, avanzado) | Formación | `docs/rutas/` | `/aprender/rutas/` |
| 4 | Herramientas | `/herramientas/` | Utilidades de ingeniería: importador UDT, snippets SCL, conversores | Ingenieros | `tools/`, `snippets/` | `/herramientas/` |
| 5 | IA y automatización | `/ia/` | Guías, fichas de herramientas de terceros, conexión Openness/MCP | Desarrolladores IA | `ia-tia-portal/` | `/ia/` |
| 6 | Validación | `/validacion/` | Evidencias de compilación, importación y ejecución PLCSIM | Auditores, calidad | `MATRIZ-TRAZABILIDAD.md`, evidencias JSON | `/validacion/` |
| 7 | Proyecto | `/proyecto/` | Contribuir, estilo, changelog, seguridad, roadmap, acerca de | Colaboradores | `CONTRIBUTING.md`, `STYLE.md`, `CHANGELOG.md`, `SECURITY.md` | `/proyecto/` |

## Jerarquía de navegación

```text
Inicio (/)
  └── Biblioteca (/biblioteca/)
      ├── UDTs (/biblioteca/udt/)
      ├── FB / FC (/biblioteca/fb-fc/)
      ├── OB (/biblioteca/ob/)
      ├── HMI (/biblioteca/hmi/)
      └── Plantillas de proyecto (/biblioteca/plantillas/)
  └── Aprender (/aprender/)
      ├── Ruta principiante (/aprender/rutas/principiante/)
      ├── Ruta intermedio (/aprender/rutas/intermedio/)
      └── Ruta avanzado (/aprender/rutas/avanzado/)
  └── Herramientas (/herramientas/)
      ├── Importador UDT (/herramientas/importar-udt/)
      └── Snippets SCL (/herramientas/snippets/)
  └── IA y automatización (/ia/)
      ├── Guía de conexión V20 (/ia/conexion-v20/)
      ├── Tutoriales (/ia/tutoriales/)
      └── Herramientas de terceros (/ia/herramientas/)
  └── Validación (/validacion/)
      ├── Matriz de trazabilidad (/validacion/matriz/)
      └── Evidencias por recurso (/validacion/evidencias/)
  └── Proyecto (/proyecto/)
      ├── Contribuir (/proyecto/contribuir/)
      ├── Guía de estilo (/proyecto/estilo/)
      ├── Historial de cambios (/proyecto/changelog/)
      ├── Seguridad (/proyecto/seguridad/)
      └── Roadmap (/proyecto/roadmap/)
```

## Taxonomía

### Categorías (5, existentes)

1. Tipos de datos (UDT) — `tipos-de-datos/`
2. Bloques de función (FB / FC) — `bloques-de-funcion/`
3. Bloques de organización (OB) — `bloques-de-organizacion/`
4. HMI — `hmi/`
5. Plantillas de proyecto — `plantillas-de-proyecto/`

### Etiquetas (tags)

Reutilizar los `tags` del frontmatter: `motor`, `control`, `udt`, `valvula`, `alarma`, `analogica`, `escalado`, `fb`, `fc`, `faceplate`, `hmi`, `planta`, `pid`, `secuenciador`, etc.

### Estados (7, definidos en WEB02.1)

`planned`, `documented`, `imported`, `verified`, `wip`, más niveles de dificultad `basico`/`medio`/`avanzado`.

## Correspondencia de URLs (Docsify → nuevo portal)

Docsify usa rutas basadas en archivos Markdown con anclas `#/`. La estrategia de preservación de enlaces:

| URL antigua (Docsify) | URL nueva (Astro + Starlight) | Estrategia |
|-----------------------|-------------------------------|------------|
| `#/` | `/` | Redirección 301 |
| `#/README.md` | `/` | Redirección 301 |
| `#/CATALOG.md` | `/biblioteca/` | Redirección 301 |
| `#/MATRIZ-TRAZABILIDAD.md` | `/validacion/matriz/` | Redirección 301 |
| `#/bloques-de-funcion/fb-alarm-latch/` | `/biblioteca/fb-fc/fb-alarm-latch/` | Redirección 301 |
| `#/bloques-de-funcion/fc-escalado/` | `/biblioteca/fb-fc/fc-escalado/` | Redirección 301 |
| `#/tipos-de-datos/udt-motor/` | `/biblioteca/udt/udt-motor/` | Redirección 301 |
| `#/docs/rutas/` | `/aprender/rutas/` | Redirección 301 |
| `#/ia-tia-portal/` | `/ia/` | Redirección 301 |
| `#/docs/faq.md` | `/proyecto/faq/` | Redirección 301 |
| `#/docs/hoja-de-ruta.md` | `/proyecto/roadmap/` | Redirección 301 |
| `#/docs/calidad.md` | `/validacion/calidad/` | Redirección 301 |

## Estrategia de preservación de enlaces

1. **Redirecciones 301** en el nuevo sitio para cada URL antigua de Docsify.
2. **Alias de página** en Starlight para mantener rutas cortas compatibles.
3. **Página 404 personalizada** que sugiera la nueva ubicación del recurso.
4. El repositorio GitHub mantiene la documentación original en Markdown accesible directamente desde `github.com/iagorobo24-hub/awesome-tia-portal/tree/main/` (Docsify deja de ser el motor de presentación, pero los archivos .md siguen en el repo).

## Documentación original en GitHub

La documentación original del repositorio sigue siendo útil desde GitHub:

- Los archivos `.md` permanecen en sus ubicaciones actuales.
- `README.md` sigue siendo el punto de entrada en GitHub.
- Los enlaces internos entre carpetas del repositorio siguen funcionando en la vista web de GitHub.
- El rediseño del portal web no altera la estructura de archivos del repositorio.
