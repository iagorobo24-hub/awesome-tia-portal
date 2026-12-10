---
level: medio
name: UDT_Alarm
type: udt
tia_version: V20
tia_compat: [V20]
plc_family: [s7-1500]
depends_on: []
used_by: [hmi/pantalla-alarmas]
tags: [alarma, ack, udt]
status: imported
source: [xml-manual]
build: 0 errores y 0 avisos
---
<span class="badge badge--imported">📦 Importable</span>

> **Estado: ficha de diseño con XML importable.** La carpeta incluye `udt-alarm.xml`, escrito a mano con el formato SIMATIC ML de Openness a partir de esta ficha. **Se ha validado la importación en TIA Portal V20** (cultura `en-US`, que existe en un proyecto por defecto) **y la compilación del PLC con 0 errores y 0 avisos**; **no se ha probado en ejecución**. Las interfaces y ejemplos siguientes son propuestas sin prueba funcional.

# UDT_Alarm

> Estructura unificada para una alarma — activación, reconocimiento, timestamp, prioridad y texto descriptivo.

**Tipo:** `UDT`
**Versión TIA Portal:** V20 *(verificado en V20; V18 y V19 no comprobados)*
**Familia PLC:** S7-1500 *(verificado en S7-1500; S7-1200 no comprobado)*

---

## ¿Qué problema resuelve?

Las alarmas en TIA Portal se gestionan típicamente con bits sueltos en una marca o DB. Eso funciona, pero deja sin resolver: ¿cuándo se activó?, ¿está reconocida?, ¿qué prioridad tiene?, ¿qué texto se muestra al operario?

`UDT_Alarm` reúne en una única estructura toda la información que el operador necesita ver y que el sistema necesita gestionar (filtros, históricos, ack). Un array de `UDT_Alarm` da una **lista de alarmas estandarizada**, fácil de filtrar en HMI y exportar a histórico.

---

## Variables / Interfaz

| Variable | Tipo | Descripción |
|---|---|---|
| `xActiva` | BOOL | Condición de alarma actualmente cumplida |
| `xReconocida` | BOOL | El operador la ha reconocido (ack) |
| `xNueva` | BOOL | Activa **y** sin reconocer — la que se muestra parpadeando en HMI |
| `xMemorizada` | BOOL | Fue activa pero ya no lo está (queda en histórico hasta que se reconozca) |
| `dtTimestamp` | DTL | Marca de tiempo del momento en que se activó |
| `dtTimestampAck` | DTL | Marca de tiempo del reconocimiento |
| `iPrioridad` | INT | 1 = baja · 2 = media · 3 = alta · 4 = crítica |
| `sTexto` | STRING[80] | Texto descriptivo mostrado al operador |
| `sFuente` | STRING[40] | Origen / equipo de la alarma (ej: "M01_Bomba", "AI01_TempReactor") |
| `iCodigo` | INT | Código numérico interno de la alarma (para filtros y trazabilidad) |

---

## Cómo importarlo en TIA Portal

`udt-alarm.xml` se escribió a mano con el formato SIMATIC ML de Openness, a partir de la tabla de
variables de arriba. No es una exportación de TIA Portal. Usa la cultura `en-US`, que existe en cualquier
proyecto TIA Portal por defecto, por lo que **importa sin añadir idiomas**. Se importó en un proyecto
V20 desechable y el PLC compiló con 0 errores y 0 avisos; trátalo como un borrador (no probado en
ejecución).

1. En TIA Portal V20, abre un proyecto desechable.
2. Importa `udt-alarm.xml` con Openness, no con un clic en el árbol: TIA Portal V20 no tiene
   «Importar» para tipos de datos PLC. Usa `tools/import-udt/`:
   `powershell -File tools/import-udt/Import-Udt.ps1 -Xml udt-alarm.xml -Project C:\Proyectos\Demo.ap20`.
   Alternativa sin comprobar: el espacio de trabajo VCI de V20.
3. Comprueba que aparece el UDT con sus sub-estructuras y compila.
4. Si la importación falla, compara con el UDT creado a mano en TIA y abre un issue con el error
   exacto.

> Este borrador no cubre la reimportación limpia que sigue pendiente en la
> [matriz de trazabilidad](../../MATRIZ-TRAZABILIDAD.md).

---

## Ejemplo de uso

Lo más habitual es declarar un **array de alarmas** dentro de un DB global:

```text

DB_Alarmas.aLista : ARRAY[1..256] OF UDT_Alarm
```

Asigna cada alarma del proyecto a un índice fijo y rellena los textos en el OB de arranque (`OB100`):

```scl

"DB_Alarmas".aLista[1].sTexto    := 'Térmico bomba principal disparado';
"DB_Alarmas".aLista[1].sFuente   := 'M01_BombaPrincipal';
"DB_Alarmas".aLista[1].iPrioridad := 3;
```

Después en el OB de programa enlazas la condición:

```scl

"DB_Alarmas".aLista[1].xActiva := "DB_Equipos".M01_BombaPrincipal.Fallos.xTermico;
```

Un FB transversal (`FB_AlarmManager`, no incluido en este repo) se encarga de:

- Detectar flancos de subida → rellenar `dtTimestamp`, marcar `xNueva`
- Procesar el ack → rellenar `dtTimestampAck`, limpiar `xNueva`
- Mantener `xMemorizada` hasta el ack final

---

## Notas / Limitaciones conocidas

- El timestamp `DTL` se rellena con `RD_LOC_T` o `RD_SYS_T` desde el FB gestor (no se autorrellena).
- `iPrioridad` es un INT por simplicidad; si prefieres un ENUM dedicado tendrás que cambiarlo después de exportar.
- Para alarmas analógicas con histéresis y delay (HH/H/L/LL), úsalo combinado con `UDT_AnalogInput` que ya gestiona los flags — un solo `UDT_Alarm` por nivel.

---

## Autor

**GitHub:** [@iagorobo24-hub](https://github.com/iagorobo24-hub)
