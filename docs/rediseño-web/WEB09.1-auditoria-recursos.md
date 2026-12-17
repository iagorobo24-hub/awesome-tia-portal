# WEB09.1 — Matriz de Auditoría de Recursos

Fecha: 14 de diciembre de 2026  
Total de recursos auditados: 26  
Fuente: frontmatter de `src/content/docs/*.md` (generado desde README originales)

## Resumen por categoría

| Categoría | Cantidad | Estados |
|-----------|----------|---------|
| UDT | 5 | 5 importados |
| FB / FC | 11 | 2 verificados, 9 documentados |
| OB | 3 | 3 documentados |
| HMI (faceplate/pantalla) | 5 | 5 documentados |
| Plantillas de proyecto | 2 | 2 documentados |

## Matriz de auditoría individual

| # | Identificador | Tipo | Nivel | Estado | Versión TIA | Familia PLC | Dependencias | Usado por | Archivos fuente | Build | Ejecución | Evidencias | Limitaciones |
|---|---------------|------|-------|--------|-------------|-------------|--------------|-----------|-----------------|-------|-----------|------------|--------------|
| 1 | UDT_Motor | UDT | básico | importado | V20 | S7-1500 | — | fb-motor, faceplate-motor | xml-manual | 0 errores, 0 avisos | — | — | No probado en ejecución; XML escrito a mano |
| 2 | UDT_AnalogInput | UDT | básico | importado | V20 | S7-1500 | — | fb-analog-input, faceplate-analog | xml-manual | 0 errores, 0 avisos | — | — | No probado en ejecución; XML escrito a mano |
| 3 | UDT_Valve | UDT | básico | importado | V20 | S7-1500 | — | fb-valve, faceplate-valve | xml-manual | 0 errores, 0 avisos | — | — | No probado en ejecución; XML escrito a mano |
| 4 | UDT_Drive | UDT | medio | importado | V20 | S7-1500 | — | — | xml-manual | 0 errores, 0 avisos | — | — | No probado en ejecución; XML escrito a mano |
| 5 | UDT_Alarm | UDT | medio | importado | V20 | S7-1500 | — | pantalla-alarmas | xml-manual | 0 errores, 0 avisos | — | — | No probado en ejecución; XML escrito a mano |
| 6 | FB_AlarmLatch | FB | medio | verificado | V20 | S7-1500 | — | — | scl, xml | 0 errores, 0 avisos | 65/65 pasos, 9 casos | evidencia-plcsim-2026-10-21.json, evidencia-reimportacion-2026-12-10.json | Reimportación 10/12/2026 con hash diferente al XML publicado |
| 7 | FC_Escalado | FC | básico | verificado | V20 | S7-1500 | — | fb-analog-input | scl, xml | 0 errores, 0 avisos | 33/33 pasos, 9 casos | evidencia-plcsim-2026-10-21.json, evidencia-reimportacion-2026-12-10.json | Reimportación 10/12/2026 con hash diferente al XML publicado |
| 8 | FB_Motor | FB | medio | documentado | V20 | — | udt-motor | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 9 | FB_AnalogInput | FB | medio | documentado | V20 | — | udt-analog-input | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 10 | FB_Valve | FB | medio | documentado | V20 | — | udt-valve | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 11 | FB_EdgeCounter | FB | básico | documentado | V20 | — | — | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 12 | FB_Hourmeter | FB | básico | documentado | V20 | — | — | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 13 | FB_PulseGen | FB | básico | documentado | V20 | — | — | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 14 | FB_SecuenciadorPasos | FB | medio | documentado | V20 | — | — | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 15 | FB_EstadoMaquina | FB | básico | documentado | V20 | — | — | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 16 | FB_ControlPID | FB | medio | documentado | V20 | — | — | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 17 | OB1 | OB | básico | documentado | V20 | — | — | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 18 | OB100 | OB | básico | documentado | V20 | — | — | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 19 | OB82_OB85_OB86 | OB | medio | documentado | V20 | — | — | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 20 | Faceplate_Motor | HMI (faceplate) | medio | documentado | V20 | Comfort, Unified | udt-motor, fb-motor | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 21 | Faceplate_Valve | HMI (faceplate) | medio | documentado | V20 | Comfort, Unified | udt-valve, fb-valve | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 22 | Faceplate_Analog | HMI (faceplate) | medio | documentado | V20 | Comfort, Unified | udt-analog-input, fb-analog-input | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 23 | Pantalla_Alarmas | HMI (pantalla) | medio | documentado | V20 | Comfort, Unified | udt-alarm | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 24 | Plantilla_Navegacion | HMI (pantalla) | básico | documentado | V20 | Comfort, Unified | — | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 25 | Plantilla_MaquinaSimple | Plantilla | básico | documentado | V20 | — | — | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |
| 26 | Plantilla_LineaModular | Plantilla | avanzado | documentado | V20 | — | — | — | — | — | — | — | Ficha de diseño; sin código ni artefactos importables |

## Inconsistencias documentales identificadas

| ID | Recurso | Inconsistencia | Acción requerida |
|----|---------|----------------|------------------|
| C-01 | FB_AlarmLatch | Hash del XML publicado (D6610D55…) no coincide con el exportedXmlSha256 de la evidencia de reimportación 10/12/2026 | Documentado como diferencia conocida en la ficha; no requiere acción |
| C-02 | FC_Escalado | Hash del XML publicado no coincide con el exportedXmlSha256 de la evidencia de reimportación 10/12/2026 | Documentado como diferencia conocida en la ficha; no requiere acción |
| C-03 | Los 5 UDT | XML escrito a mano, no exportado de TIA Portal | Mantener como `imported`; no subir a `verified` sin prueba de ejecución |
| C-04 | 19 recursos documentados | Fichas de diseño sin código ni artefactos importables | Mantener como `documentado`; no presentar como bloques industriales terminados |

## Distribución de estados

| Estado | Cantidad | Recursos |
|--------|----------|----------|
| Verificado | 2 | FB_AlarmLatch, FC_Escalado |
| Importado | 5 | UDT_Motor, UDT_AnalogInput, UDT_Valve, UDT_Drive, UDT_Alarm |
| Documentado | 19 | FB_Motor, FB_AnalogInput, FB_Valve, FB_EdgeCounter, FB_Hourmeter, FB_PulseGen, FB_SecuenciadorPasos, FB_EstadoMaquina, FB_ControlPID, OB1, OB100, OB82_OB85_OB86, Faceplate_Motor, Faceplate_Valve, Faceplate_Analog, Pantalla_Alarmas, Plantilla_Navegacion, Plantilla_MaquinaSimple, Plantilla_LineaModular |

## Conclusiones

1. **Solo 2 de 26 recursos tienen evidencia de ejecución en simulación** (FC_Escalado, FB_AlarmLatch).
2. **5 de 26 recursos tienen importación y compilación comprobadas** (los 5 UDT).
3. **19 de 26 recursos son fichas de diseño** sin código ni artefactos importables; deben presentarse como especificaciones útiles, no como bloques industriales terminados.
4. **No hay evidencia de uso en instalación real** para ningún recurso.
5. **Las diferencias de hash entre XML publicado y evidencia histórica** en FB_AlarmLatch y FC_Escalado están documentadas y no requieren acción.
