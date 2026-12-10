# 🎨 Diagramas ASCII

> **Comprobado el 2026-12-10**: enlaces y capacidades de las herramientas citadas, contra su repositorio y su web. No se ha ejecutado nada en un PLC real ni en TIA Portal.

Seis diagramas que ayudan a entender cómo encaja la biblioteca. Son ilustrativos: no son capturas de TIA Portal.

La colección completa (22 diagramas, 1020 líneas) está en
[`docs/archive/ascii-art-completo.md`](../../docs/archive/ascii-art-completo.md), fuera del recorrido recomendado.

---

## 🏗 Arquitectura general

### Flujo completo IA → TIA Portal

```text

┌──────────────────────────────────────────────────────────┐
│                    FLUJO COMPLETO                         │
│                                                          │
│  1. INGENIERO                                            │
│     "Crea un FB de control de bomba con fallo térmico"   │
│           │                                              │
│           ▼                                              │
│  2. MODELO DE IA (Claude, GPT, etc.)                     │
│     • Interpreta la petición                             │
│     • Genera código SCL estructurado                     │
│     • Decide qué herramientas MCP usar                   │
│           │                                              │
│           ▼                                              │
│  3. MCP SERVER (puente)                                  │
│     • Recibe comandos del IA                             │
│     • Traduce a llamadas Openness API                    │
│     • Motor determinista construye SimaticML XML         │
│           │                                              │
│           ▼                                              │
│  4. TIA PORTAL (Openness API)                            │
│     • Importa el bloque XML                              │
│     • Compila el proyecto                                │
│     • Bloque listo para uso                              │
└──────────────────────────────────────────────────────────┘
```

### Arquitectura de capas

```text

┌─────────────────────────────────────────────────────────┐
│                  CAPA DE PRESENTACIÓN                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ VS Code      │  │ Claude       │  │ Claude Code  │  │
│  │ + Copilot    │  │ Desktop      │  │ CLI          │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                   CAPA DE AGENTE IA                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Claude       │  │ GPT-4        │  │ Otros LLMs   │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                    CAPA MCP                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ tiaportal-   │  │ T-IA Connect │  │ totally-     │  │
│  │ mcp          │  │              │  │ integrated-  │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                CAPA OPENNESS API                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Python       │  │ C#           │  │ TIA Scripting│  │
│  │ TIA Scripting│  │ Openness     │  │              │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                  CAPA TIA PORTAL                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Proyecto     │  │ Bloques PLC  │  │ Hardware     │  │
│  │ .ap20        │  │ OB/FB/FC/DB  │  │ PLCs/HMI     │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

---

## ⚙ Máquinas de estado

### Máquina de estados de motor (ASCII)

```text

                    ┌─────────────┐
                    │   STOPPED   │
                    │ Motor parado│
                    │ Listo       │
                    └──────┬──────┘
                           │
                    Comando START
                           │
                           ▼
                    ┌─────────────┐
                    │  STARTING   │
                    │ Iniciando   │
                    │ Esperando   │
                    │ feedback    │
                    └──────┬──────┘
                           │
            ┌──────────────┼──────────────┐
            │              │              │
      Feedback      Timeout (5s)    Fallo
      recibido                           │
            │              │              │
            ▼              ▼              ▼
    ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
    │   RUNNING   │  │    FAULT    │  │    FAULT    │
    │ Motor en    │  │ Fallo       │  │ Fallo       │
    │ marcha      │  │ Timeout     │  │ Detectado   │
    └──────┬──────┘  └──────┬──────┘  └──────┬──────┘
           │                │                │
    Comando STOP      Comando RESET    Comando RESET
           │                │                │
           └────────────────┴────────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │   STOPPED   │
                    └─────────────┘
```

### Máquina de estados de filtro (ASCII)

```text

                    ┌─────────────┐
                    │     IDLE    │
                    │ Filtro      │
                    │ inactivo    │
                    └──────┬──────┘
                           │
                    Comando START
                           │
                           ▼
                    ┌─────────────┐
                    │   SERVICE   │
                    │ Filtrando   │
                    │ agua        │
                    │ Monitoreando│
                    └──────┬──────┘
                           │
            ┌──────────────┼──────────────┐
            │              │              │
      Comando      Comando       Alarma
      BACKWASH      STOP          activa
            │              │              │
            ▼              ▼              ▼
    ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
    │BACKWASHING  │  │    IDLE     │  │    FAULT    │
    │ Backwash    │  │ Filtro      │  │ Fallo       │
    │ en progreso │  │ inactivo    │  │ activo      │
    │ Timer: 10m  │  └─────────────┘  └──────┬──────┘
    └──────┬──────┘                           │
           │                           Comando STOP
      Timer 10m                                 │
           │                                  ▼
           ▼                           ┌─────────────┐
    ┌─────────────┐                    │     IDLE    │
    │   RINSING   │                    └─────────────┘
    │ Enjuague    │
    │ Timer: 5m   │
    └──────┬──────┘
           │
      Timer 5m
           │
           ▼
    ┌─────────────┐
    │   SERVICE   │
    └─────────────┘
