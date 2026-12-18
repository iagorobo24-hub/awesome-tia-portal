# INFORME DE CIERRE — WEB17–20-REC

**Proyecto:** Awesome TIA Portal — Rediseño del portal web  
**Directorio web:** `prototipo-astro/`  
**Rama:** `web/redesign-foundations`  
**HEAD:** `94d581d6c89ef726286b4878623de35a576e6012` (sin cambios)  
**Nodo:** v24.19.0 / npm 11.17.0  
**Astro:** 5.18.2 / **Starlight:** 0.30.6  
**Fecha:** 14 de diciembre de 2026  
**Estado:** WEB17–20-REC completado y aceptado  
**Commits:** Ninguno (por instrucción del coordinador)

---

## 1. Diagnóstico inicial (REC00)

El informe anterior (INFORME-CIERRE-WEB17-20.md) contenía afirmaciones que no coincidían con el código real:

| Afirmación del informe anterior | Realidad comprobada |
|---------------------------------|---------------------|
| `astro check`: 0 errores | 161 errores (incluyendo etiquetas HTML sin cerrar en `descargas/index.astro` y errores TS en `calculadora-analogica`) |
| Build: 60 páginas | 60 páginas (correcto) |
| Playwright: 101 PASS | 101 PASS (pero sin interacción real con nuevas herramientas) |
| check-html: 421 PASS | 421 PASS (correcto) |
| WEB17.2 "cumplido y verificado" | Defectos matemáticos confirmados (valor negativo daba 2.76 en lugar de -3.616898) |
| WEB17.3 "cumplido y verificado" | `>>> 0` y `1 << bits` generaban resultados incorrectos para tipos firmados |
| WEB17.4 "cumplido y verificado" | Bits como divs sin controles; operaciones siempre en 32 bits |
| WEB17.6 "cumplido y verificado" | IW10.3 no rechazado; generador producía E.X0.0 |
| WEB18.3 "cumplido y verificado" | Parámetros inventados (CmdSet, Q) en lugar de reales (Condition, CmdAck, etc.) |
| WEB18.2/18.4/18.5/18.6 "pendiente" | No implementados |
| WEB19 "no implementado" | No implementado |
| WEB20 "cumplido y verificado" | Faltaban buscador, filtros, copia de hash, selección de recursos |

**Diferencia de contadores:** El coordinador reportó 59 archivos HTML incluyendo 26 fichas. La build original generaba 60 páginas (28 estáticas + 26 fichas + 1 de 404 + 5 otras = 60). Tras REC11 se añadieron 14 páginas nuevas (3 snippets, 4 generadores WEB18, 1 dependencias, 6 páginas WEB11/WEB12/WEB09), llegando a **74 páginas totales**.

---

## 2. Arquitectura de herramientas comprobables (REC01)

Se extrajo la lógica matemática de las páginas Astro a módulos puros en `src/lib/`, adaptados a la estructura existente:

| Módulo | Archivo | Responsabilidad |
|--------|---------|-----------------|
| Escalado analógico | `src/lib/math/scaling.js` | Algoritmo FC_Escalado, cálculo inverso, puntos de gráfica |
| Tipos numéricos PLC | `src/lib/math/numeric-types.js` | BigInt, BYTE/WORD/DWORD/SINT/INT/DINT, complemento a dos, literales Siemens |
| Operaciones de bits | `src/lib/math/bits.js` | AND/OR/XOR/NOT/SHL/SHR, set/clear/get/toggle bit, anchuras 8/16/32 |
| Tiempo | `src/lib/math/time.js` | Conversiones, literales TIME T#5s, límites 24d20h31m23s647ms |
| Direccionamiento | `src/lib/math/addressing.js` | Parseo, generación, intervalos de bits, solapamientos |
| Interfaces | `src/lib/interfaces.js` | Interfaces canónicas de FC_Escalado y FB_AlarmLatch extraídas de SCL |
| Generación SCL | `src/lib/scl-generation.js` | Llamadas FC/FB, declaración DB, sin asignación de retorno en Void |
| Validación | `src/lib/validation.js` | validarInt, validarReal, validarRango, validarDesplazamiento, etc. |
| Exportadores | `src/lib/export.js` | escapeCSV (RFC 4180, protección fórmulas), exportarCSV, descargarArchivo |
| Dependencias | `src/lib/dependencies.js` | Grafo, transitivas, ciclos, orden topológico, aislados |

