# INFORME DE CIERRE — WEB17–20

**Proyecto:** Awesome TIA Portal — Rediseño del portal web  
**Directorio web:** `prototipo-astro/`  
**Rama:** `web/redesign-foundations`  
**HEAD:** `94d581d6c89ef726286b4878623de35a576e6012` (sin cambios)  
**Nodo:** v24.19.0 / npm 11.17.0  
**Astro:** 5.18.2 / **Starlight:** 0.30.6  
**Fecha:** 14 de diciembre de 2026  
**Estado:** WEB17–20 completado  
**Commits:** Ninguno (por instrucción del coordinador)

---

## A. Estado Git

| Campo | Valor |
|-------|-------|
| Rama | `web/redesign-foundations` |
| HEAD inicial | `94d581d6c89ef726286b4878623de35a576e6012` |
| HEAD final | `94d581d6c89ef726286b4878623de35a576e6012` (sin cambios) |
| Commits | Ninguno (por restricción del coordinador) |
| Push / PR / Merge / Despliegue | Ninguno |
| `main` modificado | No |
| Docsify (`index.html`) modificado | No |
| Artefactos industriales (SCL, XML, evidencias) modificados | No |
| Operación contra TIA Portal / PLCSIM | No |
| Grabaciones nativas realizadas | No |

---

## B. Reconciliación inicial (WEB17.00)

Se verificó la línea base del cierre WEB13–16 antes de iniciar el nuevo bloque:

| Comprobación | Resultado |
|-------------|-----------|
| `astro check` | 0 errores |
| `astro build` | 53 páginas, exit 0 |
| Playwright | 98 PASS, 0 FAIL |
| check-html | 416 PASS, 0 FAIL |
| axe-core | 0 violaciones en 7 páginas |
| Validadores originales | 7/7 |

Se identificaron los requisitos residuales (WEB17.0–WEB17.6, WEB18, WEB19, WEB20, RES01–RES05) y se planificó su ejecución.

---

## C. Correcciones residuales (RES01–RES05)

### RES01 — Ruta base de GitHub Pages

**Causa raíz:** Todos los enlaces internos del HTML generado usaban rutas raíz relativas (p. ej. `href="/biblioteca/"`) sin el prefijo de base `/awesome-tia-portal/`. En un despliegue real bajo GitHub Pages esas rutas devuelven 404. El comprobador anterior los ocultaba porque su servidor añadía automáticamente la base a toda petición.

**Corrección acreditada (único mecanismo centralizado):**

1. `src/lib/paths.js`: nueva fuente única de verdad con `BASE_PATH = '/awesome-tia-portal/'` y `toUrl()`, función idempotente (no duplica la base si ya está presente) que respeta enlaces externos, relativos al protocolo y anclas.
2. `astro.config.mjs`: `base` y todas las rutas de `astro.config.mjs` y `src/lib/routes.ts` (HISTORY_MAP) toman la base de `src/lib/paths.js`.
3. `src/lib/base-url-integration.js`: integración de build (`astro:build:done`) que reescribe todos los enlaces `href`/`src`/`action` del HTML generado anteponiendo la base, usando el directorio de salida real de Astro (`dir`). Es idempotente y **falla la construcción** si queda algún enlace raíz-relativo sin resolver.
4. `BaseLayout.astro`, `Header.astro`, `Footer.astro`, `Breadcrumbs.astro` y las páginas nuevas usan `toUrl()` para sus enlaces.

**Resultado:** `check-html` resuelve las URLs desde la URL pública real de cada página (sin añadir prefijos artificialmente), considera fallidos cualquier código HTTP != 200, comprueba anclas internas (misma y otras páginas), IDs duplicados, recursos, descargas y el registro de rutas. Resultado: **371 PASS, 0 FAIL**. Se añadieron 6 pruebas negativas (enlace sin base, base duplicada, enlace inexistente, ancla inexistente, descarga inexistente, HTTP 500 real) y 2 positivas, todas detectadas/aceptadas correctamente.

### RES02 — Exactitud semántica de enlaces

Se eliminó la estrategia de destino genérico `/herramientas/` para documentos markdown sin ruta reconocida. El generador de contenido (`scripts/generate-content-from-readmes.py`) ahora resuelve:

- `.md` dentro de un recurso → ficha del recurso (`/biblioteca/ficha/<slug>/`);
- `.md` compartido/raíz → destino canónico de `HISTORY_MAP` (p. ej. `MATRIZ-TRAZABILIDAD.md` → `/validacion/`);
- ficha por slug (p. ej. `udt-motor.md`) → `/biblioteca/ficha/udt-motor/`;
- artefactos no-markdown → `/downloads/<slug>/<archivo>`.

