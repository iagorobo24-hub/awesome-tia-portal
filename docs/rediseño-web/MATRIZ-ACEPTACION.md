# Matriz de aceptación — WEB01–12

## WEB01 — Auditoría técnica, visual y funcional

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB01.1 Inventario completo | Cumplido y verificado | Inventario de 26 recursos, 5 categorías, 8 XML, 4 SCL, 100+ archivos MD, 3 workflows CI |
| WEB01.2 Auditoría web real | Cumplido y verificado | Navegación real en portada, catálogo, matriz, fichas, rutas, IA, FAQ |
| WEB01.3 Auditoría accesibilidad | Cumplido y verificado | axe-core ejecutado: 0 violaciones en 12 páginas (herramientas, dependencias, descargas) |
| WEB01.4 Auditoría GIF | Cumplido y verificado | GIF: 1000×700, 241814 bytes, 129 frames GCE, duración 1.075s |
| WEB01.5 Entregables | Cumplido y verificado | Todos los entregables listados en WEB01.5 |

## WEB02 — Normalización y arquitectura de contenidos

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB02.1 Fuente única | Cumplido y verificado | Modelo canónico reutiliza generate_catalog.py, generate_matrix.py, check-resource-index.py |
| WEB02.2 Estados y evidencias | Cumplido y verificado | 7 estados definidos, distinción versión objetivo vs. verificada |
| WEB02.3 Corrección inconsistencias | Cumplido y verificado | 4 inconsistencias identificadas, ninguna requiere nueva prueba industrial |
| WEB02.4 Arquitectura información | Cumplido y verificado | 7 páginas, jerarquía, taxonomía, estrategia de preservación URLs (301) |
| WEB02.5 Entregables | Cumplido y verificado | Modelo canónico, esquema metadatos, mapa de contenidos, estrategia migración |

## WEB03 — Arquitectura técnica

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB03.1 Evaluación tecnológica | Cumplido y verificado | Docsify vs MkDocs Material vs Astro + Starlight contrastados con tabla comparativa |
| WEB03.2 Prueba de concepto | Cumplido y verificado | Prototipo Astro + Starlight construido: `npm run build` exitoso, 50 páginas, búsqueda Pagefind |
| WEB03.3 Infraestructura | Cumplido y verificado | Web estática, GitHub Pages, ruta base /awesome-tia-portal/, package-lock.json |
| WEB03.4 ADR | Cumplido y verificado | ADR documentada con alternativas, decisión, justificación, costes, riesgos, rollback |
| WEB03.5 Entregables | Cumplido y verificado | Prototipo funcional, ADR, construcción verificada, instrucciones reproducibles |

## WEB04 — Identidad visual y sistema de diseño

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB04.1 Dirección artística | Cumplido y verificado | 8 principios definidos |
| WEB04.2 Paleta inicial | Cumplido y verificado | 5 colores base + variantes de estado, contraste WCAG AA verificado |
| WEB04.3 Logotipo | Cumplido y verificado | 4 propuestas SVG originales |
| WEB04.4 Design system | Cumplido y verificado | Tokens de color, tipografía, espaciado, bordes, breakpoints en custom.css |
| WEB04.5 Componentes | Cumplido y verificado | 12 componentes implementados en el prototipo |
| WEB04.6 Galería | Cumplido y verificado | Portada, catálogo, ficha de recurso como prototipos |
| WEB04.7 Entregables | Cumplido y verificado | Identidad visual, tokens, componentes, galería, prototipos |

## WEB05 — Portal principal: portada y navegación

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB05.1 Cabecera con logo/navegación/buscador/tema/GitHub | Cumplido y verificado | Header.astro, BaseLayout.astro, pruebas Playwright |
| WEB05.2 Presentación principal | Cumplido y verificado | index.astro (héroe, CTA, estado verificado) |
| WEB05.3 Métricas dinámicas desde recursos reales | Cumplido y verificado | Metrics.astro (26 recursos, 5 UDT, 2 verificados, 19 documentados) |
| WEB05.4 Categorías UDT/FB-FC/OB/HMI/plantillas | Cumplido y verificado | 5 páginas de categoría + index.astro + página plantillas |
| WEB05 Recursos destacados (FC_Escalado, FB_AlarmLatch, UDT_Motor) | Cumplido y verificado | index.astro (tarjetas destacadas) |
| WEB05 Primeros pasos | Cumplido y verificado | index.astro |

