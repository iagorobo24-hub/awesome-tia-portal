# import-udt — importar un UDT por Openness

Importa un `.xml` de tipo de datos PLC (SimaticML) en un proyecto de TIA Portal,
compila el PLC y dice el resultado. Usa la API tipada de Openness con
`TiaPortalMode.WithoutUserInterface`, así que no necesita la interfaz abierta.

¿Por qué hace falta? Porque TIA Portal V20 **no tiene «Importar» en el menú del
árbol** para tipos de datos PLC ni para bloques. La importación de XML es una
función de la API Openness, no un comando de la interfaz.

## Requisitos

- Windows.
- TIA Portal V20 instalado **con Openness**. `Siemens.Engineering.dll` (la API)
  viene con esa instalación; la herramienta la busca en
  `C:\Program Files\Siemens\Automation\Portal V20\PublicAPI\V20\`.
- Tu usuario en el grupo `Siemens TIA Openness`.
- PowerShell 5.1 (viene con Windows) y el compilador `csc.exe` de .NET Framework
  4.x (también viene con Windows). **No hay nada que instalar.**

La primera vez, el lanzador compila `ImportUdt.cs` en `%TEMP%\import-udt\`.

## Uso

En un proyecto que ya existe. **Ciérralo antes en la interfaz de TIA**: Openness
no puede abrir un proyecto que otra sesión tiene abierto.

```powershell
.\Import-Udt.ps1 -Xml ..\..\tipos-de-datos\udt-motor\udt-motor.xml -Project C:\Proyectos\Demo.ap20
```

En un proyecto nuevo, con una CPU 1513:

```powershell
.\Import-Udt.ps1 -Xml ..\..\tipos-de-datos\udt-motor\udt-motor.xml -New C:\Temp\MiPrueba
```

Opciones:

| Opción | Para qué |
|---|---|
| `-Xml` | Archivo `.xml` del tipo. Obligatorio. |
| `-Project` | Proyecto `.ap20` existente y cerrado en la interfaz. |
| `-New` | Carpeta donde crear un proyecto nuevo. |
| `-Name` | Nombre del proyecto nuevo. Por defecto, el de la carpeta. |
| `-Cpu` | Referencia de la CPU para `-New`. Por defecto, `6ES7 513-1AM03-0AB0/V3.1`. |
| `-Plc` | Nombre del PLC donde importar. Por defecto, el primero que encuentre. |
| `-Attach` | Se conecta a un TIA Portal ya abierto y usa el proyecto que tiene abierto. No lo cierra al terminar. |
| `-PortalVersion` | Versión de TIA Portal. Por defecto, `20`. |

Con `-Attach` no hace falta cerrar TIA. Abre tu proyecto en la interfaz, lanza el
comando y refresca el árbol (F5) para ver el tipo nuevo:

```powershell
.\Import-Udt.ps1 -Xml ..\..\tipos-de-datos\udt-motor\udt-motor.xml -Attach
```

Si el `.xml` contiene un tipo que ya existe, se sobrescribe (`ImportOptions.Override`).

## Códigos de salida

| Código | Significado |
|:---:|---|
| `0` | Tipo importado y PLC compilado sin errores. |
| `1` | La compilación devuelve errores. Se listan con su ruta y su descripción. |
| `2` | Error de uso, de entorno, o importación rechazada por TIA. |

## Qué comprobamos

El **2026-12-10**, con TIA Portal V20 y `udt-motor.xml`:

- Proyecto nuevo (`-New`) con CPU `6ES7 513-1AM03-0AB0/V3.1`: importa
  `UDT_Motor` y compila con **0 errores y 0 avisos**.
- Proyecto existente (`-Project`): igual, **0 errores y 0 avisos**.
- Un `.xml` inválido devuelve código `2` y explica el error de TIA; un archivo
  que no existe devuelve `2` antes de arrancar TIA.
- Modo `-Attach` con TIA Portal V20 abierto y el proyecto cargado: importa y
  compila con 0 errores y 0 avisos.

No se ha probado con otros tipos de datos, con V18/V19 ni con S7-1200.

## Archivos

- `Import-Udt.ps1` — lanzador. Compila si hace falta y ejecuta.
- `ImportUdt.cs` — el importador. Es el único archivo que sabe de Openness.
