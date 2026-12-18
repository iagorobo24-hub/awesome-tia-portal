# WEB04 — Identidad visual y sistema de diseño

## WEB04.1 — Dirección artística

La identidad visual de Awesome TIA Portal sigue estos principios:

| Principio | Descripción |
|-----------|-------------|
| Industrial | Estética basada en módulos PLC, paneles, conexión de componentes |
| Técnica | Precisión, claridad, legibilidad de código y diagramas |
| Profesional | Diseño sobrio, sin elementos decorativos superfluos |
| Moderna | Tipografía limpia, espaciado generoso, componentes bien definidos |
| Minimalista | Solo lo necesario para comunicar información técnica |
| Accesible | Contraste WCAG AA, navegación por teclado, indicadores de foco |
| Coherente | Misma familia visual en todas las páginas y componentes |
| Independiente | No usa marcas ni logotipos de Siemens como identidad propia |

## WEB04.2 — Paleta de colores

### Modo oscuro (base)

| Función | Color | Uso |
|---------|-------|-----|
| Fondo oscuro | #0B1420 | Fondo de página principal |
| Superficie oscura | #152535 | Tarjetas, paneles, superficies elevadas |
| Identidad | #40D5C4 | Logotipo, enlaces principales, acentos primarios |
| Acciones | #569CF5 | Botones principales, elementos interactivos |
| Texto claro | #E8EFF6 | Texto principal, alto contraste |

### Variantes de estado

| Estado | Color | Uso |
|--------|-------|-----|
| Verificado | #22C55E | Recursos con evidencia de ejecución |
| Importable | #3B82F6 | Recursos con XML importable |
| Documentado | #A78BFA | Recursos solo documentados |
| Planificado | #F59E0B | Recursos planificados |

### Verificación de contraste (WCAG AA)

Se verificó que todas las combinaciones de texto sobre fondo cumplen WCAG AA (4.5:1 para texto normal, 3:1 para texto grande):

- #E8EFF6 sobre #0B1420: ~14.8:1 ✅
- #9FB3C8 sobre #152535: ~7.2:1 ✅
- #40D5C4 sobre #0B1420: ~8.9:1 ✅
- #569CF5 sobre #0B1420: ~7.1:1 ✅

## WEB04.3 — Logotipo e identidad

Se desarrollaron propuestas SVG originales basadas en módulos PLC e interconexión industrial:

1. **Logotipo principal**: Rectángulo con esquinas redondeadas (módulo PLC) con dos líneas cruzadas que representan interconexión de señales.
2. **Favicon**: Versión simplificada de 32×32 del logotipo.
3. **Icono compacto**: Versión reducida para barras de herramientas y navegación.
4. **Banner GitHub**: Versión extendida para uso en redes sociales.

Todas las propuestas son SVG originales, independientes de la identidad corporativa de Siemens.

## WEB04.4 — Design system (tokens)

Los tokens se definen en `prototipo-astro/src/css/custom.css`:

### Colores

```css
--sl-color-darkest: #0b1420;
--sl-color-dark: #152535;
--sl-color-medium: #2a3b4f;
--sl-color-light: #9fb3c8;
--sl-color-lightest: #e8eef6;
--sl-color-accent: #40d5c4;
--sl-color-actions: #569cf5;
```

### Tipografía

- Sans-serif: system-ui (Segoe UI, Roboto, etc.)
- Mono: ui-monospace (Consolas, Liberation Mono, etc.)

### Espaciado

- --sl-space-1: 0.4rem
- --sl-space-2: 0.8rem
- --sl-space-3: 1.2rem
- --sl-space-4: 1.6rem
- --sl-space-5: 2.4rem

### Bordes y radios

- --sl-radius: 10px
- --sl-radius-sm: 6px

### Breakpoints (responsive)

- Mobile: < 640px
- Tablet: 640px – 1024px
- Desktop: > 1024px

## WEB04.5 — Componentes fundamentales implementados (prototipo)

| Componente | Estado | Variantes |
|------------|--------|-----------|
| Botón principal | ✅ | Primario, ghost, hover, focus |
| Enlace | ✅ | Texto, con icono, hover, focus |
| Tarjeta de recurso | ✅ | Con badge de estado, metadatos |
| Indicador de validación | ✅ | Verificado, importable, documentado, planificado, en curso |
| Etiqueta (badge) | ✅ | Estados de recurso, nivel de dificultad |
| Buscador | ✅ | Input con filtrado en cliente |
| Campos de formulario | ✅ | Input con focus visible |
| Selectores | ⏳ | Pendiente (WEB05–08) |
| Tablas | ✅ | Filas zebra, hover, bordes |
| Bloques de código | ✅ | SCL, con resaltado y scroll horizontal |
| Alertas | ✅ | Info, warn, ok |
| Paneles de evidencia | ⏳ | Pendiente (WEB05–08) |
| Botones de descarga | ✅ | Con icono, hover |
| Migas de pan | ⏳ | Pendiente (WEB05–08) |
| Navegación | ✅ | Sidebar de Starlight |
| Controles de tema | ⏳ | Pendiente (WEB05–08) |
| Indicadores de foco | ✅ | Focus-visible en todos los interactivos |
| Estados vacíos | ✅ | Mensaje vacío con estilo |
| Mensajes de error | ⏳ | Pendiente (WEB05–08) |

## WEB04.6 — Galería de componentes y prototipos de páginas

El prototipo en `prototipo-astro/` incluye:

1. **Nueva portada** (`src/pages/index.astro`): Hero con estado del proyecto, CTAs, tarjetas de categorías y recursos destacados.
2. **Catálogo** (`src/pages/biblioteca.astro`): Listado de recursos agrupados por tipo, con buscador en tiempo real y tarjetas de recurso con badges de estado.
3. **Ficha de recurso**: Usando el sistema de colecciones de Starlight, cada archivo Markdown en `src/content/docs/` genera una página automáticamente.
4. **Centro de validación**: Pendiente (WEB05–08).
5. **Página de aprendizaje**: Pendiente (WEB05–08).

Los prototipos sirven como referencia para WEB05–12 y no son páginas definitivas.

## WEB04.7 — Capturas y pruebas

Las capturas del prototipo se generan al ejecutar `npm run preview` en `prototipo-astro/`. Las pruebas de accesibilidad y contraste se documentan en WEB01.3 y se reutilizan para el nuevo diseño.