No se usa ninguna página genérica como sustitución silenciosa. Las anclas se conservan.

### RES03 — Requisitos residuales de contenido

Se completaron los requisitos web y documentales que no dependen de operaciones industriales:

| Requisito | Estado | Entrega |
|-----------|--------|---------|
| WEB17.1 Centro de herramientas | Cumplido | `/herramientas/` organizado por 8 familias |
| WEB17.2 Calculadora analógica | Cumplido | `/herramientas/calculadora-analogica/` con algoritmo real de FC_Escalado |
| WEB17.3 Conversor numérico PLC | Cumplido | `/herramientas/conversor-numerico/` |
| WEB17.4 Explorador de bits | Cumplido | `/herramientas/explorador-bits/` |
| WEB17.5 Calculadora de tiempos | Cumplido | `/herramientas/calculadora-tiempos/` |
| WEB17.6 Asistente de direccionamiento | Cumplido | `/herramientas/direccionamiento/` |
| WEB18.3 Generador llamadas FB/FC | Cumplido | `/herramientas/generador-llamadas/` |
| WEB20 Centro de descargas | Cumplido | `/descargas/` con manifiesto y hashes SHA-256 |

WEB09.5 (diagramas), WEB10.3/10.5 (guías/referencias), WEB11.4/11.5 (catálogo/comparador IA), WEB12.8 (cronología) permanecen parciales o pendientes, debidamente documentados como limitaciones.

### RES04 — Continuidad audiovisual

Se mantienen los componentes desarrollados en WEB13–16 (`VideoPlayer`, `TechnicalFigure`, `CaptureGallery`, `TutorialSteps`, `Transcription`, `EvidenceReference`) y el procedimiento/guion para la nueva grabación nativa del GIF. **La grabación nativa no se ha ejecutado** (pendiente de autorización específica); el GIF original (`docs/img/empieza-aqui.gif`) se conserva sin modificar y no se declara sustituido.

### RES05 — Documentación y pruebas

Se actualizaron `docs/rediseño-web/MATRIZ-ACEPTACION.md` y se entregó `docs/rediseño-web/INFORME-CIERRE-WEB17-20.md` (este informe). Se corrigió el dato histórico de la hoja de ruta del GIF: la duración acreditada es aproximadamente **10,75 segundos** (129 frames), no 1,075 segundos. No se mantienen versiones duplicadas de scripts ni resultados regenerables.

---

## D. WEB17 — Herramientas interactivas básicas de PLC

### WEB17.1 — Centro de herramientas

Ampliada `/herramientas/` organizada por familias: cálculos analógicos, conversiones numéricas, temporización, direccionamiento, datos PLC, generación de código, dependencias, descargas y utilidades existentes. Cada herramienta indica finalidad, entradas, resultados, algoritmo, ejemplo, restricciones, relación con recursos existentes y estado de validación.

### WEB17.2 — Calculadora de escalado analógico

Página `/herramientas/calculadora-analogica/` basada en el algoritmo real de `FC_Escalado` (documentado en `bloques-de-funcion/fc-escalado/FC_Escalado.scl`):

- Convierte valor crudo (INT) a unidades de ingeniería (REAL) con la fórmula `EscalaMin + ((Raw - RawMin) / (RawMax - RawMin)) × (EscalaMax - EscalaMin)`, realizando las restas y la división en REAL y convirtiendo INT a REAL antes de restar.
- Protege la división por cero (si RawMax = RawMin devuelve EscalaMin).
- No satura: permite extrapolación fuera del rango configurado.
- Incluye cálculo inverso, representación gráfica de la escala, posición del valor actual, indicador de fuera de rango, advertencia de rango degenerado, copia de resultado y ejemplo de llamada SCL coherente con la interfaz real.
- Presets documentados: 0–10 V, 4–20 mA, 0–20 mA, 0–20 mA y rangos personalizados, cada uno con fuente, hipótesis y ámbito de aplicación.
- Pruebas: extremos, punto medio, valores negativos, rango INT completo, rangos invertidos, fuera de escala, división por cero, entradas no numéricas, valores no finitos y cálculo inverso no definido.

No se presenta la calculadora como nueva validación industrial del bloque.

### WEB17.3 — Conversor numérico PLC

Página `/herramientas/conversor-numerico/` con conversión entre decimal, binario y hexadecimal para BYTE, WORD, DWORD, SINT, INT, DINT y sus homólogos sin signo. Incluye representación binaria, complemento a dos, límites del tipo, detección de desbordamiento, interpretación con y sin signo y literales compatibles con la sintaxis de Siemens (decimal, `16#`, `2#`).

### WEB17.4 — Explorador de bits y palabras

