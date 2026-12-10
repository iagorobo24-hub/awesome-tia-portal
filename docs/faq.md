# Preguntas frecuentes (FAQ)

## ¿Esto es una lista awesome al uso?

No exactamente. Es una biblioteca curada donde cada recurso indica su
estado real (documentado, fuente compilada, importable, probado). La
columna `Estado` del [catálogo](../CATALOG.md) manda; el resto es contexto.

## ¿Puedo usar estos bloques en una máquina real?

<div class="alert alert--warn">
  <b>No.</b> Ningún recurso está certificado para utilizarse directamente en una máquina real. Dos (`FB_AlarmLatch` y `FC_Escalado`) tienen evidencias de pruebas en simulación, pero aún requieren reimportación limpia y validación específica antes de usarlos en un proyecto real. Lee los [límites conocidos](../README.md#límites-conocidos).
</div>

## ¿Por dónde empiezo?

Por las [rutas de aprendizaje](rutas/). Si necesitas ejemplos con código y evidencias de simulación, empieza por [FB_AlarmLatch](../bloques-de-funcion/fb-alarm-latch/) o [FC_Escalado](../bloques-de-funcion/fc-escalado/). Ninguno tiene todavía reimportación XML desde cero demostrada.

## ¿Necesito licencia de TIA Portal para usar el repo?

Para leer documentación, no. Para compilar, simular o importar, sí:
TIA Portal V20 con su licencia, en Windows.

## ¿Qué significa cada estado del catálogo?

Está en la leyenda del [CATALOG.md](../CATALOG.md): ✅ importable,
🔧 fuente compilada, 📝 solo documentado, ⏳ planificado. El nivel
(🟢 básico, 🟡 medio, 🔴 avanzado) indica dificultad, no calidad.

## He encontrado un enlace roto o un dato dudoso. ¿Qué hago?

Abre un issue con la URL y lo que esperabas encontrar. Los enlaces
externos se revisan cada domingo automáticamente.

## Quiero aportar un bloque. ¿Cómo?

Lee [CONTRIBUTING.md](../CONTRIBUTING.md): carpeta kebab-case, README
con la plantilla (incluido frontmatter con `status` y `level`), `.xml`
si lo tienes probado, y regenera el catálogo. CI te dirá si falta algo.

## ¿Aceptáis traducciones al inglés?

Sí. El repo es español primero; las contribuciones y traducciones en
inglés son bienvenidas e irán conviviendo por recurso.

## ¿Hay archivos XML importables?

Hay **8 archivos XML**, en dos grupos. Tres salen de TIA Portal: los de `FB_AlarmLatch`, `FC_Escalado` y su arnés de pruebas. Los otros cinco son los UDT, **escritos a mano**: se importan en un proyecto TIA Portal V20 por defecto y compilan con 0 errores y 0 avisos.

Los 5 UDT se han importado desde cero en un proyecto limpio. Falta ejecutar su lógica en PLCSIM, y la reimportación limpia de los XML exportados de los dos bloques sigue pendiente. Los otros 19 recursos son fichas de diseño, sin archivo.
