# Hoja de ruta editorial

El repositorio crece por recursos **comprobables**, no por cantidad de fichas.

## Base disponible

- Portada navegable, ilustración conceptual, catálogo con estados y criterios de contribución.
- Guía de conexión IA ↔ TIA Portal V20 con límites de Openness, MCP, Computer Use y simulación.
- Dos bloques con fuentes SCL y XML: `FB_AlarmLatch` y `FC_Escalado`, con evidencias documentadas de compilación V20 y ejecución PLCSIM; queda pendiente demostrar reimportación desde cero en un proyecto limpio.

## Próximos hitos

1. **Capturas reales:** proyecto de demostración desechable, inspección de bloques y prueba HMI compatible, con contexto y datos anonimizados.
2. **Reimportación reproducible:** importar los XML de `FB_AlarmLatch` y `FC_Escalado` en un proyecto V20 limpio, volver a compilar y ejecutar casos de borde en PLCSIM; después incorporar otros bloques propios uno a uno.
3. **Tutorial reproducible:** ejecutar la guía V20 en una instalación limpia y corregir los pasos que no resulten portables.
4. **Catálogo curado:** revisar enlaces externos, licencias, versiones y criterios de admisión; actualizar fichas históricas que todavía describen capacidades no comprobadas.
5. **Comunidad:** recibir issues y PR con pruebas, añadir traducciones y publicar demostraciones breves cuando el proceso de captura sea repetible.

Para cada hito se registrará qué está verificado, qué está pendiente y la evidencia que permite reproducir la conclusión.