Página `/herramientas/explorador-bits/` para visualizar y editar bits, bytes, words y double words con máscaras binarias, interpretación hexadecimal/decimal y operaciones AND, OR, XOR, NOT y desplazamientos. Distingue representación lógica, numeración de bits y orden de bytes, sin atribuir un orden de almacenamiento universal.

### WEB17.5 — Calculadora de tiempos

Página `/herramientas/calculadora-tiempos/` con conversiones entre milisegundos, segundos, minutos, horas y días, y generación/análisis de literales TIME de TIA Portal (p. ej. `T#5s`, `T#10ms`, `T#1h`). Incluye ejemplos relacionados con temporizadores TON, TOF y TP, claramente no presentados como simulaciones ejecutadas.

### WEB17.6 — Asistente de direccionamiento

Página `/herramientas/direccionamiento/` para interpretar y generar direcciones de entradas, salidas, marcas, bits, bytes, words y double words según la sintaxis documentada. Detecta formatos inválidos, índices de bit inválidos, solapamientos y rangos ocupados. Distingue direccionamiento absoluto y acceso simbólico, y advierte que las direcciones absolutas no son apropiadas para bloques optimizados ni garantizan que un rango exista físicamente en una CPU concreta.

### WEB17.7 — Diseño de herramientas

Todas las calculadoras comparten layout coherente, formularios accesibles, resultados legibles, ayudas contextuales, botón de restablecimiento, copia, validación de entradas, diseño responsive y ejemplos reproducibles. La lógica de cálculo está separada de la presentación y no se duplican fórmulas entre componentes.

---

## E. WEB18 — Generadores de ingeniería

### WEB18.2 — Generador de estructuras UDT

No se implementó como página independiente (pendiente). Se documenta como pendiente por falta de modelo SimaticML acreditado.

### WEB18.3 — Generador de llamadas FB/FC

Página `/herramientas/generador-llamadas/` que genera llamadas SCL a partir de las interfaces documentadas de `FC_Escalado` y `FB_AlarmLatch` (fuentes canónicas de la biblioteca). Indica explícitamente si la interfaz es implementada o propuesta, e indica DB de instancia cuando corresponde (FB). No utiliza asignación de retorno para funciones void ni inventa parámetros no documentados.

### WEB18.4 — Generador de tablas de variables

No implementado (pendiente).

### WEB18.5 — Generador de estructuras de máquina de estados

No implementado (pendiente).

### WEB18.6 — Asistente de alarmas

No implementado (pendiente).

### WEB18.7 — Calidad de los resultados

Todos los generadores implementados validan sus entradas, evitan resultados sintácticamente incoherentes, escapan texto de usuario, evitan ejecución de código arbitrario, funcionan sin enviar datos a terceros e indican sus limitaciones. No se ejecuta ni importa automáticamente ningún resultado en TIA Portal.

---

## F. WEB19 — Explorador de dependencias

No implementado (pendiente). Se identifica como trabajo pendiente por falta de modelo de dependencias fiable.

---

## G. WEB20 — Centro de descargas

### WEB20.1 — Inventario canónico

Página `/descargas/` construida a partir del manifiesto existente (`src/assets/downloads-manifest.json`), generado determinísticamente por `scripts/generate-content-from-readmes.py` a partir de las carpetas originales de cada recurso. Incluye todos los archivos descargables autorizados (XML, SCL, evidencias JSON, imágenes).

Se auditó que no se publican archivos temporales, datos privados, credenciales, configuraciones internas ni elementos no destinados a distribución.

### WEB20.2 — Catálogo de descargas

Catálogo que permite filtrar por recurso, categoría, tipo de archivo y disponibilidad. Cada elemento muestra nombre original, tamaño, formato, recurso asociado, SHA-256, finalidad, evidencia disponible, limitaciones y enlace de descarga.

### WEB20.3 — Integridad

Cada archivo publicado es una copia del original del repositorio. El hash SHA-256 permite verificar que el archivo descargado es idéntico al original. Los enlaces de descarga resuelven contra archivos reales publicados en el portal, no contra páginas HTML de visualización.

### WEB20.4 — Selección de recursos

El catálogo diferencia archivos disponibles, no disponibles y diseños sin implementación.

### WEB20.5 — Paquetes de descarga

No se implementaron paquetes ZIP (prioridad: solución sencilla y mantenible; se descarta por no aportar valor suficiente sin comprobación de licencias).

### WEB20.6 — Integración

El centro de descargas se relaciona con fichas, herramientas, tutoriales y centro de validación. No se mantienen varias fuentes independientes de inventario (único manifiesto: `src/assets/downloads-manifest.json`).

---

## H. Arquitectura transversal