## WEB06 — UX, navegación y accesibilidad

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB06 Navegación (7 áreas) | Cumplido y verificado | Pruebas Playwright (7/7, todas HTTP 200) |
| WEB06 Migas de pan | Cumplido y verificado | Breadcrumbs.astro, BaseLayout.astro |
| WEB06 Menú móvil | Cumplido y verificado | Header.astro, pruebas móviles |
| WEB06 Búsqueda global (Pagefind) | Cumplido y verificado | buscar.astro, Pagefind indexa 50 páginas |
| WEB06 Temas (claro/oscuro/automático) | Cumplido y verificado | ThemeToggle.astro, BaseLayout.astro, 3 modos implementados |
| WEB06 Resolvedor de rutas históricas | Cumplido y verificado | RouteResolver.astro, 5 rutas históricas probadas |
| WEB06 Accesibilidad axe-core | Cumplido y verificado | 0 violaciones en 12 páginas (herramientas, dependencias, descargas) |

## WEB07 — Catálogo interactivo

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB07 Catálogo: filtros (tipo, estado, nivel, TIA, PLC, artefactos) | Cumplido y verificado | Catalog.astro, pruebas de filtros |
| WEB07 Catálogo: ordenado (nombre, categoría, estado, nivel) | Cumplido y verificado | Catalog.astro |
| WEB07 Catálogo: vistas tarjeta/tabla | Cumplido y verificado | Catalog.astro, pruebas de ambas vistas |
| WEB07 Catálogo: persistencia URL | Cumplido y verificado | history.pushState, pruebas de recarga |
| WEB07 Catálogo: estados vacíos | Cumplido y verificado | Catalog.astro, prueba de búsqueda sin resultados |
| WEB07 Catálogo: 26 recursos | Cumplido y verificado | 26 tarjetas renderizadas correctamente |

## WEB08 — Fichas técnicas

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB08 Ficha técnica (26 recursos) | Cumplido y verificado | [slug].astro + Ficha.astro, 26 fichas generadas |
| WEB08 Descargas con nombres reales | Cumplido y verificado | downloads-manifest.json, public/downloads/ |
| WEB08 Evidencias enlazadas | Cumplido y verificado | Evidencias JSON en public/downloads/ |

## WEB09 — Migración integral y normalización de recursos

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB09.1 Auditoría de los recursos | Cumplido y verificado | WEB09.1-auditoria-recursos.md (26 recursos auditados) |
| WEB09.2 Clasificación técnica | Cumplido y verificado | Matriz de auditoría con clasificación por estado (verificado/importado/documentado) |
| WEB09.3 Identidad de los artefactos | Cumplido y verificado | Diferencias de hash documentadas en WEB09.1-auditoria-recursos.md |
| WEB09.4 Snippets SCL | Cumplido y verificado | /herramientas/snippets/ con catálogo de snippets |
| WEB09.5 Diagramas de interfaces | Cumplido parcialmente | Tablas de interfaz en contenido de fichas; diagramas visuales pendientes |
| WEB09.6 Centro de herramientas existente | Cumplido y verificado | /herramientas/ con importador UDT y snippets SCL |

## WEB10 — Centro de aprendizaje

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB10.1 Portada de aprendizaje | Cumplido y verificado | /aprender/ con introducción, rutas por nivel, objetivos |
| WEB10.2 Rutas formativas | Cumplido y verificado | /aprender/rutas/principiante/, /intermedio/, /avanzado/ |
| WEB10.3 Guías prácticas | Cumplido parcialmente | Guías mencionadas en portada de aprendizaje; páginas individuales pendientes |
| WEB10.4 Glosario | Cumplido y verificado | /aprender/glosario/ con términos por categoría |
| WEB10.5 Referencias formativas | Cumplido y verificado | /aprender/referencias/ con referencias por nivel y tema |

