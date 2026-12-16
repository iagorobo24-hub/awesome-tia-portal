// =============================================================================
// src/lib/export.js
//
// Exportadores para herramientas de ingeniería.
//
// Contrato: funciones puras. Escapa correctamente campos CSV y protege
// frente a interpretaciones de fórmulas en hojas de cálculo.
// =============================================================================

/**
 * Escapa un valor para CSV según RFC 4180.
 * Protege frente a inyección de fórmulas (valores que empiezan por =, +, -, @).
 * @param {string|number|bigint} valor
 * @returns {string}
 */
export function escapeCSV(valor) {
  if (typeof valor === 'bigint' || (typeof valor === 'number' && Number.isFinite(valor))) return String(valor);
  let s = String(valor ?? '');
  if (/^[=+@-]/.test(s.trimStart()) || /^[\t\r\n]/.test(s)) s = "'" + s;
  if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g,'""') + '"';
  return s;
}

/**
 * Exporta un array de filas a CSV.
 * @param {string[]} cabeceras
 * @param {Array<Array<string|number|bigint>>} filas
 * @returns {string} Contenido CSV.
 */
export function exportarCSV(cabeceras, filas) {
  const lineas = [cabeceras.map(c => escapeCSV(c)).join(',')];
  for (const fila of filas) {
    lineas.push(fila.map(c => escapeCSV(c)).join(','));
  }
  return lineas.join('\r\n');
}

/**
 * Descarga un blob como archivo en el navegador.
 * @param {string} contenido
 * @param {string} nombreArchivo
 * @param {string} tipoMime
 */
export function descargarArchivo(contenido, nombreArchivo, tipoMime = 'text/csv; charset=utf-8') {
  const blob = new Blob([contenido], { type: tipoMime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreArchivo;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Genera un manifiesto de selección descargable (JSON).
 * @param {object} seleccion - { recurso: [archivos] }
 * @returns {string} JSON serializado.
 */
export function generarManifiestoSeleccion(seleccion) {
  const manifiesto = {
    generado: new Date().toISOString(),
    portal: 'Awesome TIA Portal',
    seleccion,
  };
  return JSON.stringify(manifiesto, null, 2);
}