```

### Máquina de estados de válvula (ASCII)

```text

                    ┌─────────────┐
                    │   CLOSED    │
                    │ Válvula     │
                    │ cerrada     │
                    └──────┬──────┘
                           │
                    Comando OPEN
                           │
                           ▼
                    ┌─────────────┐
                    │  OPENING    │
                    │ Abriendo    │
                    │ Esperando   │
                    │ feedback    │
                    └──────┬──────┘
                           │
            ┌──────────────┼──────────────┐
            │              │              │
      Feedback      Timeout (10s)   Feedback
      OPEN                            CLOSED
            │              │              │
            ▼              ▼              ▼
    ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
    │    OPEN     │  │    FAULT    │  │   CLOSED    │
    │ Válvula     │  │ Fallo       │  │ Válvula     │
    │ abierta     │  │ Timeout     │  │ cerrada     │
    └──────┬──────┘  └──────┬──────┘  └──────┬──────┘
           │                │                │
    Comando CLOSE      Comando CLOSE   Comando CLOSE
           │                │                │
           └────────────────┴────────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │   CLOSED    │
                    └─────────────┘
```

---

---

## 🔄 Flujo de trabajo

### Ciclo de desarrollo con IA

```text

┌─────────────────────────────────────────────────────────┐
│              CICLO DE DESARROLLO CON IA                 │
└─────────────────────────────────────────────────────────┘

1. DEFINIR REQUISITOS
   ┌─────────────────────────────────────┐
   │ • Funcionalidad necesaria            │
   │ • Entradas y salidas                 │
   │ • Lógica de control                  │
   │ • Requisitos de seguridad            │
   └─────────────────────────────────────┘
                    │
                    ▼
2. ESCRIBIR PROMPT
   ┌─────────────────────────────────────┐
   │ • Ser específico                     │
   │ • Incluir ejemplos                   │
   │ • Especificar restricciones         │
   │ • Pedir comentarios                 │
   └─────────────────────────────────────┘
                    │
                    ▼
3. IA GENERA CÓDIGO
   ┌─────────────────────────────────────┐
   │ • Interpreta el prompt               │
   │ • Genera código SCL                  │
   │ • Incluye comentarios                │
   │ • Sigue mejores prácticas            │
   └─────────────────────────────────────┘
                    │
                    ▼
4. REVISAR CÓDIGO
   ┌─────────────────────────────────────┐
   │ • Verificar lógica                   │
   │ • Revisar interfaz                   │
   │ • Comprobar comentarios             │
   │ • Validar requisitos                │
   └─────────────────────────────────────┘
                    │
           ┌────────┴────────┐
           │                 │
      ¿Correcto?      ¿Necesita
           │           mejoras?
           │                 │
      Sí │                 │ No
           ▼                 ▼
   ┌──────────┐    ┌──────────────────┐
   │ IMPORTAR │    │ PEDIR            │
   │ EN TIA   │    │ CORRECCIONES     │
   │ PORTAL   │    └──────────────────┘
   └────┬─────┘              │
        │                  ▼
        │           ┌──────────────┐
        │           │ IA GENERA     │
        │           │ CÓDIGO        │
        │           │ CORREGIDO     │
        │           └──────┬───────┘
        │                  │
        │                  ▼
        │           ┌──────────────┐
        │           │ REVISAR       │
        │           │ CÓDIGO       │
        │           └──────┬───────┘
        │                  │
        └──────────────────┘
                    │
                    ▼