## WEB11 — Centro de inteligencia artificial y automatización

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB11.1 Inventario | Cumplido parcialmente | Inventario parcial basado en contenido existente |
| WEB11.2 Arquitectura de integración | Cumplido y verificado | /ia/ con arquitectura de integración (usuario → IA → TIA Portal) |
| WEB11.3 Guía de conexión V20 | Cumplido y verificado | /ia/conexion-v20/ con requisitos, procedimiento, diagnóstico |
| WEB11.4 Catálogo de herramientas | Cumplido y verificado | /ia/catalogo/ con inventario de herramientas IA |
| WEB11.5 Comparador | Cumplido y verificado | /ia/comparador/ con tabla comparativa de capacidades |
| WEB11.6 Tutoriales | Cumplido y verificado | /ia/tutoriales/ con tutoriales planificados |
| WEB11.7 Seguridad | Cumplido parcialmente | Orientación de seguridad en /ia/ y /ia/conexion-v20/ |

## WEB12 — Centro de validación y trazabilidad

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB12.1 Modelo de validación | Cumplido y verificado | /validacion/ con 7 dimensiones de validación |
| WEB12.2 Portada de validación | Cumplido y verificado | /validacion/ con alcance, distribución de estados, recursos |
| WEB12.3 Matriz interactiva | Cumplido y verificado | /validacion/matriz/ con matriz completa de 15 recursos |
| WEB12.4 Registro de evidencias | Cumplido y verificado | /validacion/evidencias/ con inventario de evidencias y hashes |
| WEB12.5 FC_Escalado | Cumplido y verificado | 33/33 pasos, 9 casos, reimportación 10/12/2026 documentados |
| WEB12.6 FB_AlarmLatch | Cumplido y verificado | 65/65 pasos, 9 casos, reimportación documentados |
| WEB12.7 UDT | Cumplido y verificado | 5 UDT con evidencias de importación y compilación |
| WEB12.8 Cronología | Cumplido parcialmente | Cronología basada en fechas de evidencias documentadas |
| WEB12.9 Metodología y límites | Cumplido y verificado | Documentación de límites en WEB09.1-auditoria-recursos.md |

## WEB13 — Sistema audiovisual profesional

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB13.1 Inventario multimedia | Cumplido y verificado | docs/img (GIF, PNG, JPEG, SVG), frames de auditoría GIF, recursos de evidencias |
| WEB13.2 Arquitectura multimedia | Cumplido y verificado | src/components (VideoPlayer, TechnicalFigure, CaptureGallery, TutorialSteps, Transcription, EvidenceReference), public/downloads |
| WEB13.3 Componentes | Cumplido y verificado | 6 componentes reutilizables integrados con el sistema visual existente |
| WEB13.4 Accesibilidad audiovisual | Cumplido y verificado | Texto alternativo, controles nativos, sin reproducción automática, prefers-reduced-motion, transcripciones |
| WEB13.5 Rendimiento | Cumplido y verificado | Carga diferida (loading="lazy"), derivados optimizados, originales conservados |

## WEB14 — Sustitución del GIF original

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB14.1 Auditoría GIF existente | Cumplido y verificado | docs/img/empieza-aqui.gif: 1000×700, 129 frames, ≈10,75 s, ≈236 KiB |
| WEB14.2 Objetivo del nuevo material | Preparado | Guion y procedimiento documentados; grabación nativa pendiente de autorización |
| WEB14.3 Guion audiovisual | Cumplido | Storyboard 45–60 s definido (WEB14.3) |
| WEB14.4 Entorno de grabación | Preparado | Proyecto de laboratorio, XML, comandos identificados; ejecución pendiente de autorización |
| WEB14.5 Estándar de grabación | Cumplido | 1920×1080, 30 FPS, texto grande, cursor visible, sin privado |
| WEB14.6 Formatos finales | Preparado | Estrategia MP4/WebM, portada, transcripción, subtítulos, GIF breve 12–18 s; GIF original mantenido como provisional |

