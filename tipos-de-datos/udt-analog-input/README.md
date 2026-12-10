---
level: basico
name: UDT_AnalogInput
type: udt
tia_version: V20
tia_compat: [V20]
plc_family: [s7-1500]
depends_on: []
used_by: [bloques-de-funcion/fb-analog-input, hmi/faceplate-analog]
tags: [analogica, escalado, alarmas, udt]
status: imported
source: [xml-manual]
build: 0 errores y 0 avisos
---
<span class="badge badge--imported">📦 Importable</span>

> **Estado: ficha de diseño con XML importable.** La carpeta incluye `udt-analog-input.xml`, escrito a mano con el formato SIMATIC ML de Openness a partir de esta ficha. **Se ha validado la importación en TIA Portal V20** (cultura `en-US`, que existe en un proyecto por defecto) **y la compilación del PLC con 0 errores y 0 avisos**; **no se ha probado en ejecución**. Las interfaces y ejemplos siguientes son propuestas sin prueba funcional.

# UDT_AnalogInput

> Estructura unificada para el procesamiento de una entrada analógica: valor raw, escalado a unidades de ingeniería, alarmas HH/H/L/LL y diagnóstico.

**Tipo:** `UDT`
**Versión TIA Portal:** V20 *(verificado en V20; V18 y V19 no comprobados)*
**Familia PLC:** S7-1500 *(verificado en S7-1500; S7-1200 no comprobado)*

---

## ¿Qué problema resuelve?

Cada entrada analógica se acaba tratando "a mano": leer el raw, escalarlo, comprobar 4 niveles de alarma, vigilar cable cortado, filtrar… y se hace distinto en cada proyecto. Este UDT define **una única interfaz estándar** que el `FB_AnalogInput` consume, el HMI enlaza directamente y permite reutilizar entre proyectos sin tener que reaprender variables.

Cubre todo el ciclo de vida del valor: desde el INT raw hasta el REAL escalado con alarmas, calidad y configuración.

---

## Variables / Interfaz

El UDT está organizado en 6 sub-estructuras para separar claramente raw, escalado, alarmas, diagnóstico y configuración.

### `Raw` — valor crudo de entrada

| Variable | Tipo | Descripción |
|---|---|---|
| `iValorRaw` | INT | Valor crudo del módulo analógico (típicamente 0-27648) |
| `xCalidadOK` | BOOL | `TRUE` si el módulo reporta calidad válida |

### `Procesado` — valor en unidades de ingeniería

| Variable | Tipo | Descripción |
|---|---|---|
| `rValor` | REAL | Valor escalado y filtrado en unidades de ingeniería |
| `rValorMin` | REAL | Mínimo histórico desde último reset |
| `rValorMax` | REAL | Máximo histórico desde último reset |
| `rValorMedio` | REAL | Media móvil del valor |
| `sUnidad` | STRING[10] | Unidad de ingeniería (ej: "ºC", "bar", "m³/h") |

### `Escalado` — parámetros de escalado lineal

| Variable | Tipo | Descripción |
|---|---|---|
| `rRangoMinIng` | REAL | Valor mínimo en unidades de ingeniería |
| `rRangoMaxIng` | REAL | Valor máximo en unidades de ingeniería |
| `iRangoMinRaw` | INT | Valor raw equivalente al mínimo (típico 0 para 0-10V, 5530 para 4-20mA) |
| `iRangoMaxRaw` | INT | Valor raw equivalente al máximo (típico 27648) |

### `Alarmas` — 4 niveles + estado

| Variable | Tipo | Descripción |
|---|---|---|
| `xAlarmaHH` | BOOL | Alarma muy alta activa |
| `xAlarmaH` | BOOL | Alarma alta activa |
| `xAlarmaL` | BOOL | Alarma baja activa |
| `xAlarmaLL` | BOOL | Alarma muy baja activa |
| `rLimiteHH` | REAL | Umbral muy alto |
| `rLimiteH` | REAL | Umbral alto |
| `rLimiteL` | REAL | Umbral bajo |
| `rLimiteLL` | REAL | Umbral muy bajo |
| `rHisteresis` | REAL | Histéresis aplicada al desactivar las alarmas |

