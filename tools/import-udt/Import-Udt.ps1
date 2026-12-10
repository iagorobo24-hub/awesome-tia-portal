<#
Importa un tipo de datos PLC (.xml de SimaticML) en un proyecto de TIA Portal
con la API Openness. Compila el PLC y devuelve un codigo de salida distinto de
cero si algo falla.

No hay nada que instalar: usa el compilador C# que viene con Windows
(csc.exe) y la DLL de Openness que instala TIA Portal.

Ejemplos:

  # En un proyecto que ya existe (cierralo antes en la interfaz de TIA)
  .\Import-Udt.ps1 -Xml ..\..\tipos-de-datos\udt-motor\udt-motor.xml -Project C:\Proyectos\Demo.ap20

  # En un proyecto nuevo, con una CPU 1513
  .\Import-Udt.ps1 -Xml ..\..\tipos-de-datos\udt-motor\udt-motor.xml -New C:\Temp\MiPrueba

Codigos de salida: 0 todo bien; 1 importacion o compilacion con errores;
2 error de uso o de entorno.
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)][string]$Xml,
    [string]$Project,
    [string]$New,
    [string]$Name,
    [string]$Cpu = "6ES7 513-1AM03-0AB0/V3.1",
    [string]$Plc,
    [string]$PortalVersion = "20",
    [switch]$Attach
)

$ErrorActionPreference = "Stop"

function Find-OpennessDll {
    param([string]$Version)
    $root = "C:\Program Files\Siemens\Automation\Portal V$Version\PublicAPI\V$Version"
    $dll = Join-Path $root "Siemens.Engineering.dll"
    if (Test-Path $dll) { return $dll }
    throw "No encuentro Siemens.Engineering.dll en $root. Instala TIA Portal V$Version con Openness."
}

function Find-Csc {
    $paths = @(
        "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe",
        "$env:WINDIR\Microsoft.NET\Framework\v4.0.30319\csc.exe"
    )
    foreach ($p in $paths) { if (Test-Path $p) { return $p } }
    throw "No encuentro csc.exe (.NET Framework 4.x). Viene con Windows."
}

if (-not (Test-Path $Xml)) {
    Write-Error "No existe el archivo XML: $Xml" -ErrorAction Continue
    exit 2
}

$dll = Find-OpennessDll -Version $PortalVersion
$csc = Find-Csc

$work = Join-Path $env:TEMP "import-udt"
if (-not (Test-Path $work)) { New-Item -ItemType Directory -Path $work | Out-Null }
$exe = Join-Path $work "ImportUdt.exe"
$source = Join-Path $PSScriptRoot "ImportUdt.cs"

if (-not (Test-Path $source)) { throw "Falta ImportUdt.cs junto a este script." }

# Compila solo si el .exe no existe o el fuente es mas nuevo
$rebuild = $true
if (Test-Path $exe) {
    $rebuild = (Get-Item $source).LastWriteTimeUtc -gt (Get-Item $exe).LastWriteTimeUtc
}
if ($rebuild) {
    Write-Host "Compilando ImportUdt.exe..." -ForegroundColor DarkGray
    & $csc /nologo /out:"$exe" /r:"$dll" "$source" | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "La compilacion fallo (csc codigo $LASTEXITCODE)." }
}

# La DLL tiene que estar junto al .exe para cargarse
Copy-Item $dll (Join-Path $work "Siemens.Engineering.dll") -Force

$cli = @("-Xml", (Resolve-Path $Xml).Path)
if ($Project) { $cli += @("-Project", $Project) }
if ($New) { $cli += @("-New", $New) }
if ($Name) { $cli += @("-Name", $Name) }
if ($Cpu) { $cli += @("-Cpu", $Cpu) }
if ($Plc) { $cli += @("-Plc", $Plc) }
if ($Attach) { $cli += "-Attach" }

& $exe @cli
exit $LASTEXITCODE