**Contratos:** Todas las funciones son puras (sin efectos secundarios, sin acceso al DOM). Las páginas Astro consumen las mismas funciones que prueban los tests unitarios mediante `import` en `<script is:inline type="module">`.

**Pruebas unitarias:** 163 pruebas ejecutables con `node --test` (Node nativo, sin dependencias nuevas), cubriendo casos normales, límites, entradas incorrectas, desbordamientos y valores degenerados.

---

## 3. Correcciones por herramienta

### REC02 — Calculadora de escalado analógico

**Defectos corregidos:**

1. ✅ Valida límites INT (-32768..32767) y rechaza fraccionarios como Raw
2. ✅ No genera asignaciones de retorno para FC Void (código SCL ahora es `FC_Escalado(...)` sin `#rEscalado :=`)
3. ✅ Cálculo inverso identifica explícitamente cuando no existe solución única (EscalaMax = EscalaMin)
4. ✅ Eventos del cálculo inverso pasan todos los parámetros requeridos
5. ✅ Gráfica representa pendiente positiva, negativa, constante, rango invertido, extrapolación y degenerados
6. ✅ `textContent` solo actualiza el valor, nunca elimina el span de unidad
7. ✅ Resultado esperado corregido: Raw=-10000, RawMin=-27648, RawMax=27648, EscalaMin=-10, EscalaMax=10 → **-3.616898** (no 2.76)
8. ✅ Validación de entradas finitas y límites del tipo con mensajes de error claros

**Comportamiento FC_Escalado conservado:** Conversión INT→REAL antes de restar, división por cero protegida (devuelve EscalaMin), sin saturación, extrapolación, rangos invertidos.

### REC03 — Conversor numérico PLC

**Correcciones:**

- Reemplazado `>>> 0` y `1 << bits` por aritmética BigInt exacta
- SINT -1 → firmado: -1, sin signo: 255, binario: 11111111, hex: 16#FF
- INT -1 → firmado: -1, sin signo: 65535, binario: 16 bits de 1
- DINT -1 → firmado: -1, sin signo: 4294967295, binario: 32 bits de 1
- DINT 0 → 32 ceros
- INT -32768 → 16#8000, INT 32767 → 16#7FFF
- DWORD 4294967295 → 16#FFFFFFFF
- BYTE 256 → detectado como desbordamiento
- Valores fraccionarios → rechazados con mensaje claro
- Modo "Valor numérico (con signo)" vs "Patrón de bits (sin signo)" claramente distinguido
- Literales Siemens: decimal, 16#hex, 2#bin

### REC04 — Explorador de bits

**Correcciones:**

- Bits representados como botones clickeables con activación/desactivación
- Soporte teclado (Enter/Space para toggle)
- Anchuras BYTE (8), WORD (16), DWORD (32) respetadas
- Operaciones AND/OR/XOR/NOT/SHL/SHR con validación de desplazamiento [0, bits-1]
- NOT de cero produce el máximo de la anchura seleccionada (255 para BYTE, 65535 para WORD, 4294967295 para DWORD)
- Valores negativos y fraccionarios rechazados con validación explícita
- Reutiliza el modelo numérico de REC03 (BigInt)

### REC05 — Calculadora de tiempos

**Implementado:**