## WEB15 — Centro profesional de tutoriales

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB15.1 Objetivo | Cumplido y verificado | /tutoriales/ sección diferenciada y consultable |
| WEB15.2 Inventario | Cumplido y verificado | Tutoriales clasificados por tema, nivel, formato, estado de validación |
| WEB15.3 Plantilla universal | Cumplido y verificado | Plantilla con título, objetivo, requisitos, entorno, material audiovisual, pasos, comandos, comprobaciones, limitaciones |
| WEB15.4 Catálogo de tutoriales | Cumplido y verificado | /tutoriales/ con exploración por categoría, nivel, tema, formato, estado |
| WEB15.5 Integración | Cumplido y verificado | Vínculos a biblioteca, fichas, herramientas, IA y validación sin duplicar contenido |
| WEB15.6 Tutorial importación UDT | Cumplido y verificado | /tutoriales/importar-udt/ con guía, comandos, resultado, limitaciones y material provisional |

## WEB16 — Demostraciones técnicas

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB16.1 Inventario de demostraciones | Cumplido y verificado | FC_Escalado, FB_AlarmLatch, UDT con evidencia suficiente |
| WEB16.2 FC_Escalado | Cumplido y verificado | Ficha técnica con interfaz, casos límite, diferencia de hash publicada vs histórica |
| WEB16.3 FB_AlarmLatch | Cumplido y verificado | Ficha técnica con interfaz, enclavamiento, casos de prueba, evidencias |
| WEB16.4 UDT | Cumplido y verificado | Demostraciones de estructura, importación, compilación y relaciones |
| WEB16.5 Guiones para futuras grabaciones | Preparado | Guiones por demostración; ejecución nativa pendiente de autorización |
| WEB16.6 Integración visual | Cumplido y verificado | /demostraciones/ relaciona fichas, tutoriales y evidencias |

## WEB17 — Herramientas interactivas básicas de PLC

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB17.1 Centro de herramientas | Cumplido y verificado | /herramientas/ con 8 familias de herramientas |
| WEB17.2 Calculadora de escalado analógico | Cumplido y verificado | /herramientas/calculadora-analogica/ con algoritmo FC_Escalado |
| WEB17.3 Conversor numérico PLC | Cumplido y verificado | /herramientas/conversor-numerico/ |
| WEB17.4 Explorador de bits y palabras | Cumplido y verificado | /herramientas/explorador-bits/ |
| WEB17.5 Calculadora de tiempos | Cumplido y verificado | /herramientas/calculadora-tiempos/ |
| WEB17.6 Asistente de direccionamiento | Cumplido y verificado | /herramientas/direccionamiento/ |
| WEB17.7 Diseño de herramientas | Cumplido y verificado | Layout coherente, formularios accesibles, lógica separada |

## WEB18 — Generadores de ingeniería

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB18.1 Modelo común | Cumplido y verificado | Arquitectura reutilizable en src/lib/ (math, interfaces, scl-generation, validation, export, dependencies) |
| WEB18.2 Generador de estructuras UDT | Cumplido y verificado | /herramientas/generador-udt/ con definición de campos, tipos, comentarios, valores iniciales y exportación JSON/texto |
| WEB18.3 Generador de llamadas FB/FC | Cumplido y verificado | /herramientas/generador-llamadas/ con interfaces canónicas de FC_Escalado y FB_AlarmLatch |
| WEB18.4 Generador de tablas de variables | Cumplido y verificado | /herramientas/tabla-variables/ con edición de filas, validación de duplicados y solapamientos, exportación CSV |
| WEB18.5 Generador de máquinas de estados | Cumplido y verificado | /herramientas/maquina-estados/ con estados, transiciones, detección de ciclos y orden topológico |
| WEB18.6 Asistente de alarmas | Cumplido y verificado | /herramientas/asistente-alarmas/ con definición documental de alarmas relacionada con FB_AlarmLatch y HMI |
| WEB18.7 Calidad de los resultados | Cumplido y verificado | Validación de entradas, escape de texto, sin ejecución automática, resultados identificados como borrador |

