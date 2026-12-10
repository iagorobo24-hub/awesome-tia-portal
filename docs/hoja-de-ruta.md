# Hoja de ruta

El repositorio crece por recursos **comprobables**, no por cantidad de fichas. Esta página dice qué viene después y, sobre todo, qué no se promete.

## Lo que ya funciona

- Los **5 UDT** (`udt-motor`, `udt-alarm`, `udt-analog-input`, `udt-drive`, `udt-valve`) se importan en un proyecto TIA Portal V20 por defecto y compilan con 0 errores y 0 avisos. Sin probar en ejecución.
- `FB_AlarmLatch` y `FC_Escalado` tienen fuente SCL, XML y evidencia de compilación V20 y ejecución en PLCSIM. Sus XML publicados se reimportan desde cero en un proyecto limpio V20 y compilan con 0 errores y 0 avisos (comprobado el 2026-12-10).
- Catálogo, matriz de trazabilidad y validadores automáticos en el CI.

## Qué viene después

1. **Repetir el comportamiento en PLCSIM desde la importación limpia.** La reimportación del 2026-12-10 confirma que los XML compilan desde cero; falta volver a ejecutar los casos de borde sobre ese mismo proyecto para cerrar el círculo.
2. **Pruebas de comportamiento en PLCSIM de los UDT.** Descargar a una CPU virtual y observar casos de borde. Hasta entonces, su estado es «documentado e importable», no «probado».
3. **Cerrar los recursos documentados.** Los issues con la etiqueta
   [`good first issue`](https://github.com/iagorobo24-hub/awesome-tia-portal/issues?q=is%3Aissue+label%3A%22good+first+issue%22)
   piden el `.xml` de un bloque y la evidencia de compilación. Se cierran uno a uno, no en bloque.
4. **Versión inglesa de las guías.** Empezando por la guía de conexión V20 y las rutas de aprendizaje. El resumen en inglés ya existe; falta el resto.
5. **Capturas reales.** Proyecto de demostración desechable, con datos anonimizados y contexto de versión. Sin capturas de clientes.

## Qué no se promete

<div class="alert alert--warn">
  <b>Sin fechas ni compromisos de cobertura.</b> Nadie mantiene esto a jornada completa. La compatibilidad con V18, V19 o S7-1200 no se promete hasta que alguien la pruebe y lo demuestre; y no hay promesa de un bloque por cada ficha (las 19 sin `.xml` son especificaciones que pueden quedarse así).
</div>

- **Fechas de entrega.** Nadie mantiene esto a jornada completa.
- **Compatibilidad con V18, V19 o S7-1200** hasta que alguien la pruebe y lo demuestre.
- **Un bloque por cada ficha.** Las 19 fichas sin `.xml` son especificaciones; algunas pueden quedarse así.
- **Nuevas fichas a cambio de cerrar las existentes.** El orden es cerrar primero.
- **Código Safety** ni ejemplos pensados para producción sin validación propia.

## Cómo se decide qué está verificado

Las reglas, los estados y la rúbrica están en [`docs/calidad.md`](calidad.md). El detalle de cada carpeta, en la [matriz de trazabilidad](../MATRIZ-TRAZABILIDAD.md).
