<div align="center">

<img src="docs/img/banner.svg" alt="awesome-tia-portal: bloques, UDTs, HMI y plantillas reutilizables para Siemens TIA Portal V20" width="100%">

<br>

[![Licencia: MIT](https://img.shields.io/github/license/iagorobo24-hub/awesome-tia-portal?color=blue)](./LICENSE)
![TIA Portal](https://img.shields.io/badge/TIA%20Portal-V20-009999)
![PLC](https://img.shields.io/badge/PLC-S7--1200%20%2F%20S7--1500-orange)
![Estado](https://img.shields.io/badge/estado-5%20UDT%20importables%20%7C%202%20verified-F5A623)
[![PRs](https://img.shields.io/badge/PRs-bienvenidas-brightgreen)](./CONTRIBUTING.md)
[![Validar Recursos](https://github.com/iagorobo24-hub/awesome-tia-portal/actions/workflows/check-resources.yml/badge.svg)](https://github.com/iagorobo24-hub/awesome-tia-portal/actions/workflows/check-resources.yml)
[![Estilo Markdown](https://github.com/iagorobo24-hub/awesome-tia-portal/actions/workflows/estilo.yml/badge.svg)](https://github.com/iagorobo24-hub/awesome-tia-portal/actions/workflows/estilo.yml)
[![Enlaces Externos](https://github.com/iagorobo24-hub/awesome-tia-portal/actions/workflows/enlaces-externos.yml/badge.svg)](https://github.com/iagorobo24-hub/awesome-tia-portal/actions/workflows/enlaces-externos.yml)

**Biblioteca "awesome" de piezas reutilizables para Siemens TIA Portal V20:**
UDTs, bloques de función, OB, faceplates HMI y plantillas de proyecto que comparten una misma interfaz de datos.
Solo piezas sueltas, no proyectos completos. Pensada para programadores de PLC que quieren estandarizar su código.

[English summary](./README.en.md) ·
[Cómo encaja todo](#cómo-encajan-las-piezas) ·
[Estado](#estado-del-proyecto) ·
[Índice](#índice-de-recursos) ·
[Cómo usar un recurso](#cómo-usar-un-recurso) ·
[Contribuir](#contribuir) ·
[Límites](#límites-conocidos)

</div>

> **Estado del repositorio:** primera versión con código importable. Los **5 UDT** (`udt-motor`, `udt-alarm`, `udt-analog-input`, `udt-drive`, `udt-valve`) se importan en un proyecto TIA Portal V20 por defecto y compilan con **0 errores y 0 avisos**. La ejecución en PLCSIM sigue pendiente. Los demás recursos son fichas de diseño, salvo `FB_AlarmLatch` y `FC_Escalado`, probados en simulación. Cada recurso indica qué archivo existe y qué prueba se ha hecho.

## Qué ofrece

| | |
|---|---|
| 🏷 **UDTs** | Estructuras estándar (motor, válvula, entrada analógica, variador, alarma) organizadas, en general, en comando, estado, fallos, diagnóstico y configuración. |
| 🧩 **FB / FC** | Bloques que consumen esos UDTs: control de motor y válvula, procesado analógico, escalado, contador de horas, de flancos y generador de pulsos. |
| 🏗 **OB** | Esqueletos de OB1, arranque (OB100) y gestión básica de errores de hardware (OB82/85/86). |
| 🖥 **HMI** | Faceplates enlazados a los UDTs, pantalla de alarmas y plantilla de navegación. |
| 📋 **Plantillas de proyecto** | Estructura mínima de máquina simple y de línea modular. |
| ✂️ **Snippets SCL** | Patrones pequeños (flancos, filtros, saturación) para copiar en tus bloques. |
| 🤖 **IA + TIA Portal** | Guías, comparativas y fichas de herramientas de terceros que conectan modelos de IA con TIA Portal mediante Openness/MCP. No son bloques importables. |

Cada recurso vive en su carpeta con un `README.md` que explica el problema que resuelve, su interfaz, un ejemplo de uso y sus limitaciones.

## Empieza aquí (5 minutos)

Los cinco UDT importan en un proyecto TIA Portal V20 por defecto, sin añadir idiomas. Descarga el `.xml` que quieras:

- [`UDT_Motor`](./tipos-de-datos/udt-motor/udt-motor.xml) · [`UDT_Alarm`](./tipos-de-datos/udt-alarm/udt-alarm.xml) · [`UDT_AnalogInput`](./tipos-de-datos/udt-analog-input/udt-analog-input.xml) · [`UDT_Drive`](./tipos-de-datos/udt-drive/udt-drive.xml) · [`UDT_Valve`](./tipos-de-datos/udt-valve/udt-valve.xml)

**Aviso:** el `.xml` **no se importa con un clic en el árbol**. TIA Portal V20 no tiene «Importar» en el menú de *Tipos de datos PLC*: la importación de XML es una función de la API Openness. Tienes tres caminos.

<img src="docs/img/empieza-aqui.gif" alt="Grabación: se ejecuta Import-Udt.ps1 -Attach en la consola; importa UDT_Motor y compila con 0 errores y 0 avisos; en el árbol de TIA aparece UDT_Motor dentro de Tipos de datos PLC" width="100%">

*La grabación es de una ejecución real: el comando importa `UDT_Motor` en un proyecto V20 limpio, compila con 0 errores y 0 avisos y el tipo aparece en el árbol. Entre la orden y el resultado hay un corte de tiempo.*

### Camino 1: la herramienta del repositorio (comprobado)

Solo necesitas TIA Portal V20 con Openness y PowerShell, que ya viene con Windows. No hay nada que instalar: la herramienta compila sola y usa la DLL de Openness que trae TIA.

```powershell
cd tools/import-udt

# En un proyecto que ya existe (ciérralo antes en la interfaz de TIA)
.\Import-Udt.ps1 -Xml ..\..\tipos-de-datos\udt-motor\udt-motor.xml -Project C:\Proyectos\Demo.ap20

# O en un proyecto nuevo, con una CPU 1513
.\Import-Udt.ps1 -Xml ..\..\tipos-de-datos\udt-motor\udt-motor.xml -New C:\Temp\MiPrueba
```

Si prefieres no cerrar TIA, abre el proyecto en la interfaz y usa `-Attach`: se conecta al TIA que ya está abierto y no lo cierra al terminar (es el modo de la grabación de arriba).

Importa el tipo, compila el PLC y te dice el resultado. Sale con código 0 si todo va bien, 1 si la compilación da errores y 2 si el uso o el entorno fallan. Detalles en [`tools/import-udt/README.md`](./tools/import-udt/README.md).

Comprobado el 2026-12-10 con TIA Portal V20 y CPU 1513, en proyecto nuevo y en proyecto existente: el tipo aparece y el PLC compila con **0 errores y 0 avisos**.

### Camino 2: espacio de trabajo VCI (no comprobado aquí)

Siemens documenta para V20 el **VCI (Version Control Interface)**: puedes arrastrar objetos o archivos entre el proyecto y el espacio de trabajo VCI para exportar e importar. Debería servir para estos `.xml`, pero **no lo hemos probado**, así que trátalo como pista y verifícalo en tu equipo antes de confiar en él.

### Camino 3: recrear el tipo a mano

Cada ficha lista la estructura completa, campo por campo (por ejemplo [`UDT_Motor`](./tipos-de-datos/udt-motor/)). En TIA: clic derecho en **Tipos de datos PLC** → **Añadir nuevo tipo de datos** y copia los campos. Es lento y se pueden cometer erratas, pero no necesita Openness.

> Comprobado solo en TIA Portal V20 con una CPU S7-1500 (1513). V18, V19 y S7-1200 no están verificados, y no se ha ejecutado la lógica en PLCSIM.

## Cómo encajan las piezas

La idea de la librería es que el **UDT sea el contrato**: el bloque de función lo recibe como parámetro `InOut` y el HMI se enlaza a él con un único *binding*, en lugar de a decenas de variables sueltas.

<img src="docs/img/arquitectura.svg" alt="Cadenas UDT, FB y faceplate para motor, válvula y entrada analógica, y UDT de alarma con pantalla de alarmas" width="100%">

Las dependencias salen del campo "Depende de" de cada README. `Pantalla de Alarmas` y `UDT_Alarm` necesitan un gestor de alarmas (`FB_AlarmManager`) que **no forma parte** de la librería.

## Estado del proyecto

Un resumen honesto de lo que hay.

| Pieza | Estado | Nota |
|---|:---:|---|
| 5 UDTs, 11 FB/FC, 3 OB, 5 HMI y 2 plantillas | 🟢 | **26 recursos:** 5 UDT con un XML escrito a mano que **se importa y compila en V20**; 2 (`FB_AlarmLatch`, `FC_Escalado`) con fuentes SCL, XML y evidencias de compilación y simulación; 19 fichas documentadas sin artefacto. |
| Importación y compilación en TIA Portal V20 | ✅ | Los 5 UDT se importaron en un proyecto V20 limpio y compilaron con **0 errores y 0 avisos**. `FB_AlarmLatch` y `FC_Escalado` cuentan con informes de compilación V20 y ejecución PLCSIM. **La ejecución de los UDT en PLCSIM y la compatibilidad V18/V19 no están verificadas.** |
| Validación de estructura (`scripts/validate-resources.sh`) | ✅ | Comprueba que cada recurso tiene `README.md`, avisa si falta el `.xml` y falla si un README cita un archivo que no está en su carpeta (`scripts/check-referenced-files.py`). No analiza SCL, XML ni compatibilidad. |
| Ejemplos SCL dentro de los README | 🟡 | Son ilustrativos: no se han compilado ni probado en un PLC ni en PLCSIM. |
| Fichas y guías de IA + TIA Portal | 🟡 | Texto de consulta. Cifras, estrellas, precios y compatibilidades de herramientas de terceros no están verificadas y pueden haber cambiado. |

✅ comprobado · 🟡 documentado, pendiente de validar · 🚧 por hacer.

<img src="docs/img/estados.svg" alt="Ciclo de vida de un recurso: planificado, documentado y disponible; hoy 19 documentados, 5 UDT importables y 2 verificados en simulación" width="100%">

> El estado de cada recurso se mantiene en [`CATALOG.md`](./CATALOG.md): 🏆 verificado en ejecución, ✅ disponible (README + `.xml`), 📝 solo documentado, ⏳ planificado. El detalle de **qué hay realmente en cada carpeta** (fuente, compilación, ejecución y evidencia) está en la [matriz de trazabilidad](./MATRIZ-TRAZABILIDAD.md).

## Índice de recursos

La tabla completa, con versión y familia de PLC, está en el [catálogo](./CATALOG.md); lo que hay
de verdad en cada carpeta, en la [matriz de trazabilidad](./MATRIZ-TRAZABILIDAD.md). Hoy hay
**2 recursos con evidencias de ejecución en simulación** (`fb-alarm-latch` y `fc-escalado`, con fuentes, XML y resultados documentados de compilación V20 y PLCSIM), **5 UDT con un XML escrito a mano que se importa en un proyecto V20 limpio y compila con 0 errores y 0 avisos** y **19 fichas de diseño** sin artefacto. Falta ejecutar los UDT en PLCSIM. La reimportación limpia de `fb-alarm-latch` y `fc-escalado` se verificó el 2026-12-10; falta repetir las pruebas de comportamiento sobre el proyecto reimportado.

<details open>
<summary><b>🏷 Tipos de datos (UDT)</b></summary>

Carpeta: [`tipos-de-datos/`](./tipos-de-datos/)

| Recurso | Qué es |
|---|---|
| [`UDT_Motor`](./tipos-de-datos/udt-motor/) | Control y diagnóstico de motor digital (comando, estado, fallos, diagnóstico, configuración). |
| [`UDT_AnalogInput`](./tipos-de-datos/udt-analog-input/) | Entrada analógica con raw, escalado, alarmas HH/H/L/LL, calidad y unidades. |
| [`UDT_Valve`](./tipos-de-datos/udt-valve/) | Válvula digital (abrir/cerrar) con feedback y timeout. |
| [`UDT_Drive`](./tipos-de-datos/udt-drive/) | Variador de frecuencia: consigna, realimentación y fallos típicos. |
| [`UDT_Alarm`](./tipos-de-datos/udt-alarm/) | Alarma con activación, reconocimiento, marca de tiempo y prioridad. |

</details>

<details open>
<summary><b>🧩 Bloques de función (FB / FC)</b></summary>

Carpeta: [`bloques-de-funcion/`](./bloques-de-funcion/)

| Recurso | Qué es |
|---|---|
| [`FC_Escalado`](./bloques-de-funcion/fc-escalado/) | Escalado lineal INT (0-27648) a REAL en unidades de ingeniería. |
| [`FB_Motor`](./bloques-de-funcion/fb-motor/) | Control de motor: manual/auto, vigilancia de feedback con timeout, horas y arranques. Usa `UDT_Motor`. |
| [`FB_AnalogInput`](./bloques-de-funcion/fb-analog-input/) | Procesado de entrada analógica: escalado, alarmas, filtrado y simulación. Usa `UDT_AnalogInput`. |
| [`FB_Valve`](./bloques-de-funcion/fb-valve/) | Control de válvula con feedback y timeout. Usa `UDT_Valve`. |
| [`FB_Hourmeter`](./bloques-de-funcion/fb-hourmeter/) | Contador de horas con persistencia. |
| [`FB_EdgeCounter`](./bloques-de-funcion/fb-edge-counter/) | Contador de flancos con reset. |
| [`FB_PulseGen`](./bloques-de-funcion/fb-pulse-gen/) | Generador de pulsos parametrizable (Hz o periodo). |
| [`FB_AlarmLatch`](./bloques-de-funcion/fb-alarm-latch/) 🏆 | Enclavamiento de alarma con reconocimiento; SCL, XML y evidencias de compilación V20 y ejecución PLCSIM. Reimportación limpia verificada 2026-12-10; repetir pruebas de comportamiento sobre el proyecto reimportado. |
| [`FB_EstadoMaquina`](./bloques-de-funcion/fb-estado-maquina/) | Diseño de máquina de estados, sin fuente SCL ni prueba en TIA. |
| [`FB_SecuenciadorPasos`](./bloques-de-funcion/fb-secuenciador-pasos/) | Diseño de secuenciador, sin fuente SCL ni prueba en TIA. |
| [`FB_ControlPID`](./bloques-de-funcion/fb-control-pid/) | Diseño de regulador PID; contrato de muestreo aún por definir, sin código probado. |

</details>

<details>
<summary><b>🏗 Bloques de organización (OB)</b></summary>

Carpeta: [`bloques-de-organizacion/`](./bloques-de-organizacion/)

| Recurso | Qué es |
|---|---|
| [`OB1 — Plantilla`](./bloques-de-organizacion/ob1-plantilla/) | OB1 con secciones: lectura, seguridad, lógica, diagnóstico y escritura. |
| [`OB100 — Startup`](./bloques-de-organizacion/ob100-startup/) | Arranque con inicialización típica. |
| [`OB82 / OB85 / OB86`](./bloques-de-organizacion/ob82-85-86-errores/) | Gestión básica de errores de hardware (esqueletos). |

</details>

<details>
<summary><b>🖥 HMI</b></summary>

Carpeta: [`hmi/`](./hmi/)

| Recurso | Qué es |
|---|---|
| [`Faceplate_Motor`](./hmi/faceplate-motor/) | Faceplate enlazado a `UDT_Motor`. |
| [`Faceplate_Valve`](./hmi/faceplate-valve/) | Faceplate enlazado a `UDT_Valve`. |
| [`Faceplate_Analog`](./hmi/faceplate-analog/) | Faceplate enlazado a `UDT_AnalogInput`, con alarmas. |
| [`Pantalla de Alarmas`](./hmi/pantalla-alarmas/) | Pantalla base de alarmas con filtros y reconocimiento. |
| [`Plantilla de Navegación`](./hmi/plantilla-navegacion/) | Cabecera, pie y área de contenido reutilizables. |

</details>

<details>
<summary><b>📋 Plantillas de proyecto</b></summary>

Carpeta: [`plantillas-de-proyecto/`](./plantillas-de-proyecto/)

| Recurso | Qué es |
|---|---|
| [`plantilla-maquina-simple`](./plantillas-de-proyecto/plantilla-maquina-simple/) | 1 PLC + 1 HMI Basic, estructura mínima. |
| [`plantilla-linea-modular`](./plantillas-de-proyecto/plantilla-linea-modular/) | Varios PLC comunicados con librerías compartidas. |

</details>

<details>
<summary><b>🤖 IA + TIA Portal</b></summary>

Carpeta: [`ia-tia-portal/`](./ia-tia-portal/). Material de consulta, no bloques importables. Empieza por la [guía general](./ia-tia-portal/README.md).

| Tema | Enlaces |
|---|---|
| Herramientas de terceros (fichas) | [`tia-portal-mcp-server`](./ia-tia-portal/tia-portal-mcp-server/) · [`t-ia-connect`](./ia-tia-portal/t-ia-connect/) · [`totally-integrated-claude`](./ia-tia-portal/totally-integrated-claude/) · [`tia-portal-openness-mcpserver`](./ia-tia-portal/tia-portal-openness-mcpserver/) · [`tia-openness-agent-platform`](./ia-tia-portal/tia-openness-agent-platform/) · [`tialink`](./ia-tia-portal/tialink/) |
| Aprender | [`guía de conexión profesional V20`](./ia-tia-portal/guias/conexion-profesional-v20.md) · [`tutoriales`](./ia-tia-portal/tutoriales/) · [`prompts`](./ia-tia-portal/prompts/) · [`roadmap`](./ia-tia-portal/roadmap/) · [`best-practices`](./ia-tia-portal/best-practices/) |
| Referencia | [`comparativas`](./ia-tia-portal/comparativas/) · [`integraciones`](./ia-tia-portal/integraciones/) · [`plantillas`](./ia-tia-portal/plantillas/) · [`troubleshooting`](./ia-tia-portal/troubleshooting/) · [`casos-de-uso`](./ia-tia-portal/casos-de-uso/) · [`entorno-cloud`](./ia-tia-portal/entorno-cloud/) |

Las herramientas de terceros pertenecen a sus autores; consulta su repositorio para el estado, la licencia y la compatibilidad actuales. Los ejemplos y las cifras de estos documentos no están verificados de forma independiente.

</details>

## Referencias externas verificadas

Enlaces de la comunidad y del fabricante que complementan este repositorio. Se han revisado los archivos reales (README y LICENSE) de cada uno; se indica la licencia y el uso recomendado. Ninguno se integra como código en este repositorio: son referencias para estudiar, enlazar o descargar desde su origen.

### Comunicación industrial (PLC ↔ exterior)

| Recurso | URL | Licencia | Utilidad |
|---|---|---|---|
| [`python-snap7`](https://github.com/gijzelaerr/python-snap7) | gijzelaerr/python-snap7 | MIT | Librería Python pura para S7-300/400 y S7-1200/1500 (PUT/GET). Documentada, con matriz de hardware probado. |
| [`gos7`](https://github.com/robinson/gos7) | robinson/gos7 | BSD-3-Clause | Protocolo S7 en Go puro (lectura/escritura DB, marcas, E/S, temporizadores, contadores). |
| [`simatic-s7-webserver-api`](https://github.com/siemens/simatic-s7-webserver-api) | siemens/simatic-s7-webserver-api | MIT | Librería .NET oficial de Siemens para el Webserver API de S7-1500 y S7-1200 G2/1200, con tabla de compatibilidad por firmware. |
| [`HarpoS7`](https://github.com/bonk-dev/HarpoS7) | bonk-dev/HarpoS7 | MIT | Autenticación de sesiones S7 Comm Plus (challenge V16- y TLS V17+). Para integración de comunicación avanzada en C#. |
| [`dacs7`](https://github.com/proemmer/dacs7) | proemmer/dacs7 | Apache-2.0 | Lectura/escritura en S7 por RFC1006 desde .NET. |
| [`plc4x`](https://github.com/apache/plc4x) | apache/plc4x | Apache-2.0 | Adaptador de protocolos industriales (S7 entre otros) bajo la Apache Software Foundation. |

### TIA Portal y Openness

| Recurso | URL | Licencia | Utilidad |
|---|---|---|---|
| [`tia-portal-openness-code-snippets`](https://github.com/siemens/tia-portal-openness-code-snippets) | siemens/tia-portal-openness-code-snippets | MIT (fuente) / condiciones royalty-free Siemens (binarios) | Snippets oficiales de Siemens de la API de TIA Portal Openness V20 (C#): crear proyectos, generar bloques, compilar y diagnosticar. |
| [`TIA_Add-In_VCI_Git_Connector`](https://github.com/IgorCoraine/TIA_Add-In_VCI_Git_Connector) | IgorCoraine/TIA_Add-In_VCI_Git_Connector | MIT | Add-In de TIA Portal para conectar el Version Control Interface (VCI) a un repositorio Git (add/commit/pull/push). |
| [`PLCsim-Advanced-Manager`](https://github.com/jasperdekeuk/PLCsim-Advanced-Manager) | jasperdekeuk/PLCsim-Advanced-Manager | MIT | Gestor web de instancias PLCSIM Advanced (arranque, lectura/escritura de variables, snapshots). Requiere PLCSIM Advanced v5+ con licencia. |

### Edición y algoritmos SCL

| Recurso | URL | Licencia | Utilidad |
|---|---|---|---|
| [`vscode-scl`](https://github.com/Gunders89/vscode-scl) | Gunders89/vscode-scl | MIT | Soporte de lenguaje SCL y snippets para Visual Studio Code (edición de fuentes fuera de TIA Portal). |
| [`SIEMENS_SIMATIC_STEP7_Classic_Algorithms`](https://github.com/LeoSunSET/SIEMENS_SIMATIC_STEP7_Classic_Algorithms) | LeoSunSET/SIEMENS_SIMATIC_STEP7_Classic_Algorithms | MIT | Colección de algoritmos clásicos para S7 en STL/SCL (S7-300/400/1200/1500). Referencia de bloques reutilizables. |
| [`S7-Project-Explorer`](https://github.com/enlyze/S7-Project-Explorer) | enlyze/S7-Project-Explorer | MIT | Abre proyectos STEP 7 (.s7p, S7-300/400), navega variables y exporta CSV. Útil para documentar equipos legacy. |

> **Licencias desconocidas o copyleft:** algunos proyectos de interés (bloques MQTT en SCL, WinCC Unified, generadores de código vía Openness) tienen licencia no declarada o GPL/AGPL. Por política de este repositorio (MIT) no se integran como código; se listan solo como referencia externa.

## Cómo usar un recurso

1. **Elige** el recurso en el [índice](#índice-de-recursos) y lee su `README.md`: interfaz, ejemplo y limitaciones.
2. **Respeta las dependencias**: por ejemplo, `FB_Motor` necesita `UDT_Motor` importado antes.
3. **Importa el `.xml` con Openness**: TIA Portal no tiene «Importar» en el árbol para estos archivos. Usa [`tools/import-udt/`](./tools/import-udt/README.md); los 5 UDT entran en un proyecto V20 por defecto y compilan con 0 errores y 0 avisos. Alternativa no comprobada: el espacio de trabajo VCI de V20.
4. **Prueba en simulación** (PLCSIM o un equipo de pruebas) antes de acercarlo a una instalación real.

> `FB_AlarmLatch` y `FC_Escalado` incluyen XML exportado y su **reimportación desde cero se verificó el 2026-12-10** en un proyecto V20 limpio (CPU 1513), compilando con 0 errores y 0 avisos. Los 5 UDT sí se han importado desde cero y compilan en V20; no se ha ejecutado su lógica en PLCSIM. Los otros 19 no tienen bloque probado: son fichas de diseño sin artefacto. No usar recursos de esta biblioteca en producción sin validación independiente.

¿No sabes por dónde empezar? Sigue una [ruta de aprendizaje](docs/rutas/) según tu nivel, consulta el [glosario ES↔EN](docs/glosario.md) cuando un término se te cruce y las [preguntas frecuentes](docs/faq.md) antes de abrir un issue. Para formarte fuera del repo: [vídeos y formación curada](docs/videos.md).
>
> **Recursos con fuentes y evidencias de simulación:** [`FB_AlarmLatch`](./bloques-de-funcion/fb-alarm-latch/) y [`FC_Escalado`](./bloques-de-funcion/fc-escalado/) incluyen SCL y XML, con registros de pruebas V20/PLCSIM. Para conectar un agente de IA a TIA Portal, empieza por la [guía de conexión profesional V20](./ia-tia-portal/guias/conexion-profesional-v20.md).

## Contribuir

Una aportación es una carpeta con su `README.md` y, cuando esté exportado, el `.xml`.

- Pasos detallados, pensados para quien viene del mundo PLC: [`CONTRIBUTING.md`](./CONTRIBUTING.md).
- Convenciones de nombres, prefijos, README y compatibilidad: [`STYLE.md`](./STYLE.md).
- Plantilla del README de cada recurso: [`_plantillas/README-recurso.md`](./_plantillas/README-recurso.md).
- Al subir un recurso, regenera [`CATALOG.md`](./CATALOG.md) con `python3 scripts/generate_catalog.py` y commitea el resultado con el estado y las versiones realmente probadas.
- Si prefieres no usar Git, abre un [issue](https://github.com/iagorobo24-hub/awesome-tia-portal/issues/new/choose) con tu propuesta.

Convención de carpetas: una carpeta en minúsculas con guiones por recurso (`udt-motor/`, `fb-analog-input/`); dentro de TIA Portal, nombres con prefijo (`UDT_`, `FB_`, `FC_`, `Faceplate_`, `Pantalla_`).

## Límites conocidos

- **XML a mano, no exportado**: los 5 UDT llevan un XML escrito a mano que se importa en un proyecto V20 limpio y compila con 0 errores y 0 avisos; no se ha ejecutado la lógica ni probado otra versión. Los XML de `FB_AlarmLatch` y `FC_Escalado` salen de TIA Portal y su **reimportación desde cero se verificó el 2026-12-10** en un proyecto V20 limpio (CPU 1513), compilando con 0 errores y 0 avisos. No se extienden estas evidencias al resto de diseños ni a una máquina real.
- Los **ejemplos SCL** de los README son ilustrativos y no se han ejecutado; revisa casos límite (parada, fallo, reset, rangos nulos) antes de copiarlos.
- Algunas piezas tienen **dependencias o requisitos sin resolver**: `UDT_Alarm` y `Pantalla de Alarmas` necesitan un gestor de alarmas que no se incluye; `plantilla-maquina-simple` indica un panel Basic mientras otros faceplates declaran limitaciones en Basic.
- Las **plantillas de proyecto** hablan de un archivo de proyecto comprimido, pero el repositorio excluye archivos de proyecto completos (`.gitignore`).
- La validación automática (`scripts/validate-resources.sh`, ejecutada por el workflow de GitHub Actions en los pull requests) solo comprueba la existencia de README y XML.
- La compatibilidad con otras versiones (V18/V19) y con S7-1200 frente a S7-1500 está anotada por la autoría y **no verificada**.
- Esto es material de apoyo, no un sistema certificado: validar cualquier bloque antes de usarlo en una instalación es responsabilidad de quien lo usa.

## Estructura del proyecto

```text

tipos-de-datos/            UDTs (una carpeta por recurso, con README.md)
bloques-de-funcion/        FB y FC (fb-alarm-latch incluye fuente SCL + evidencia)
bloques-de-organizacion/   OB
hmi/                       faceplates, pantallas y plantilla de navegación
plantillas-de-proyecto/    estructuras base de proyecto
snippets/                  patrones SCL pequeños reutilizables
ia-tia-portal/             guías (incluye conexión profesional V20) y fichas de IA + TIA Portal
_plantillas/               plantilla de README y de tabla VAT para nuevos recursos
assets/                    ilustración de portada (generada, no es captura de TIA)
scripts/                   validación, catálogo auto-generado y revisión de enlaces
.github/                   workflow de validación y plantillas de issues/PR
docs/                      gráficos, rutas de aprendizaje, glosario, FAQ, vídeos, hoja de ruta y referencias
CATALOG.md                 índice y estado de cada recurso
MATRIZ-TRAZABILIDAD.md     qué hay realmente en cada carpeta: fuente, compilación, ejecución y evidencia
CONTRIBUTING.md  STYLE.md  guía de contribución y de estilo
```

## Licencia

[MIT](./LICENSE). Las herramientas de terceros descritas en `ia-tia-portal/` tienen sus propias licencias.

---

<div align="center">

<sub>Proyecto personal de la comunidad, no afiliado a Siemens. Siemens, SIMATIC y TIA Portal son marcas de sus propietarios.</sub>

</div>