### `Diagnostico` — estado del canal

| Variable | Tipo | Descripción |
|---|---|---|
| `xCableCortado` | BOOL | Detectado cable cortado (raw fuera de rango bajo en 4-20mA) |
| `xFueraRango` | BOOL | Valor fuera del rango configurado |
| `xSimulacion` | BOOL | Canal en modo simulación (no usa el raw) |
| `rValorSimulado` | REAL | Valor que se inyecta cuando `xSimulacion = TRUE` |

### `Config` — parámetros de comportamiento

| Variable | Tipo | Descripción |
|---|---|---|
| `rConstanteFiltro` | REAL | Constante del filtro pasa-baja (0.0 = sin filtrado, 1.0 = máximo) |
| `tDelayAlarma` | TIME | Retardo antes de activar una alarma (anti-ruido) |
| `xHabilitado` | BOOL | Habilita/deshabilita todo el procesamiento |

---

## Cómo importarlo en TIA Portal

`udt-analog-input.xml` se escribió a mano con el formato SIMATIC ML de Openness, a partir de la tabla de
variables de arriba. No es una exportación de TIA Portal. Usa la cultura `en-US`, que existe en cualquier
proyecto TIA Portal por defecto, por lo que **importa sin añadir idiomas**. Se importó en un proyecto
V20 desechable y el PLC compiló con 0 errores y 0 avisos; trátalo como un borrador (no probado en
ejecución).

1. En TIA Portal V20, abre un proyecto desechable.
2. Importa `udt-analog-input.xml` con Openness, no con un clic en el árbol: TIA Portal V20 no tiene
   «Importar» para tipos de datos PLC. Usa `tools/import-udt/`:
   `powershell -File tools/import-udt/Import-Udt.ps1 -Xml udt-analog-input.xml -Project C:\Proyectos\Demo.ap20`.
   Alternativa sin comprobar: el espacio de trabajo VCI de V20.
3. Comprueba que aparece el UDT con sus sub-estructuras y compila.
4. Si la importación falla, compara con el UDT creado a mano en TIA y abre un issue con el error
   exacto.

> Este borrador no cubre la reimportación limpia que sigue pendiente en la
> [matriz de trazabilidad](../../MATRIZ-TRAZABILIDAD.md).

---

## Ejemplo de uso

Declara una variable del tipo `UDT_AnalogInput` por cada canal de la instalación dentro de un DB de "Analógicas":

```text

DB_Analogicas.AI01_TempReactor : UDT_AnalogInput
DB_Analogicas.AI02_PresionLinea : UDT_AnalogInput
```

Pásala al `FB_AnalogInput` (próximamente en el repo) que se encarga del escalado, filtrado y alarmas:

```scl

"FB_AnalogInput"(
    iValorCrudo := %IW64,
    Analog := "DB_Analogicas".AI01_TempReactor
);
```

Y enlaza la sub-estructura entera al faceplate analógico del HMI con un único *binding*.

---

## Notas / Limitaciones conocidas

- Los rangos `Raw` están pensados para módulos con resolución estándar de TIA Portal (0-27648). Para módulos de alta resolución (-32768 a 32767) hay que ajustar los límites en `Escalado.iRangoMinRaw` / `iRangoMaxRaw`.
- Los valores `rValorMin`, `rValorMax`, `rValorMedio` se calculan en el `FB_AnalogInput` — el UDT solo los aloja.
- Para entradas 4-20mA usar `iRangoMinRaw := 5530` (equivalente a 4mA) para que el cable cortado se detecte correctamente.
- `Procesado.rValorMin`, `rValorMax` y `Diagnostico.xSimulacion` deberían ser retentivos en el DB que aloje las instancias.

---

## Autor

**GitHub:** [@iagorobo24-hub](https://github.com/iagorobo24-hub)
