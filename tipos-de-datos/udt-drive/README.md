---
level: medio
name: UDT_Drive
type: udt
tia_version: V20
tia_compat: [V20]
plc_family: [s7-1500]
depends_on: []
used_by: []
tags: [variador, drive, udt]
status: imported
source: [xml-manual]
build: 0 errores y 0 avisos
---
<span class="badge badge--imported">📦 Importable</span>

> **Estado: ficha de diseño con XML importable.** La carpeta incluye `udt-drive.xml`, escrito a mano con el formato SIMATIC ML de Openness a partir de esta ficha. **Se ha validado la importación en TIA Portal V20** (cultura `en-US`, que existe en un proyecto por defecto) **y la compilación del PLC con 0 errores y 0 avisos**; **no se ha probado en ejecución**. Las interfaces y ejemplos siguientes son propuestas sin prueba funcional.

# UDT_Drive

> Estructura unificada para variadores de frecuencia (VFD) — comando, lectura, fallos comunes y configuración base.

**Tipo:** `UDT`
**Versión TIA Portal:** V20 *(verificado en V20; V18 y V19 no comprobados)*
**Familia PLC:** S7-1500 *(verificado en S7-1500; S7-1200 no comprobado)*

---

## ¿Qué problema resuelve?

Cada fabricante (Siemens G120/V20, ABB, Schneider, Yaskawa…) tiene su propio mapa de control word, status word y registros de fallo. Pero el 95% de las máquinas usan **siempre los mismos comandos básicos**: marcha, paro, sentido, consigna, lectura de velocidad y un puñado de fallos típicos.

`UDT_Drive` define una **capa de abstracción genérica del variador** que la lógica de máquina consume sin preocuparse del fabricante. Un FB específico por marca traduce entre el UDT y el telegrama propio del variador (PROFIBUS/PROFINET/Modbus).

---

## Variables / Interfaz

### `Comando` — escrituras desde la lógica/HMI

| Variable | Tipo | Descripción |
|---|---|---|
| `xMarcha` | BOOL | Comando de marcha |
| `xParo` | BOOL | Comando de paro (rampa) |
| `xParoRapido` | BOOL | Comando de paro rápido (rampa corta o por inercia) |
| `xReset` | BOOL | Reset de fallos |
| `xSentidoInverso` | BOOL | `FALSE` = adelante · `TRUE` = atrás |
| `xModoAuto` | BOOL | Modo auto (consigna desde lógica) o manual (consigna desde HMI) |
| `rConsignaVelocidad` | REAL | Consigna de velocidad en % o Hz (según `Config.eUnidadVelocidad`) |
| `rConsignaTorque` | REAL | Consigna de par en % (si el variador admite control de par) |

### `Estado` — lecturas reales del variador

| Variable | Tipo | Descripción |
|---|---|---|
| `xEnMarcha` | BOOL | Variador en marcha (motor energizado) |
| `xParado` | BOOL | Variador parado |
| `xListo` | BOOL | Listo para arrancar (sin fallos, alimentación OK) |
| `xFallo` | BOOL | Fallo activo |
| `xSentidoActual` | BOOL | Sentido actual de giro |
| `xConsignaAlcanzada` | BOOL | Velocidad real ≈ consigna |
| `rVelocidadActual` | REAL | Velocidad real (% o Hz) |
| `rTorqueActual` | REAL | Par real (%) |
| `rCorrienteActual` | REAL | Corriente del motor (A) |
| `rTension` | REAL | Tensión del bus DC (V) |
| `rPotencia` | REAL | Potencia activa (kW) |

### `Fallos` — fallos genéricos