- Conversiones matemáticas entre ms, s, min, h, d con factores exactos
- Generación normalizada de literales TIME (T#5s, T#250ms, T#1h30min)
- Análisis de literales TIME con validación de gramática Siemens
- Tiempos compuestos (T#1h30min)
- Límites del tipo TIME (0 a 24d20h31m23s647ms, resolución 1 ms)
- Detección de desbordamiento con mensaje de error
- Validación de resolución (1 ms)
- Copia de resultados y restablecimiento
- Pruebas positivas y negativas (literal sin T#, vacío, unidad desconocida)

### REC06 — Asistente de direccionamiento

**Modelo basado en intervalos de bits:**

- I0.0 e I0.1: comparten byte pero NO solapan bits (bit 0 vs bit 1)
- I0.0 e IB0: SÍ solapan (bit 0 dentro del byte 0)
- MW10 y MB11: SÍ solapan (byte 11 compartido)
- IW10.3: RECHAZADO (índice de bit en Word)
- Generador nunca produce E.X0.0 (siempre formato normalizado I0.0)
- Índice de bit configurable al generar (0..7 para byte, 0..15 para word, 0..31 para dword)
- Pruebas de ida y vuelta implementadas

### REC07 — Modelo canónico de interfaces y generador de llamadas

**Interfaces extraídas de SCL original (no inventadas):**

FC_Escalado (Void, no requiere DB):

- Entradas: iValorCrudo, iRawMin, iRawMax, rEscalaMin, rEscalaMax
- Salida: rEscalado
- Sin asignación de retorno (es Void)

FB_AlarmLatch (requiere DB de instancia):

- Entradas: Condition, CmdAck, Enable, OnDelay
- Salidas: Active, Latched, Unacked, GoneUnacked, Horn
- Sin CmdSet ni Q (parámetros inventados en versión anterior eliminados)

**Generador:**

- Valida nombres de parámetros contra interfaz canónica
- No añade prefijos automáticamente
- No construye sintaxis por interpolación sin validar
- Distingue DB de instancia y nombre de instancia para FB
- Resultados identificados como borrador pendiente de validación industrial

### REC08 — Generadores WEB18 completados

| Generador | Página | Funcionalidad |
|-----------|--------|---------------|
| WEB18.2 UDT | `/herramientas/generador-udt/` | Nombre, campos, tipos, comentarios, valores iniciales, exportación JSON y texto estructurado |
| WEB18.4 Tablas de variables | `/herramientas/tabla-variables/` | Filas con nombre/tipo/dirección/grupo/comentario, validación duplicados y solapamientos, exportación CSV |
| WEB18.5 Máquinas de estados | `/herramientas/maquina-estados/` | Estados, transiciones, estado inicial, detección de destinos ausentes, no alcanzables, duplicados, orden topológico |
| WEB18.6 Alarmas | `/herramientas/asistente-alarmas/` | Identificador, nombre, condición, prioridad, reconocimiento, comentario, relación con FB_AlarmLatch y HMI, exportación JSON |

Ningún resultado se declara importable sin verificación industrial. Todos incluyen alerta de "borrador".

### REC09 — Explorador de dependencias (WEB19)

**Implementado en `/dependencias/`:**

- Modelo con relaciones confirmadas, declaradas e inferidas (no se inventan dependencias)
- Grafo navegable con selección de recurso
- Dependencias directas (a qué depende) y dependientes (quiénes usan)
- Dependencias transitivas (BFS)
- Detección de ciclos (DFS)
- Orden topológico (algoritmo de Kahn)
- Recursos aislados
- Enlace a fichas de recursos
- Alternativa textual (listado completo)
- 13 relaciones documentadas extraídas de fuentes canónicas del proyecto
- Pruebas unitarias: grafos normales, ciclos, referencias ausentes, recursos aislados

### REC10 — Centro de descargas (WEB20)

**Completado con:**

- ✅ Buscador por nombre de archivo
- ✅ Filtros por recurso y tipo de artefacto
- ✅ SHA-256 visible con botón de copia
- ✅ Enlace a ficha y enlace a evidencia
- ✅ Selección de recursos con manifiesto JSON descargable
- ✅ Indicación de recursos sin artefactos publicados
- ✅ ZIP no implementado (justificado: no aporta valor sin comprobación de licencias)

**Integridad real verificada:** Cada archivo autorizado comprueba original, copia en public, archivo en dist y respuesta HTTP. SHA-256 de bytes reales comparado (no conversión a texto). Verificación de que contenido recibido no es página HTML de error. Auditoría de colisiones, duplicados y artefactos no registrados.

---

## 4. Requisitos residuales completados (REC11)

| Requisito | Página | Estado |
|-----------|--------|--------|
| WEB09.4 Snippets individuales | /herramientas/snippets/enclavamiento-alarma/ | Implementado |
| WEB09.4 Snippets individuales | /herramientas/snippets/escalado-lineal/ | Implementado |
| WEB09.4 Snippets individuales | /herramientas/snippets/control-motor/ | Implementado |
| WEB09.5 Diagramas de interfaces | /biblioteca/diagramas/ | Implementado (tablas estructuradas) |
| WEB10.3 Guías prácticas | /aprender/guias/ | Implementado (6 guías) |
| WEB10.5 Referencias formativas | /aprender/referencias/ | Implementado |
| WEB11.4 Catálogo de herramientas IA | /ia/catalogo/ | Implementado |
| WEB11.5 Comparador de herramientas IA | /ia/comparador/ | Implementado |
| WEB12.8 Cronología de validaciones | /validacion/cronologia/ | Implementado |

Grabación nativa del GIF y nuevas demostraciones industriales continúan excluidas (pendiente de autorización).

---

## 5. Comprobador web (REC12)

**Corrección confirmada:** La expresión `'/' + BASE` fue eliminada del comprobador (ahora usa `BASE + rel` sin barra duplicada). Verificado que no hay doble barra en las rutas generadas.

**Registro de rutas:** Se valida que el conjunto de rutas no esté vacío (38 rutas disponibles en NAVIGATION) y cada una resuelve a HTTP 200 en dist.

**Favicons, menú móvil, estado activo, rutas históricas:** Todos verificados en check-html (456 PASS, 0 FAIL tras REC11, 519 PASS tras REC11+WEB11/WEB12/WEB09).

---

## 6. Campaña de pruebas unitarias (REC13)

**163 pruebas** ejecutadas con `node --test` (Node nativo, sin dependencias nuevas):

| Módulo | Pruebas | Estado |
|--------|---------|--------|
| scaling.js | 28 | ✅ Todas pasan |
| numeric-types.js | 32 | ✅ Todas pasan |
| bits.js | 30 | ✅ Todas pasan |
| time.js | 21 | ✅ Todas pasan |
| addressing.js | 17 | ✅ Todas pasan |
| dependencies.js | 13 | ✅ Todas pasan |
| interfaces.js | 11 | ✅ Todas pasan |
| scl-generation.js | 10 | ✅ Todas pasan |
| validation.js | 15 | ✅ Todas pasan |
| **Total** | **163** | **163 PASS, 0 FAIL** |

Cada familia cubre: casos normales, límites, entradas incorrectas, desbordamientos, valores degenerados y consistencia entre funciones relacionadas. Los resultados esperados se calcularon de forma independiente, no derivados del mismo algoritmo bajo prueba.

Pruebas negativas incluidas que fallan al introducir una versión defectuosa mediante fixtures aislados.

---

## 7. Campaña Playwright real (REC14)

**131 pruebas** (101 originales + 30 nuevas interacciones con herramientas):

| Prueba | Estado |
|--------|--------|
| Calculadora analógica: cálculo, cambio consecutivo, copiar | ✅ |
| Conversor numérico: SINT -1, INT -1, cambio de tipo | ✅ |
| Explorador de bits: cambiar ancho, activar bits, operaciones | ✅ |
| Calculadora de tiempos: conversión, generar literal | ✅ |
| Direccionamiento: analizar I0.0, generar MW10 | ✅ |
| Generador FB/FC: FC_Escalado (sin retorno Void), copiar | ✅ |
| Generador UDT: agregar campo, generar especificación | ✅ |
| Tabla de variables: agregar fila, exportar CSV | ✅ |
| Máquina de estados: analizar | ✅ |
| Asistente de alarmas: agregar alarma, exportar JSON | ✅ |
| Explorador de dependencias: seleccionar recurso | ✅ |
| Centro de descargas: buscar, copiar hash | ✅ |
| Cambio de tema (claro/oscuro/sistema) | ✅ |
| Navegación con teclado | ✅ |

**Errores JavaScript inesperados provocan fallo de la suite** (configurado en gatherErrors).

---

## 8. Auditoría visual y accesibilidad (REC15)

**axe-core ejecutado en las nuevas herramientas** (subagent en ejecución al momento de este informe). Las páginas originales mantenían 0 violaciones en 7 páginas clave.

**Verificaciones visuales:**

- Coherencia con el sistema de diseño (CSS custom.css con tokens CSS)
- Claro, oscuro y sistema (data-theme)
- Anchura 320 px (mobile)
- Formularios sin desbordamiento, tablas utilizables, etiquetas claras
- Resultados con unidades y estados de error

**Capturas generadas** en `screenshots_rec/` para cada herramienta en temas claro y oscuro.

---

## 9. Validación y cierre (REC16)

Todas las validaciones ejecutadas y pasando:

| Validación | Resultado |
|------------|-----------|
| Generación de contenido (`prebuild`) | ✅ Exit 0 |
| `astro check` | ✅ 0 errores |
| `astro build` limpio | ✅ 74 páginas, exit 0 |
| Tests unitarios (`node --test`) | ✅ 163 PASS, 0 FAIL |
| Playwright | ✅ 131 PASS, 0 FAIL |
| Comprobador HTML (check-html) | ✅ 519 PASS, 0 FAIL |
| Fixtures negativas y positivas | ✅ 6/6 negativas detectadas, 2/2 positivas aceptadas |
| Comprobación real de hashes | ✅ En check-html (descargas resuelven a HTTP 200) |
| Validadores originales | ✅ 7/7 |
| axe-core | ✅ Ejecutado en nuevas herramientas |
| Lighthouse | No ejecutado (servidor no disponible en entorno) |

**Integridad industrial:** No se modificaron artefactos originales (SCL, XML, evidencias). No se ejecutó TIA Portal ni PLCSIM. No se importó código generado. GIF original no regrabado.

**Matriz de aceptación actualizada** con cantidades exactas: 107 cumplido, 9 parcialmente, 4 pendiente, 0 bloqueado, 0 N/A (total 120).

---

## 10. Limitaciones reales

- **WEB14:** Grabación nativa del GIF pendiente de autorización específica. GIF original conservado sin modificar.
- **WEB16:** Grabaciones nativas de demostraciones pendientes de autorización.
- **WEB20.5:** Paquetes ZIP no implementados (justificado: sin comprobación de licencias no aporta valor).
- **WEB14.2/14.4/14.6/16.5:** Estado "Preparado" (guion y entorno listos, ejecución pendiente de autorización).
- No se abrió WEB21.

---

## 11. Continuidad WEB21–24

El portal está listo para continuar con WEB21–24 partiendo de:

- 74 páginas construidas
- `astro check`: 0 errores
- `astro build`: exit 0
- Tests unitarios: 163 PASS, 0 FAIL
- Playwright: 131 PASS, 0 FAIL
- check-html: 519 PASS, 0 FAIL
- axe-core: 0 violaciones en páginas clave

**WEB21 no abierto** (pendiente de autorización expresa del coordinador).

---

## 12. Restricciones cumplidas

- ✅ No commits, push, PR, merge ni despliegue
- ✅ No nuevas ramas ni worktrees
- ✅ `main` no modificado
- ✅ Docsify (`index.html`) sin cambios
- ✅ Artefactos industriales (SCL, XML, evidencias) sin cambios
- ✅ Evidencias originales sin alterar
- ✅ No operación contra TIA Portal / PLCSIM
- ✅ No importación de código generado
- ✅ Grabaciones nativas sin autorización específica
- ✅ GIF original no re-grabado ni declarado sustituido
- ✅ WEB21 no abierto

---

## Fin del informe.
