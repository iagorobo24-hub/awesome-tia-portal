# Cómo decidimos qué está verificado

Este documento explica qué significa cada estado del catálogo, qué se exige para pasar de uno a otro y cómo se evalúa el conjunto. La regla de oro es sencilla: **manda la evidencia, no la etiqueta**. Si hay duda, la [matriz de trazabilidad](../MATRIZ-TRAZABILIDAD.md) decide.

## Estados del catálogo

| Símbolo | Estado | Qué exige |
|:---:|---|---|
| 🏆 | **Verificado en ejecución** | Fuente y `.xml`, compilado en la versión declarada, descargado a una CPU virtual y con casos de comportamiento observados. La evidencia está en la ficha del recurso. |
| ✅ | **Disponible** | `README.md` + `.xml` **exportado desde TIA Portal**, importado desde cero en un proyecto limpio y compilado con 0 errores y 0 avisos. No implica ejecución. |
| 🔧 | **Fuente compilada** | Código incluido (por ejemplo `.scl`) y compilado en TIA Portal, con evidencia en la ficha. No implica `.xml` ni prueba en ejecución. |
| 📦 | **Documentado e importable** | `README.md` + `.xml` **escrito a mano**: se importa en un proyecto V20 por defecto y compila con 0 errores y 0 avisos. No es una exportación de TIA y no se ha probado en ejecución. |
| 📝 | **Solo documentado** | La ficha describe interfaz, uso y límites. No hay artefacto, o el que hay no se ha importado ni compilado. |
| ⏳ | **Planificado** | Recurso identificado como necesario, sin ficha todavía. |

Reglas que no se negocian:

<div class="alert alert--info">
  <b>Regla de oro:</b> manda la evidencia, no la etiqueta. Si hay duda, la <a href="../MATRIZ-TRAZABILIDAD.md">matriz de trazabilidad</a> decide.
</div>

- Un `.xml` bien formado **no** demuestra que se pueda importar. Hace falta la importación desde cero en un proyecto limpio.
- Una compilación limpia **no** demuestra comportamiento. Para eso hace falta ejecución observada.
- La compatibilidad declarada (V18, V19, S7-1200…) no es compatibilidad probada. La ficha debe separar lo declarado de lo observado.
- La etiqueta del catálogo resume; la verdad completa está en la matriz de trazabilidad y en la ficha.

## Puertas de calidad por fase

Una fase se cierra solo si se cumplen las cinco condiciones a la vez:

1. **Alcance comprobado**: se sabe qué entra y qué no.
2. **Pruebas relevantes**: las que aplican al cambio, ejecutadas y con resultado.
3. **Diff revisado**: nadie cambia nada que no entienda.
4. **Ninguna inconsistencia crítica**: sin contradicciones entre portada, catálogo, matriz y fichas.
5. **Pendientes identificados**: lo que falta queda escrito, no escondido.

Cada afirmación se clasifica antes de publicarse:

| Etiqueta | Significado |
|---|---|
| `VERIFICADO` | Lo hemos reproducido y tenemos registro. |
| `REPORTADO` | Lo dice una fuente, pero no lo hemos reproducido. |
| `INFERIDO` | Se deduce de otros datos. |
| `SUPUESTO` | Se asume para poder avanzar. |
| `RECOMENDADO` | Es una propuesta, no un hecho. |

Métricas que conviene registrar en cada entrega:

- **Inventario**: recursos por estado, con fuente, `.xml`, compilación, importación y ejecución.
- **Fiabilidad**: fallos críticos abiertos, enlaces internos y externos comprobados, estado del CI.
- **Técnica**: comportamiento esperado frente a observado, versión de TIA, CPU virtual y casos de borde.
- **Documentación**: rutas falsas, pasos que no se reproducen, claridad e idioma.
- **Licencias**: autoría, permiso, atribución y modificaciones de cada material incorporado.
- **Comunidad**: estrellas, forks, issues abiertos y cerrados, contribuidores y pull requests externas.
- **Mantenimiento**: enlaces caducados, revisiones pendientes y deuda abierta.

## Rúbrica de 100 puntos

Se usa para evaluar el repositorio en una entrega concreta. Una característica `NO EVALUADO` se muestra aparte: no se presume cero ni se rellena a ojo.

| Característica evaluable | Peso |
|---|---:|
| Completitud funcional y utilidad real de la biblioteca | 18 |
| Calidad y corrección de ingeniería PLC/HMI | 14 |
| Evidencia de compilación, importación y pruebas reproducibles | 14 |
| Seguridad industrial, límites y manejo de fallos | 10 |
| Compatibilidad real por TIA/CPU/HMI | 7 |
| Documentación, onboarding y experiencia web | 10 |
| CI, validadores, seguridad informática y calidad automática | 9 |
| Licencias, procedencia y atribuciones | 5 |
| Mantenibilidad y arquitectura del catálogo | 5 |
| Comunidad y facilidad de contribuir | 4 |
| Descubribilidad e interoperabilidad con el ecosistema | 2 |
| Gobernanza, releases y trazabilidad Git | 2 |
| **TOTAL** | **100** |

Para cada característica se anota: nota de 0 a 100, peso aplicado, evidencia que la sostiene, nivel de confianza, defectos graves, recomendación y evolución frente a la medición anterior.

La nota global no sustituye la evaluación **por recurso** (interfaz, código, importación, compilación, prueba, seguridad, compatibilidad, documentación y licencia). Mucha documentación o muchas estrellas no compensan un riesgo técnico crítico.

## Qué no se hace

- No se declara «verificado» a partir de una captura sin contexto.
- No se rebajan filtros de seguridad para conseguir un CI verde.
- No se publica material de terceros sin licencia clara ni se copia código de autoría dudosa.
- No se descarga a una CPU real sin autorización explícita.

<div class="alert alert--warn">
  <b>Nada de esto sustituye tu propia validación.</b> Cada recurso indica qué archivo existe y qué prueba se ha hecho; úsalo como referencia, no como certificado de producción.
</div>
