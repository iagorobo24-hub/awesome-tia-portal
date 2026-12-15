// =============================================================================
// src/lib/clipboard.js
//
// Copia al portapapeles con degradación controlada.
//
// Contexto: navigator.clipboard exige contexto seguro y permiso de escritura.
// En navegadores headless o con permisos denegados, la promesa se rechaza y el
// error aparece en consola si no se captura. Este módulo:
//   1. Intenta la API asíncrona.
//   2. Si falla, usa document.execCommand('copy') sobre un textarea temporal.
//   3. Nunca lanza: devuelve siempre un resultado explícito.
// =============================================================================

/**
 * @param {string} texto
 * @returns {Promise<{ok: boolean, metodo: 'clipboard'|'execCommand'|null, error?: string}>}
 */
export async function copiarTexto(texto) {
  const contenido = typeof texto === 'string' ? texto : String(texto ?? '');
  if (!contenido) {
    return { ok: false, metodo: null, error: 'No hay contenido que copiar.' };
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(contenido);
      return { ok: true, metodo: 'clipboard' };
    }
  } catch (error) {
    // Permiso denegado o contexto no seguro: se intenta el método heredado.
  }

  try {
    const area = document.createElement('textarea');
    area.value = contenido;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = typeof document.execCommand === 'function' && document.execCommand('copy');
    area.remove();
    return ok
      ? { ok: true, metodo: 'execCommand' }
      : { ok: false, metodo: null, error: 'El navegador rechazó la copia.' };
  } catch (error) {
    return { ok: false, metodo: null, error: error instanceof Error ? error.message : String(error) };
  }
}

/**
 * Anuncia el resultado de una copia en un elemento de estado accesible.
 * @param {HTMLElement|null} nodo
 * @param {{ok: boolean, error?: string}} resultado
 * @param {string} [etiqueta]
 */
export function anunciarCopia(nodo, resultado, etiqueta = 'Código') {
  if (!nodo) return;
  nodo.textContent = resultado.ok
    ? `${etiqueta} copiado al portapapeles.`
    : `No se pudo copiar: ${resultado.error || 'permiso denegado por el navegador'}.`;
}