| Variable | Tipo | Descripción |
|---|---|---|
| `xFalloComunicacion` | BOOL | Pérdida de comunicación con el variador |
| `xSobreCorriente` | BOOL | Disparo por sobrecorriente |
| `xSobreTension` | BOOL | Sobretensión en el bus DC |
| `xSubTension` | BOOL | Subtensión / fallo de red |
| `xSobreTemperatura` | BOOL | Variador o motor en sobretemperatura |
| `xFalloMotor` | BOOL | Fallo en el motor (cortocircuito, fuga a tierra) |
| `iCodigoFalloVendor` | INT | Código de fallo crudo del fabricante (para diagnóstico avanzado) |

### `Diagnostico` — métricas

| Variable | Tipo | Descripción |
|---|---|---|
| `rHorasFuncionamiento` | REAL | Horas acumuladas con el variador en marcha |
| `diArranques` | DINT | Contador de arranques |
| `sEstado` | STRING[40] | Texto del estado actual |

### `Config` — parámetros

| Variable | Tipo | Descripción |
|---|---|---|
| `rVelocidadMaxima` | REAL | Velocidad máxima permitida (% o Hz) |
| `rRampaAceleracion` | REAL | Rampa de aceleración (segundos para llegar al 100%) |
| `rRampaDeceleracion` | REAL | Rampa de deceleración (segundos del 100% a 0) |
| `eUnidadVelocidad` | INT | 0 = porcentaje, 1 = Hz, 2 = RPM |

---

## Cómo importarlo en TIA Portal

`udt-drive.xml` se escribió a mano con el formato SIMATIC ML de Openness, a partir de la tabla de
variables de arriba. No es una exportación de TIA Portal. Usa la cultura `en-US`, que existe en cualquier
proyecto TIA Portal por defecto, por lo que **importa sin añadir idiomas**. Se importó en un proyecto
V20 desechable y el PLC compiló con 0 errores y 0 avisos; trátalo como un borrador (no probado en
ejecución).

1. En TIA Portal V20, abre un proyecto desechable.
2. Importa `udt-drive.xml` con Openness, no con un clic en el árbol: TIA Portal V20 no tiene
   «Importar» para tipos de datos PLC. Usa `tools/import-udt/`:
   `powershell -File tools/import-udt/Import-Udt.ps1 -Xml udt-drive.xml -Project C:\Proyectos\Demo.ap20`.
   Alternativa sin comprobar: el espacio de trabajo VCI de V20.
3. Comprueba que aparece el UDT con sus sub-estructuras y compila.
4. Si la importación falla, compara con el UDT creado a mano en TIA y abre un issue con el error
   exacto.

> Este borrador no cubre la reimportación limpia que sigue pendiente en la
> [matriz de trazabilidad](../../MATRIZ-TRAZABILIDAD.md).

---

## Ejemplo de uso

Una variable por cada variador:

```text

DB_Variadores.D01_BombaPrincipal : UDT_Drive
DB_Variadores.D02_VentiladorRefri : UDT_Drive
```

Pásalo al FB específico del fabricante (ej: `FB_DriveG120`, no incluido en este repo aún) que se ocupa del telegrama PROFINET:

```scl

"FB_DriveG120"(
    HwId := 271,                 // HW identifier del telegrama
    Drive := "DB_Variadores".D01_BombaPrincipal
);
```

Y desde el HMI enlazas el faceplate al UDT entero — el faceplate es **el mismo** para cualquier variador.

---

## Notas / Limitaciones conocidas

- Esta es una **capa de abstracción genérica**. La traducción al telegrama específico del variador (control word, status word) la hace un FB específico por fabricante (no incluido en este UDT).
- `Estado.rTension`, `rPotencia` y `Estado.rTorqueActual` no todos los variadores los exponen — déjalos a 0.0 si no aplica.
- Para variadores en modo control de par, `Comando.rConsignaTorque` tiene prioridad sobre `rConsignaVelocidad`.
- `Diagnostico.rHorasFuncionamiento` y `diArranques` deberían ser retentivos.

---

## Autor

**GitHub:** [@iagorobo24-hub](https://github.com/iagorobo24-hub)
