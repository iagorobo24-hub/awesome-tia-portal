---
level: basico
name: UDT_Valve
type: udt
tia_version: V20
tia_compat: [V20]
plc_family: [s7-1500]
depends_on: []
used_by: [bloques-de-funcion/fb-valve, hmi/faceplate-valve]
tags: [valvula, control, udt]
status: imported
source: [xml-manual]
build: 0 errores y 0 avisos
---
<span class="badge badge--imported">📦 Importable</span>

> **Estado: ficha de diseño con XML importable.** La carpeta incluye `udt-valve.xml`, escrito a mano con el formato SIMATIC ML de Openness a partir de esta ficha. **Se ha validado la importación en TIA Portal V20** (cultura `en-US`, que existe en un proyecto por defecto) **y la compilación del PLC con 0 errores y 0 avisos**; **no se ha probado en ejecución**. Las interfaces y ejemplos siguientes son propuestas sin prueba funcional.

# UDT_Valve

> Estructura unificada para válvulas digitales (todo/nada) con feedback de posición y vigilancia de timeout.

**Tipo:** `UDT`
**Versión TIA Portal:** V20 *(verificado en V20; V18 y V19 no comprobados)*
**Familia PLC:** S7-1500 *(verificado en S7-1500; S7-1200 no comprobado)*

---

## ¿Qué problema resuelve?

Las válvulas digitales aparecen en cualquier proceso. Cada programador termina creando su propia mezcla de marcas para "abrir/cerrar" + "feedback" + "fallo timeout" + "modo manual"… y el HMI se queda enlazado a 10 variables sueltas.

`UDT_Valve` define la interfaz estándar para una válvula digital (con o sin feedback): comando, estado, fallos, diagnóstico y configuración. El `FB_Valve` la consume, el faceplate de HMI se enlaza con un único *binding* y todo encaja igual de un proyecto al siguiente.

---

## Variables / Interfaz

El UDT está organizado en 5 sub-estructuras.

### `Comando` — escrituras desde la lógica/HMI

| Variable | Tipo | Descripción |
|---|---|---|
| `xAbrir` | BOOL | Comando de apertura |
| `xCerrar` | BOOL | Comando de cierre |
| `xReset` | BOOL | Pulso para reconocer/borrar fallos |
| `xModoAuto` | BOOL | `TRUE` = modo automático · `FALSE` = manual (HMI) |

### `Estado` — estado real de la válvula

| Variable | Tipo | Descripción |
|---|---|---|
| `xAbierta` | BOOL | Confirmada abierta (feedback final de carrera) |
| `xCerrada` | BOOL | Confirmada cerrada (feedback final de carrera) |
| `xEnMovimiento` | BOOL | Comandada pero aún sin confirmar posición destino |
| `xListo` | BOOL | Sin fallos activos y disponible |
| `xFallo` | BOOL | OR de todos los fallos individuales |
| `xModoAutoActivo` | BOOL | Refleja en qué modo está operando realmente |

### `Fallos` — desglose para diagnóstico

| Variable | Tipo | Descripción |
|---|---|---|
| `xTimeoutAbrir` | BOOL | No se confirmó la apertura dentro de `Config.tTimeoutAbrir` |
| `xTimeoutCerrar` | BOOL | No se confirmó el cierre dentro de `Config.tTimeoutCerrar` |
| `xPosicionInvalida` | BOOL | Feedback de abierta y cerrada activos simultáneamente (cableado o final de carrera roto) |
| `xParadaEmergencia` | BOOL | Cadena de seguridad / seta abierta |

### `Diagnostico` — métricas y texto

| Variable | Tipo | Descripción |
|---|---|---|
| `diCiclos` | DINT | Contador de ciclos de apertura desde la puesta en marcha |
| `tTiempoUltimoMovimiento` | TIME | Duración del último movimiento (ayuda a detectar desgaste) |
| `sEstado` | STRING[40] | Texto descriptivo del estado actual |

### `Config` — parámetros de comportamiento

| Variable | Tipo | Descripción |
|---|---|---|
| `tTimeoutAbrir` | TIME | Tiempo máximo esperando feedback de abierta |
| `tTimeoutCerrar` | TIME | Tiempo máximo esperando feedback de cerrada |
| `xRequiereFeedback` | BOOL | `FALSE` = válvula sin finales de carrera (no se vigila timeout) |

---

## Cómo importarlo en TIA Portal

`udt-valve.xml` se escribió a mano con el formato SIMATIC ML de Openness, a partir de la tabla de
variables de arriba. No es una exportación de TIA Portal. Usa la cultura `en-US`, que existe en cualquier
proyecto TIA Portal por defecto, por lo que **importa sin añadir idiomas**. Se importó en un proyecto
V20 desechable y el PLC compiló con 0 errores y 0 avisos; trátalo como un borrador (no probado en
ejecución).

1. En TIA Portal V20, abre un proyecto desechable.
2. Importa `udt-valve.xml` con Openness, no con un clic en el árbol: TIA Portal V20 no tiene
   «Importar» para tipos de datos PLC. Usa `tools/import-udt/`:
   `powershell -File tools/import-udt/Import-Udt.ps1 -Xml udt-valve.xml -Project C:\Proyectos\Demo.ap20`.
   Alternativa sin comprobar: el espacio de trabajo VCI de V20.
3. Comprueba que aparece el UDT con sus sub-estructuras y compila.
4. Si la importación falla, compara con el UDT creado a mano en TIA y abre un issue con el error
   exacto.

> Este borrador no cubre la reimportación limpia que sigue pendiente en la
> [matriz de trazabilidad](../../MATRIZ-TRAZABILIDAD.md).

---

## Ejemplo de uso

```text

DB_Equipos.V01_AguaEntrada : UDT_Valve
DB_Equipos.V02_DescargaTanque : UDT_Valve
```

Desde el `FB_Valve`:

```scl

"FB_Valve"(
    xFeedbackAbierta := %I1.0,
    xFeedbackCerrada := %I1.1,
    Valve := "DB_Equipos".V01_AguaEntrada,
    qSolenoideAbrir => %Q1.0,
    qSolenoideCerrar => %Q1.1
);
```

---

## Notas / Limitaciones conocidas

- Pensado para **válvulas todo/nada** con dos finales de carrera. Para válvulas reguladoras (analógicas) hay un UDT específico previsto (`UDT_ValveAnalog`, no incluido aún).
- Para válvulas de **simple efecto** con resorte, deja `qSolenoideCerrar` desconectado y configura `xRequiereFeedback := FALSE` si no hay final de carrera de cerrada.
- `Diagnostico.diCiclos` debería marcarse como retentivo.
- El campo `xPosicionInvalida` se activa con un retardo de 1s para evitar falsos positivos durante el movimiento.

---

## Autor

**GitHub:** [@iagorobo24-hub](https://github.com/iagorobo24-hub)
