# 📊 Comparativas

> **Comprobado el 2026-12-10**: enlaces y capacidades de las herramientas citadas, contra su repositorio y su web. No se ha ejecutado nada en un PLC real ni en TIA Portal.

Comparativas detalladas de los diferentes proyectos de IA + TIA Portal para ayudarte a elegir el más adecuado para tus necesidades.

> **Comprobado el 2026-12-10**: enlaces y capacidades contra el repositorio y la web de cada proyecto; no se ha ejecutado nada en un PLC real. Las cifras de herramientas, compatibilidad y
> licencia se copiaron de la documentación de cada proyecto y **no se han probado aquí**.
> Los recuentos de estrellas dejaron de escribirse a mano: cada ficha indica la fecha de su última
> comprobación. Los recuentos vigentes están en [`datos-terceros.md`](../datos-terceros.md), que
> mantiene `scripts/refresh-third-party-stars.py`.

---

## 📑 Tabla de contenido

- [Comparativa de MCP Servers](#comparativa-de-mcp-servers)
- [VS Code vs Claude Desktop](#vs-code-vs-claude-desktop)
- [Python vs C#](#python-vs-c)
- [Matriz de decisión](#matriz-de-decisión)

---

## 🏆 Comparativa de MCP Servers

### Tabla comparativa completa

| Proyecto | Datos comprobados | Herramientas | Modo headless | API REST | CLI | LSP | TIA V17 | TIA V18 | TIA V19 | TIA V20 | TIA V21 | Open-source | Trial |
|---|---:|---:|---|---|---|---|---|---|---|---|---|---|---|
| [**tiaportal-mcp**](https://github.com/heilingbrunner/tiaportal-mcp) | 2026-12-10 | 65 lectura + 49 escritura | ❌ | ❌ | ❌ | ❌ | ? | ? | ? | ✅ | ✅ por defecto | ✅ | — |
| **T-IA Connect** | 2026-12-10 | 126 (repo) / 390+ (web) | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | Propietario | 1 mes, **de pago** |
| [**totally-integrated-claude**](https://github.com/Czarnak/totally-integrated-claude) | 2026-12-10 | 18 skills | ❌ | ❌ | ✅ | ⚠ | ✅ | ✅ | ✅ | ✅ | ✅ auditado | ✅ | — |
| [**tia-portal-openness-mcpserver**](https://github.com/chewcw/tia-portal-openness-mcpserver) | 2026-12-10 | ~73 | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ⚠ sin licencia en el repo | — |
| **multiverse-sdlc** | 2026-12-10 | — | ❌ | ✅ | ❌ | ❌ | ? | ? | ? | ? | ? | ⚠ sin licencia | — |

`?` = sin dato en la documentación del proyecto. `⚠` = anunciado pero no confirmado el 2026-12-10. Las versiones de TIA se copiaron de la documentación de cada proyecto; no se han probado aquí.

### Badges de "Mejor para"

| Badge | Proyecto | Razón |
|---|---|---|
| 🏆 **Más popular** | tiaportal-mcp | Comunidad más activa · comprobado el 2026-12-10 · [repo](https://github.com/heilingbrunner/tiaportal-mcp) |
| 💪 **Más potente** | T-IA Connect | El mayor número de herramientas de la lista (126 en su repositorio, más de 390 en su web) |
| 🎓 **Mejor para aprender** | totally-integrated-claude | 18 skills con routing |
| 🛠 **Mejor CLI** | tia-portal-openness-mcpserver | CLI TypeScript |
| 🌐 **Mejor plataforma web** | multiverse-sdlc | Full-stack .NET 8 + React |
| 🚀 **Mejor para producción** | T-IA Connect | Motor determinista, modo headless, soporte de pago |
| 💰 **Mejor valor** | tiaportal-mcp | Open-source, VS Code integration |
| 🔒 **Mejor seguridad** | T-IA Connect + AgentGateway | Zero-Trust proxy |

### Análisis detallado

#### tiaportal-mcp

**✅ Ventajas:**

- Repositorio con más actividad de la lista · comprobado el 2026-12-10 · [heilingbrunner/tiaportal-mcp](https://github.com/heilingbrunner/tiaportal-mcp)
- Integración nativa con VS Code + GitHub Copilot
- Open-source
- Fácil de configurar
- Comunidad activa

**❌ Desventajas:**

- Menos herramientas que T-IA Connect (65 de lectura y 49 de escritura)
- Sin modo headless
- Sin API REST
- Sin LSP server

**🎯 Ideal para:**

- Usuarios de VS Code
- Quienes prefieren GitHub Copilot
- Proyectos pequeños/medianos
- Aprendizaje

---

#### T-IA Connect

**✅ Ventajas:**

- Muchas herramientas (126 en su repositorio; su web anuncia más de 390)
- Modo headless
- API REST
- Motor determinista
- Soporte profesional

**❌ Desventajas:**

- Propietario: sin plan gratuito. Prueba de un mes por 100 €, luego 149 €/puesto/mes (2026-12-10)
- Requiere instalación adicional
- Sin integración VS Code nativa
- Sin LSP server

**🎯 Ideal para:**

- Producción
- Proyectos grandes
- Automatización completa
- Empresas

---

#### totally-integrated-claude

**✅ Ventajas:**

- Framework de 18 skills con routing
- Cobertura amplia de la API
- Python + C#
- Open-source (MIT)
- LSP: anunciado, **no está en el repositorio**

**❌ Desventajas:**

- Requiere Claude Code CLI
- Sin modo headless
- Sin API REST
- Curva de aprendizaje más alta

**🎯 Ideal para:**

- Usuarios de Claude Code
- Desarrollo avanzado
- Quienes necesitan LSP
- Proyectos complejos

---

#### tia-portal-openness-mcpserver

**✅ Ventajas:**

- CLI TypeScript
- ~73 herramientas
- Sampling/LLM tools
- File import (CSV/Excel)
- Código abierto, pero sin archivo de licencia en el repositorio

**❌ Desventajas:**

- Solo TIA Portal V20
- Sin modo headless
- Sin API REST
- Sin LSP server

**🎯 Ideal para:**

- Usuarios que prefieren CLI
- Proyectos con importación de datos
- TIA Portal V20

---

#### multiverse-sdlc

**✅ Ventajas:**

- Plataforma web full-stack (.NET 8 + React)
- Roadmap estructurado
- UI propia
- Sin MCP todavía; **sin archivo de licencia** en el repositorio

**❌ Desventajas:**

- En desarrollo (Wave 0 complete)
- Sin herramientas MCP aún
- Curva de aprendizaje alta
- Requiere .NET 8 + Node.js

**🎯 Ideal para:**

- Quienes quieren UI propia
- Desarrollo de plataformas
- Proyectos a largo plazo

---

## 💻 VS Code vs Claude Desktop

### Comparativa

| Característica | VS Code + GitHub Copilot | Claude Desktop |
|---|---|---|
| **Integración con editor** | ✅ Nativa | ❌ No |
| **Chat interactivo** | ✅ Copilot Chat | ✅ Chat nativo |
| **Autocompletado** | ✅ Copilot | ❌ No |
| **Múltiples archivos** | ✅ Workspace | ❌ No |
| **Extensiones** | ✅ Marketplace | ❌ No |
| **Integración Git** | ✅ Nativa | ❌ No |
| **Depuración** | ✅ Nativa | ❌ No |
| **Terminal integrada** | ✅ Nativa | ❌ No |
| **Simplicidad** | ⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Curva de aprendizaje** | Media | Baja |
| **Coste** | 10 USD/mes (Copilot Pro, comprobado el 2026-12-10) | 20 USD/mes (Claude Pro, comprobado el 2026-12-10) |

### Cuándo usar cada uno

#### VS Code + GitHub Copilot

**✅ Usa VS Code si:**

- Ya usas VS Code como editor principal
- Necesitas autocompletado de código
- Trabajas con múltiples archivos
- Necesitas integración con Git
- Prefieres un entorno de desarrollo completo

**🎯 Ideal para:**

- Desarrollo continuo
- Proyectos grandes
- Equipos de desarrollo
- Integración con otras herramientas

#### Claude Desktop

**✅ Usa Claude Desktop si:**

- Prefieres simplicidad
- Solo necesitas chat interactivo
- No necesitas autocompletado
- Quieres probar rápidamente
- Eres principiante

**🎯 Ideal para:**

- Pruebas rápidas
- Aprendizaje
- Tareas puntuales
- Usuarios no técnicos

---

## 🐍 Python vs C\#

### Comparativa

| Característica | Python (TIA Scripting) | C# (Openness API) |
|---|---|---|
| **Curva de aprendizaje** | Baja | Media |
| **Velocidad de desarrollo** | Alta | Media |
| **Rendimiento** | Medio | Alto |
| **Cobertura de API** | Parcial | Completa |
| **Tipado** | Dinámico | Estático |
| **IntelliSense** | Básico | Excelente |
| **Debugging** | Básico | Avanzado |
| **Multi-threading** | Limitado | Excelente |
| **Integración .NET** | ❌ | ✅ |
| **Portabilidad** | Alta | Baja (Windows) |
| **Comunidad** | Media | Grande |

### Cuándo usar cada uno

#### Python (TIA Scripting)

**✅ Usa Python si:**

- Prefieres sintaxis simple
- Necesitas desarrollo rápido
- Tareas de scripting simples
- Automatización de tareas repetitivas
- No necesitas máximo rendimiento

**🎓 Ideal para:**

- Principiantes
- Scripting rápido
- Automatización simple
- Prototipado

**Ejemplos de tareas:**

- Leer/escribir bloques
- Exportar/importar bloques
- Generar documentación
- Análisis de proyectos

#### C# (Openness API)

**✅ Usa C# si:**

- Necesitas cobertura completa de la API
- Requieras máximo rendimiento
- Tareas complejas
- Integración con .NET
- Desarrollo de aplicaciones

**🎓 Ideal para:**

- Desarrolladores avanzados
- Aplicaciones completas
- Tareas complejas
- Producción

**Ejemplos de tareas:**

- Configuración de hardware
- Desarrollo de Add-Ins
- Aplicaciones completas
- Integración con otros sistemas

---

## 🎯 Matriz de decisión

### ¿Qué proyecto elegir?

Responde a estas preguntas para encontrar el proyecto ideal para ti:

#### Pregunta 1: ¿Qué editor usas?

- **VS Code** → tiaportal-mcp
- **Claude Desktop** → T-IA Connect o totally-integrated-claude
- **Claude Code CLI** → totally-integrated-claude
- **Ninguno (quiero UI web)** → multiverse-sdlc

#### Pregunta 2: ¿Qué versión de TIA Portal usas?

- **V17-V19** → totally-integrated-claude o T-IA Connect; en tiaportal-mcp el argumento existe pero el rango no está documentado (NO COMPROBADO)
- **V20** → los cuatro; tia-portal-openness-mcpserver solo declara V20
- **V21** → T-IA Connect y totally-integrated-claude; tiaportal-mcp lo usa por defecto

#### Pregunta 3: ¿Qué necesitas?

- **Generar bloques simples** → tiaportal-mcp
- **Generar bloques complejos** → T-IA Connect
- **Desarrollo completo** → totally-integrated-claude
- **Plataforma web** → multiverse-sdlc
- **Importar datos (CSV/Excel)** → tia-portal-openness-mcpserver

#### Pregunta 4: ¿Cuál es tu nivel?

- **Principiante** → tiaportal-mcp (VS Code) o T-IA Connect (Claude Desktop)
- **Intermedio** → Cualquiera
- **Avanzado** → totally-integrated-claude o T-IA Connect

#### Pregunta 5: ¿Presupuesto?

- **Gratis** → tiaportal-mcp, totally-integrated-claude, tia-portal-openness-mcpserver, multiverse-sdlc
- **Pago** → T-IA Connect: 100 € por el primer mes y 149 €/puesto/mes después (2026-12-10). **No hay prueba gratuita.**

### Árbol de decisión

```text

¿Usas VS Code?
├── Sí → tiaportal-mcp
└── No → ¿Usas Claude Desktop?
    ├── Sí → ¿Necesitas modo headless?
    │   ├── Sí → T-IA Connect
    │   └── No → totally-integrated-claude
    └── No → ¿Quieres UI web?
        ├── Sí → multiverse-sdlc
        └── No → ¿Prefieres CLI?
            ├── Sí → tia-portal-openness-mcpserver
            └── No → T-IA Connect
```

### Recomendaciones por caso de uso

| Caso de uso | Proyecto recomendado | Razón |
|---|---|---|
| **Primeros pasos** | tiaportal-mcp | Fácil de configurar, VS Code integration |
| **Desarrollo continuo** | tiaportal-mcp | Integración nativa con VS Code |
| **Generación de bloques complejos** | T-IA Connect | Muchas herramientas y motor determinista |
| **Documentación automática** | totally-integrated-claude | Skills de documentación |
| **Testing automatizado** | T-IA Connect | PLCSim integration |
| **Migración de proyectos** | T-IA Connect | Cobertura completa de la API |
| **Desarrollo de Add-Ins** | totally-integrated-claude | Skills de Add-In development |
| **Plataforma web** | multiverse-sdlc | Full-stack .NET 8 + React |
| **Importación de datos** | tia-portal-openness-mcpserver | CSV/Excel import |
| **Producción** | T-IA Connect | Motor determinista, soporte profesional |

---

## 📊 Resumen de comparativas

### Top 3 por categoría

| Categoría | 🥇 Primero | 🥈 Segundo | 🥉 Tercero |
|---|---|---|---|
| **Popularidad** (comprobada el 2026-12-10) | [tiaportal-mcp](https://github.com/heilingbrunner/tiaportal-mcp) | [tia-portal-openness-mcpserver](https://github.com/chewcw/tia-portal-openness-mcpserver) | [totally-integrated-claude](https://github.com/Czarnak/totally-integrated-claude) |
| **Herramientas** | T-IA Connect (126+ según su repo) | tia-portal-openness-mcpserver (~73) | totally-integrated-claude (18 skills) |
| **Facilidad de uso** | tiaportal-mcp | T-IA Connect | totally-integrated-claude |
| **Potencia** | T-IA Connect | totally-integrated-claude | tia-portal-openness-mcpserver |
| **Open-source** | tiaportal-mcp | totally-integrated-claude (MIT) | tia-portal-openness-mcpserver (sin licencia) |
| **Producción** | T-IA Connect | tiaportal-mcp | totally-integrated-claude |
| **Aprendizaje** | totally-integrated-claude | tiaportal-mcp | T-IA Connect |
| **Innovación** | multiverse-sdlc | T-IA Connect | totally-integrated-claude |

---

## 💡 Conclusiones

### Recomendación general

**Para principiantes:**

- 🥇 tiaportal-mcp (VS Code)
- 🥈 T-IA Connect (Claude Desktop)

**Para intermedios:**

- 🥇 T-IA Connect
- 🥈 tiaportal-mcp

**Para avanzados:**

- 🥇 totally-integrated-claude
- 🥈 T-IA Connect

**Para producción:**

- 🥇 T-IA Connect
- 🥈 tiaportal-mcp

### Factores a considerar

1. **Editor** — VS Code vs Claude Desktop vs Claude Code
2. **Versión TIA** — V17-V21 (según cada proyecto; comprueba la fila de la tabla)
3. **Necesidades** — Generación, documentación, testing
4. **Nivel** — Principiante, intermedio, avanzado
5. **Presupuesto** — Gratis vs Freemium vs Pago

### Próximos pasos

1. **Revisa la matriz de decisión** — Encuentra tu caso de uso
2. **Lee el análisis detallado** — Conoce cada proyecto
3. **Prueba el recomendado** — Instala y prueba
4. **Itera si es necesario** — Cambia si no te convence

---

## 📚 Recursos adicionales

- [Tutoriales](../tutoriales/) — Aprende a usar IA + TIA Portal
- [Casos de uso](../casos-de-uso/) — Ejemplos reales
- [Guía de prompts](../prompts/) — Prompts efectivos
- [Best practices](../best-practices/) — Mejores prácticas