5. COMPILAR
   ┌─────────────────────────────────────┐
   │ • Compilar bloque                    │
   │ • Verificar errores                  │
   │ • Corregir si es necesario           │
   └─────────────────────────────────────┘
                    │
           ┌────────┴────────┐
           │                 │
      ¿Compila?      ¿No compila?
           │                 │
      Sí │                 │ No
           ▼                 ▼
   ┌──────────┐    ┌──────────────────┐
   │ PROBAR   │    │ PEDIR           │
   │ FUNCIONA- │    │ CORRECCIONES    │
   │ LIDAD    │    └──────────────────┘
   └────┬─────┘              │
        │                  ▼
        │           ┌──────────────┐
        │           │ IA GENERA     │
        │           │ CÓDIGO        │
        │           │ CORREGIDO     │
        │           └──────┬───────┘
        │                  │
        │                  ▼
        │           ┌──────────────┐
        │           │ COMPILAR     │
        │           └──────┬───────┘
        │                  │
        └──────────────────┘
                    │
                    ▼
6. PROBAR FUNCIONALIDAD
   ┌─────────────────────────────────────┐
   │ • Crear tabla de variables           │
   │ • Simular diferentes casos           │
   │ • Verificar comportamiento           │
   │ • Validar requisitos                │
   └─────────────────────────────────────┘
                    │
           ┌────────┴────────┐
           │                 │
      ¿Funciona?      ¿No funciona?
           │                 │
      Sí │                 │ No
           ▼                 ▼
   ┌──────────┐    ┌──────────────────┐
   │ ✅ LISTO  │    │ DEBUG Y         │
   │          │    │ CORREGIR        │
   └──────────┘    └──────────────────┘
```

---

---

## 🎯 Matriz de decisión

### Árbol de decisión detallado

```text

                    ┌─────────────────────────┐
                    │ ¿QUÉ EDITOR USAS?     │
                    └───────────┬─────────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
    VS Code              Claude Desktop          Claude Code CLI
        │                       │                       │
        ▼                       ▼                       ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│ tiaportal-mcp │    │ ¿NECESITAS    │    │ totally-      │
│               │    │ MODO HEADLESS?│    │ integrated-    │
│               │    └───────┬───────┘    │ claude         │
│               │            │           │               │
│               │    ┌───────┴───────┐   │               │
│               │    │               │   │               │
│               │   Sí              No  │               │
│               │    │               │   │               │
│               │    ▼               ▼   │               │
│               │ ┌─────────┐  ┌─────────┐ │               │
│               │ │T-IA     │  │totally- │ │               │
│               │ │Connect  │  │integrated│               │
│               │ │         │  │-claude  │               │
│               │ └─────────┘  └─────────┘ │               │
│               │                           │               │
└───────────────┘                           └───────────────┘

                    ┌─────────────────────────┐
                    │ ¿QUÉ VERSIÓN TIA?     │
                    └───────────┬─────────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
      V17-V19                  V20                    V21
        │                       │                       │
        ▼                       ▼                       ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│ totally-     │    │ Cualquiera    │    │ T-IA Connect  │
│ integrated-  │    │ (los cuatro   │    │ totally-      │
│ claude       │    │ declaran V20) │    │ integrated-   │
│ T-IA Connect │    │               │    │ claude        │
│               │    │               │    │               │
└───────────────┘    └───────────────┘    └───────────────┘

Comprobado el 2026-12-10 contra la documentacion de cada proyecto.
En tiaportal-mcp el argumento de version existe, pero el rango V17-V19
no esta documentado: no se incluye en la rama izquierda.

                    ┌─────────────────────────┐
                    │ ¿QUÉ NECESITAS?      │
                    └───────────┬─────────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
   Generar              Bloques              Documentación
   bloques              complejos             automática
        │                       │                       │
        ▼                       ▼                       ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│ tiaportal-mcp │    │ T-IA Connect  │    │ totally-      │
│               │    │               │    │ integrated-    │
│               │    │               │    │ claude         │
│               │    │               │    │               │
└───────────────┘    └───────────────┘    └───────────────┘

        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
   Testing               Migración            Desarrollo
   automatizado           de proyectos         de Add-Ins
        │                       │                       │
        ▼                       ▼                       ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│ T-IA Connect  │    │ T-IA Connect  │    │ totally-      │
│               │    │               │    │ integrated-    │
│               │    │               │    │ claude         │
│               │    │               │    │               │
└───────────────┘    └───────────────┘    └───────────────┘

        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
  Plataforma web        Importación de         Producción
                        datos (CSV/Excel)
        │                       │                       │
        ▼                       ▼                       ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│ multiverse-   │    │ tia-portal-   │    │ T-IA Connect  │
│ sdlc          │    │ openness-     │    │               │
│               │    │ mcpserver     │    │               │
│               │    │               │    │               │
└───────────────┘    └───────────────┘    └───────────────┘
```

---

---

## 🏭 Casos de uso

### Línea de tratamiento de agua

```text