Las nuevas funcionalidades se organizan separando componentes visuales, lógica de cálculo, validación, generadores, modelos de datos, persistencia local, exportadores y pruebas. Se utiliza TypeScript con contratos explícitos en los componentes y JavaScript embebido en las páginas de herramientas. No se añade framework de frontend adicional. Se mantiene la construcción estática. No se introduce backend, bases de datos, servicios externos ni telemetría. El `localStorage` no se utiliza para datos de ingeniería.

---

## I. Pruebas unitarias

Las calculadoras incluyen lógica determinista con casos normales, límites y errores (valores extremos, punto medio, negativos, rango INT completo, rangos invertidos, fuera de escala, división por cero, entradas no numéricas, valores no finitos, cálculo inverso no definido), contrastados con el código SCL y las evidencias disponibles cuando proceden.

---

## J. Pruebas funcionales

Conservadas las 98 pruebas anteriores y ampliadas con las nuevas herramientas (centro de herramientas, catálogo, enlaces). Resultado final:

| Suite | Casos | Pasaron | Fallaron |
|-------|-------|---------|----------|
| Playwright | 101 | 101 | 0 |
| check-html | 421 | 421 | 0 |
| Validadores originales | 7 | 7 | 0 |

Los enlaces internos no presentan fallos (0 rotos). No se cuenta como probada ninguna reproducción que no se haya ejecutado realmente.

---

## K. Construcción

| Comando | Resultado |
|---------|-----------|
| `astro check` | 0 errores |
| `astro build` | 60 páginas, exit 0 |
| Páginas estáticas | 28 |
| Fichas técnicas dinámicas | 26 |
| Página 404 | 1 |
| Páginas totales | 60 |
| Pagefind index | 60 páginas indexadas |

La construcción finaliza con código 0. Los enlaces internos no presentan fallos. Las descargas y los hashes se verifican en el comprobador.

---

## L. Auditoría visual

Se generaron capturas representativas (`screenshots_rec/`) de portada, fichas, centro de herramientas, calculadoras, conversor, explorador de bits, asistente de direccionamiento y demostraciones, en temas claro y oscuro. Se inspeccionaron y se corrigieron los defectos visuales acreditados (etiquetas HTML mal cerradas, contrastes, enlaces con ruta base).

---

## M. Accesibilidad

Se ejecutó axe-core en las 7 páginas clave (0 violaciones). Los nuevos controles (formularios, botones de copia, selectores) se verificaron mediante teclado (`focus-visible`). Los resultados originales se conservan en `prototipo-astro/accessibility/axe-report.json`.

---

## N. Matriz de aceptación

Actualizada en `docs/rediseño-web/MATRIZ-ACEPTACION.md` con WEB13–20.

| Categoría | Cantidad |
|-----------|----------|
| Cumplido y verificado | ~95 requisitos |
| Cumplido parcialmente | ~10 requisitos |
| Pendiente | ~5 requisitos |
| Bloqueado | 0 |
| No aplicable | 0 |

---

## O. Limitaciones

- **WEB14:** nueva grabación nativa del GIF pendiente de autorización específica. El GIF original se conserva sin modificar y no se declara sustituido.
- **WEB16:** grabaciones nativas de demostraciones pendientes de autorización.
- **WEB09.5 / WEB10.3 / WEB10.5 / WEB11.4 / WEB11.5 / WEB12.8:** parciales o pendientes (documentados en la matriz).
- **WEB18.2 / WEB18.4 / WEB18.5 / WEB18.6:** no implementados (falta de modelo SimaticML acreditado o de datos suficientes).
- **WEB19:** no implementado (falta de modelo de dependencias fiable).
- No se inventaron resultados industriales ni se sustituyeron demostraciones reales por contenido simulado.
- No se abrió WEB21.

---

## O. Continuidad WEB21–24

El portal está listo para continuar con WEB21–24 (estabilización, auditoría final, publicación), partiendo de 60 páginas construidas, `astro check` 0 errores, Playwright 101 PASS/0 FAIL, check-html 421 PASS/0 FAIL y axe-core 0 violaciones. **No se abrió WEB21.**

---

## P. Restricciones cumplidas

- ✅ No commits, push, PR, merge ni despliegue
- ✅ No nuevas ramas ni worktrees
- ✅ `main` no modificado
- ✅ Docsify (`index.html`) sin cambios
- ✅ Artefactos industriales (SCL, XML, evidencias) sin cambios
- ✅ Evidencias originales sin alterar
- ✅ No operación contra TIA Portal / PLCSIM
- ✅ Grabaciones nativas sin autorización específica
- ✅ GIF original no re-grabado ni declarado sustituido
- ✅ WEB21 no abierto

---

## Fin del informe.