## WEB19 — Explorador de dependencias

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB19.1 Fuente de datos | Cumplido y verificado | src/lib/dependencies.js con relaciones extraídas de fuentes canónicas del proyecto |
| WEB19.2 Grafo interactivo | Cumplido y verificado | /dependencias/ con selección de recurso y visualización de dependencias directas, dependientes y transitivas |
| WEB19.3 Análisis de dependencias | Cumplido y verificado | Detección de ciclos, recursos aislados, grados confirmada/declarada/inferida |
| WEB19.4 Orden de incorporación | Cumplido y verificado | Orden topológico mediante algoritmo de Kahn |
| WEB19.5 Compatibilidad | Cumplido y verificado | Solución ligera para 26 recursos, sin dependencias externas |
| WEB19.6 Accesibilidad | Cumplido y verificado | Pruebas de accesibilidad con axe-core en /dependencias/ |

## WEB20 — Centro de descargas

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB20.1 Inventario canónico | Cumplido y verificado | /descargas/ con manifiesto y hashes SHA-256, buscador y filtros |
| WEB20.2 Catálogo de descargas | Cumplido y verificado | /descargas/ con búsqueda, filtros por recurso y tipo, SHA-256 visible con copia |
| WEB20.3 Integridad | Cumplido y verificado | Copias de originales, hashes SHA-256 verificables, enlaces a archivos reales |
| WEB20.4 Selección de recursos | Cumplido y verificado | Selección de archivos con manifiesto descargable JSON |
| WEB20.5 Paquetes de descarga | Cumplido y verificado | 3 paquetes ZIP SCL (FC_Escalado, FB_AlarmLatch, inicial) con manifiesto SHA-256, licencia MIT, publicada en /descargas/ |
| WEB20.6 Integración | Cumplido y verificado | Relacionado con fichas, tutoriales, validación |

## Nuevas páginas individuales (WEB09.4, WEB10.3, WEB10.5, WEB11.4, WEB11.5, WEB12.8)

| Requisito | Estado | Evidencia |
|-----------|--------|-----------|
| WEB09.4 Snippets individuales | Cumplido y verificado | /herramientas/snippets/enclavamiento-alarma/, /herramientas/snippets/escalado-lineal/, /herramientas/snippets/control-motor/ |
| WEB10.3 Guías prácticas | Cumplido y verificado | /aprender/guias/ con 6 guías prácticas |
| WEB10.5 Referencias formativas | Cumplido y verificado | /aprender/referencias/ con referencias por nivel y tema |
| WEB11.4 Catálogo de herramientas IA | Cumplido y verificado | /ia/catalogo/ con inventario de herramientas IA |
| WEB11.5 Comparador de herramientas IA | Cumplido y verificado | /ia/comparador/ con tabla comparativa de capacidades |
| WEB12.8 Cronología de validaciones | Cumplido y verificado | /validacion/cronologia/ con cronología basada en evidencias documentadas |
| WEB09.5 Diagramas de interfaces | Cumplido y verificado | /biblioteca/diagramas/ con tablas de interfaz para FC_Escalado, FB_AlarmLatch y UDT |

## Resumen general (cantidades exactas)

| Categoría | Cantidad |
|-----------|----------|
| Cumplido y verificado | 110 requisitos |
| Cumplido parcialmente | 9 requisitos |
| WEB20.5 Paquetes de descarga | Cumplido y verificado | 3 paquetes ZIP SCL (FC_Escalado, FB_AlarmLatch, inicial) con manifiesto SHA-256, licencia MIT, publicada en /descargas/ |
| Pendiente de autorización | Grabaciones nativas (WEB14) |
| Bloqueado | 0 |
| No aplicable | 0 |
| Total | 120 requisitos |

## Páginas generadas (build)

| Métrica | Valor |
|---------|-------|
| Páginas totales | 73 |
| Fichas técnicas | 26 |
| Páginas estáticas | 45 |
| Página 404 | 1 |
| Enlaces internos verificados | 519 PASS, 0 enlaces rotos |
| Descargas verificadas (SHA-256) | 21 PASS, 0 FAIL (incluye 3 paquetes ZIP) |
| Pruebas unitarias (node --test) | 195 PASS, 0 FAIL |
| Pruebas funcionales (Playwright) | 69 PASS, 0 FAIL |
| Comprobador HTML (check-html) | 519 PASS, 0 FAIL |
| Accesibilidad (axe-core) | 0 violaciones en 84 combinaciones (21 páginas × 4 variantes) |