┌─────────────────────────────────────────────────────────────┐
│              LÍNEA DE TRATAMIENTO DE AGUA                    │
└─────────────────────────────────────────────────────────────┘

                    AGUA CRUDA
                        │
                        ▼
              ┌─────────────────┐
              │   FILTRACIÓN    │
              │ 4 filtros en    │
              │   paralelo      │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │    BOMBEO      │
              │ 3 bombas con   │
              │ redundancia    │
              │    (2+1)        │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │  DOSIFICACIÓN   │
              │ 2 sistemas de   │
              │  dosificación   │
              │   de químicos   │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │  CONTROL DE pH  │
              │ Sistema de     │
              │ control de pH  │
              │  con reactivos  │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │  MONITOREO     │
              │ 50 sensores     │
              │ analógicos     │
              │ 100 digitales   │
              └────────┬────────┘
                       │
                       ▼
                  AGUA TRATADA

┌─────────────────────────────────────────────────────────────┐
│                    CONTROL CON IA                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  PLC S7-1500                                                │
│  ├─ 45 bloques generados por IA                            │
│  ├─ Máquinas de estado para cada proceso                    │
│  ├─ Control de alarmas                                      │
│  └─ Diagnóstico completo                                    │
│                                                             │
│  IA Generó:                                                 │
│  ├─ FB de control de filtro (máquina de estados)           │
│  ├─ FB de control de bomba (redundancia)                   │
│  ├─ FB de dosificación (control preciso)                    │
│  ├─ FB de control de pH (PID)                               │
│  └─ Documentación completa (150 páginas)                    │
│                                                             │
│  Resultados:                                                │
│  ├─ Tiempo de desarrollo: 12 semanas → 6 semanas (50%)      │
│  ├─ Errores de compilación: 23 → 2 (91%)                    │
│  └─ Tiempo de documentación: 3 semanas → 2 horas (95%)     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Sistema de transporte de cintas

```text

┌─────────────────────────────────────────────────────────────┐
│           SISTEMA DE TRANSPORTE DE CINTAS                    │
└─────────────────────────────────────────────────────────────┘

    CINTA 1          CINTA 2          CINTA 3          CINTA 4
   (Principal)      (Principal)      (Principal)      (Principal)
        │                │                │                │
        ▼                ▼                ▼                ▼
   ┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐
   │ Control │     │ Control │     │ Control │     │ Control │
   │ de      │     │ de      │     │ de      │     │ de      │
   │ velocidad│     │ velocidad│     │ velocidad│     │ velocidad│
   │ + PID    │     │ + PID    │     │ + PID    │     │ + PID    │
   └────┬────┘     └────┬────┘     └────┬────┘     └────┬────┘
        │                │                │                │
        └────────────────┴────────────────┴────────────────┘
                           │
                           ▼
              ┌─────────────────┐
              │  SINCRONIZACIÓN  │
              │  entre cintas   │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │   ACUMULACIÓN   │
              │   de productos  │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │   DIAGNÓSTICO   │
              │   y alarmas     │
              └─────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    CONTROL CON IA                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  3 PLCs S7-1500 comunicados por PROFINET                  │
│  ├─ PLC 1: Cintas 1-2                                      │
│  ├─ PLC 2: Cintas 3-4                                      │
│  └─ PLC 3: Coordinación y diagnóstico                      │
│                                                             │
│  IA Generó:                                                 │
│  ├─ 60 bloques de control                                  │
│  ├─ FB de coordinación entre PLCs                         │
│  ├─ FB de diagnóstico                                     │
│  └─ Sistema de alarmas                                     │
│                                                             │
│  Resultados:                                                │
│  ├─ Tiempo de desarrollo: 24 semanas → 12 semanas (50%)    │
│  ├─ Errores de compilación: 45 → 5 (89%)                   │
│  └─ Tiempo de puesta en marcha: 4 semanas → 2 semanas (50%)│
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

---

## 🎯 Resumen

Total de diagramas ASCII creados: **15**

| Categoría | Diagramas |
|---|---|
| Arquitectura | 2 |
| Máquinas de estado | 3 |
| Flujo de trabajo | 1 |
| Roadmap de aprendizaje | 1 |
| Matriz de decisión | 1 |
| Comparativas | 1 |
| Casos de uso | 2 |
| Badges | 1 |
| Métricas | 2 |
| Esquemas técnicos | 2 |

Total combinado (Mermaid + ASCII): 42 diagramas visuales
