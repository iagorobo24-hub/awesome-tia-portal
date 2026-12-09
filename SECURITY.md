# Seguridad

Este repositorio publica bloques de PLC, UDT, HMI y plantillas para TIA Portal.
No es un producto ni un sistema certificado. Aun así, hay cosas que conviene
avisar en privado y no en un issue público.

## Qué reportar en privado

- **Datos de un cliente** dentro de un README, un XML o una captura: nombres de
  empresa, máquina, proyecto, direcciones IP, rutas locales.
- **Secretos** en el historial: claves, tokens, contraseñas, hashes.
- **Código que puede dañar una instalación real**: escritura en salidas sin
  enclavamiento, lógica de seguridad mal etiquetada, instrucciones de descarga a
  hardware que parecen seguras y no lo son.
- **Enlaces o herramientas de terceros** que ahora apuntan a algo malicioso.

## Cómo reportarlo

Usa un aviso privado de seguridad de GitHub: pestaña **Security** → **Report a
vulnerability**. Si no puedes entrar, abre un issue sin los detalles y pide
contacto.

No abras un issue con el secreto, la IP o el nombre del cliente dentro. Eso lo
publica para siempre.

## Qué esperar

- Acuse de recibo en unos días. Es un proyecto personal, sin guardia.
- Si el aviso es correcto, el contenido se corrige o se quita. Si el secreto ya
  está en el historial, rota la clave: borrar el commit no basta.
- Los datos de un cliente se sustituyen por valores de ejemplo.

## Fuera de alcance

- Fallos de TIA Portal, PLCSIM o Windows. Repórtalos a su fabricante.
- Licencias y condiciones de las herramientas de terceros que enlazamos. Habla
  con su autor.
- Bloques F/Safety: este repositorio no los incluye ni los revisa.
- El uso del material en producción. La validación es de quien lo usa.

## Recuerda

Un XML exportado no demuestra que el bloque sea seguro ni correcto. Solo indica
que se guardó en TIA Portal. Prueba siempre en simulación o en un equipo de
pruebas antes de acercar un bloque a una máquina.
