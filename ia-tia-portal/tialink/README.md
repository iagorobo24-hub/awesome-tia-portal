# TiaLink — puerta de enlace MCP para TIA Portal (汇智网 / hubwiz.com)

> **Sitio y ficha del producto**: <https://tia.hubwiz.com/tia-link>
> **Puente stdio para clientes MCP (npm)**: <https://www.npmjs.com/package/tialink-mcp>
> **Repositorio del puente**: [tia-forge/tialink](https://github.com/tia-forge/tialink)
> **Lista de herramientas del ecosistema**: [tia-forge/awesome-plc-ai](https://github.com/tia-forge/awesome-plc-ai)

---

## 📋 Resumen ejecutivo

**TiaLink** es una **puerta de enlace comercial** (Windows) que expone la API oficial de **Siemens Openness** como herramientas **MCP** servidas por **Streamable HTTP**; un agente puede entonces **leer y modificar el proyecto de TIA Portal** (no solo leer valores de una CPU en marcha), compilar, descargar a **S7-PLCSIM Advanced** y **volver a leer** el resultado para verificar.

**Punto fuerte**: trabaja sobre el **proyecto** (bloques, hardware, red, compilación, descarga), y deja el resultado en un estado comprobable — compilación y simulación antes de tocar una CPU real.

**Punto débil, dicho claro**: es **de pago**, **no es oficial de Siemens**, es **solo Windows**, y **verifica en el proyecto**, no sustituye una validación funcional ni la firma del ingeniero responsable.

---

## 🎯 Qué cubre

Áreas que el producto declara en su documentación (no es un inventario verificado herramienta por herramienta):

| Área | Uso típico |
|---|---|
| **Hardware y red** | Configurar CPU, módulos, slots y conexiones del proyecto |
| **Bloques de programa** | Crear y editar FB / FC / DB / UDT; escribir SCL |
| **Importación SimaticML** | Importar XML generado por herramientas (incluye LAD) |
| **Compilación y exportación** | Compilar el proyecto, guardar, exportar y archivar |
| **Simulación** | Descargar a S7-PLCSIM Advanced y ejecutar |
| **Lectura de vuelta** | Modelo del proyecto, interfaces de bloque y árbol de hardware, para verificar lo que se escribió |

La idea operativa que propone es una cadena de siete pasos: *instalar la puerta de enlace → leer el contexto del proyecto → generar el bloque → compilar → simular → escribir de vuelta → firmar/revisar (humano)*.

---

## 🏗 Arquitectura

```text
┌──────────────┐   MCP    ┌─────────────────────┐  Openness  ┌──────────────┐
│  Cliente MCP │─────────▶│  TiaLink (gateway)  │───────────▶│ TIA Portal   │
│ (agente, IDE)│  HTTP    │  misma máquina Win  │    API     │  (proyecto)  │
└──────────────┘          └─────────────────────┘            └──────────────┘
        │                            │
        │  si el cliente solo habla stdio:
        └── npx tialink-mcp  ────────┘   (puente de transporte, MIT)
```

- El **motor** es propietario y corre en la **misma máquina Windows** que TIA Portal.
- El paquete npm **no contiene herramientas**: es un **adaptador stdio ↔ Streamable HTTP** (unas pocas centenas de líneas). Sin puerta de enlace en marcha, la primera llamada falla — es el comportamiento esperado, no un error de instalación.

---

## ✅ Requisitos

1. **Windows** con TIA Portal instalado y licenciado.
2. Versiones soportadas: **V17, V18, V19, V20, V21** (según la documentación, V17/V18 requieren TiaLink 1.6.0+ y V21 requiere 1.5.0+; **V15/V16 no están soportadas**).
3. La **puerta de enlace** de TiaLink en ejecución, escuchando en `/mcp` (por ejemplo `http://192.168.1.78:8080/mcp`).
4. El **token** de la puerta de enlace, si se configuró (`Authorization: Bearer …`).
5. Licencia: **99 ¥/mes o 999 ¥/año** según el sitio del producto (2026-12-02), **no verificada de forma independiente**.

> Si la puerta de enlace está en otro equipo, usa su dirección de LAN. **No** publiques el puerto a Internet: los datos del proyecto se quedan en la red local.

---

## 💰 Licencia y precios

- **Motor TiaLink**: propietario, de pago (99 ¥/mes · 999 ¥/año según el sitio).
- **Puente `tialink-mcp` (npm)**: MIT (`LICENSE-BRIDGE`).
- **Documentación del repositorio**: CC BY 4.0.
- **No** es un producto de Siemens ni está respaldado por Siemens.

---

## 🔍 Grado de verificación (honesto)

- Todo lo anterior proviene de **la documentación del proyecto** (`README`, `manifest.json`, `install.md`) y del sitio del producto. **No** hay una prueba independiente hecha por este repositorio.
- No hay en este repositorio un caso reproducible con proyecto de ejemplo, ni números de rendimiento.
- El paquete npm es un adaptador de transporte; **no** se puede evaluar la puerta de enlace solo con él.
- El `manifest.json` del repositorio puede ir **por detrás** de la versión publicada en npm: comprueba con `npm view tialink-mcp version` antes de fijar una versión.

---

## ⚠️ Límites que importan

- **Descargar a una CPU real puede mover maquinaria.** Identifica el destino y obtén autorización explícita antes de hacerlo.
- Compilar sin errores, simular en PLCSIM y funcionar como se espera son **tres pruebas distintas**; esta herramienta ayuda con las dos primeras, no con la tercera.
- No subas proyectos de cliente, credenciales ni capturas con datos sensibles a servicios externos; el diseño es local, pero la responsabilidad sigue siendo del operador.
- El soporte de versiones depende de la versión de TIA Portal y de la versión de TiaLink instalada; la matriz exacta cambia con las releases.

---

## 🔗 Enlaces útiles

- Sitio del producto: <https://tia.hubwiz.com/tia-link>
- Puente npm: <https://www.npmjs.com/package/tialink-mcp>
- Repositorio del puente y guía de instalación: <https://github.com/tia-forge/tialink/blob/main/install.md>
- Lista de herramientas del ecosistema (mantenida por el mismo autor): <https://github.com/tia-forge/awesome-plc-ai>
- Openness (documentación oficial de Siemens): <https://docs.tia.siemens.cloud/>
