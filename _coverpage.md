# Awesome TIA Portal

> Biblioteca curada de piezas reutilizables para Siemens TIA Portal V20: UDTs, bloques de función, OB, faceplates HMI y plantillas de proyecto, con **estado verificado por recurso**. Solo piezas sueltas, no proyectos completos.

<div class="status-band">
  <span class="badge badge--imported">📦 5 UDT importables</span>
  <span class="badge badge--verified">🏆 2 verificados en simulación</span>
  <span class="badge badge--documented">📝 19 fichas de diseño</span>
  <span class="badge badge--wip">⚙️ TIA Portal V20 · S7-1500 verificado</span>
</div>

<div class="cta-group">
  <a href="README.md" class="btn btn--primary">🚀 Empezar (5 minutos)</a>
  <a href="CATALOG.md" class="btn">📚 Ver catálogo</a>
  <a href="docs/rutas/" class="btn">🛤 Rutas de aprendizaje</a>
</div>

## ¿Qué encontrarás aquí

<div class="card">
  <h3>🏷 Tipos de datos (UDT)</h3>
  <p>Cinco estructuras estándar (motor, válvula, entrada analógica, variador, alarma) con XML escrito a mano que se importa en un proyecto TIA Portal V20 por defecto y compila con 0 errores y 0 avisos.</p>
  <div class="meta"><span>5 recursos</span> <span>Estado: importable</span></div>
</div>

<div class="card">
  <h3>🧩 Bloques de función (FB / FC)</h3>
  <p>Bloques que consumen los UDTs: motor, válvula, analógico, escalado, contadores y pulso. Dos de ellos tienen fuente SCL, XML y evidencias de compilación y ejecución en PLCSIM.</p>
  <div class="meta"><span>11 recursos</span> <span>2 verificados, 9 documentados</span></div>
</div>

<div class="card">
  <h3>🏗 Organización, HMI y plantillas</h3>
  <p>Esqueletos de OB (OB1, OB100, OB82/85/86), faceplates vinculados a los UDTs, pantalla de alarmas, plantilla de navegación y dos plantillas de proyecto.</p>
  <div class="meta"><span>10 recursos</span> <span>Solo documentados</span></div>
</div>

## Por dónde empezar

1. Lee la [guía de inicio](README.md) y los tres caminos para importar un UDT (herramienta `tools/import-udt`, espacio VCI sin comprobar, recrear a mano).
2. Elige un recurso en el [catálogo](CATALOG.md) y lee su ficha: interfaz, ejemplo y límites.
3. Prueba en simulación (PLCSIM) antes de llevar cualquier bloque a una máquina real.

<div class="alert alert--info">
  <b>Límite importante:</b> ningún recurso está certificado para producción. `FB_AlarmLatch` y `FC_Escalado` son los únicos con ejecución verificada en simulación; los UDT se importan y compilan, pero su lógica no se ha ejecutado en PLCSIM.
</div>

---

<sub>Proyecto personal de la comunidad, no afiliado a Siemens. Siemens, SIMATIC y TIA Portal son marcas de sus propietarios.</sub>
