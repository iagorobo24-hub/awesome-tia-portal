// =============================================================================
// src/lib/math/addressing.js
//
// Modelo de direccionamiento basado en intervalos de bits para TIA Portal.
//
// Contrato: todas las funciones son puras. Distingue:
//   - Compartir byte (dos direcciones tocan el mismo byte).
//   - Solapar bits efectivamente (dos direcciones comparten al menos un bit).
//   - Pertenecer a áreas distintas (no solapan nunca).
//
// No presupone que una dirección exista físicamente en una CPU concreta.
// =============================================================================

// Áreas de memoria de TIA Portal.
export const AREAS = {
  E: { id: 'E', nombre: 'Entrada', scl: 'I', descripcion: 'Entradas (E / I)' },
  A: { id: 'A', nombre: 'Salida', scl: 'Q', descripcion: 'Salidas (A / Q)' },
  M: { id: 'M', nombre: 'Marca', scl: 'M', descripcion: 'Marcas (M)' },
};

// Tipos de direccionamiento y su anchura en bytes.
export const TIPOS_DIR = {
  X: { id: 'X', nombre: 'Bit', bytes: 1, maxBit: 7, sufijo: '.X', permiteBit: true },
  B: { id: 'B', nombre: 'Byte', bytes: 1, maxBit: null, sufijo: 'B', permiteBit: false },
  W: { id: 'W', nombre: 'Word', bytes: 2, maxBit: null, sufijo: 'W', permiteBit: false },
  D: { id: 'D', nombre: 'Double Word', bytes: 4, maxBit: null, sufijo: 'D', permiteBit: false },
};

/**
 * Dirección normalizada de TIA Portal.
 * @typedef {object} Direccion
 * @property {string} area - 'E', 'A' o 'M'.
 * @property {string} tipo - 'X', 'B', 'W' o 'D'.
 * @property {number} numero - Número de byte de inicio.
 * @property {number|null} bit - Índice de bit (solo para tipo X).
 * @property {number} bitInicio - Índice de bit absoluto (0-based desde byte 0).
 * @property {number} bitFin - Índice de bit absoluto final (inclusive).
 * @property {number} byteInicio - Byte de inicio.
 * @property {number} byteFin - Byte final.
 * @property {string} original - Cadena original de entrada.
 */

/**
 * Analiza una cadena de dirección y devuelve un objeto Direccion.
 *
 * Formatos admitidos:
 *   - I0.0, Q4.7, M2.3 (bit)
 *   - MB2, MW10, MD20 (byte/word/double word sin bit)
 *   - IB0, IW10, ID20 (SCL style con I/Q/M)
 *
 * Rechaza:
 *   - Índices de bit en tipos BYTE, WORD, DWORD (p. ej. IW10.3).
 *   - Formatos inválidos.
 *
 * @param {string} s - Cadena de dirección.
 * @returns {Direccion|null} Objeto de dirección o null si es inválida.
 */
export function parseDir(s) {
  if (!s || typeof s !== 'string') return null;

  const texto = s.trim().toUpperCase();

  // Patrón: Área (E/I/A/Q/M) + Tipo opcional (B/W/D) + Número + .Bit opcional
  const m = texto.match(/^(E|I|A|Q|M)([BWD]?)(\d+)(?:\.(\d+))?$/);
  if (!m) return null;

  const areaRaw = m[1];
  let area;
  if (areaRaw === 'E' || areaRaw === 'I') area = 'E';
  else if (areaRaw === 'A' || areaRaw === 'Q') area = 'A';
  else if (areaRaw === 'M') area = 'M';
  else return null;

  const tipoRaw = m[2];
  let tipo;
  if (tipoRaw === '') {
    // Sin sufijo: se trata como bit (X) según convención de TIA Portal.
    tipo = 'X';
  } else if (tipoRaw === 'B') {
    tipo = 'B';
  } else if (tipoRaw === 'W') {
    tipo = 'W';
  } else if (tipoRaw === 'D') {
    tipo = 'D';
  } else {
    return null;
  }

  const numero = parseInt(m[3], 10);
  if (!Number.isSafeInteger(numero) || numero > Math.floor(Number.MAX_SAFE_INTEGER / 8)-4) return null;
  const bitStr = m[4];
  let bit = null;

  if (bitStr !== undefined) {
    bit = parseInt(bitStr, 10);
    // Solo tipo X permite índice de bit.
    if (tipo !== 'X') return null; // IW10.3 inválido
    if (bit < 0 || bit > TIPOS_DIR.X.maxBit) return null;
  } else if (tipo === 'X') {
    bit = 0; // Si es bit sin índice, asume bit 0.
  }

  const tipoInfo = TIPOS_DIR[tipo];
  const byteInicio = numero;
  const byteFin = numero + tipoInfo.bytes - 1;

  // Calcular intervalo de bits absolutos (bit 0 = bit menos significativo del byte 0).
  const bitInicio = byteInicio * 8 + (bit !== null ? bit : 0);
  // Para tipo X (bit individual), bitFin = bitInicio (un solo bit).
  // Para otros tipos, bitFin cubre todos los bits del rango de bytes.
  const bitFin = tipo === 'X' ? bitInicio : byteFin * 8 + 7;

  return {
    area,
    tipo,
    numero,
    bit,
    bitInicio,
    bitFin,
    byteInicio,
    byteFin,
    original: s,
  };
}

/**
 * Genera una cadena de dirección a partir de sus componentes.
 *
 * @param {string} area - 'E', 'A' o 'M'.
 * @param {string} tipo - 'X', 'B', 'W' o 'D'.
 * @param {number} numero - Número de byte.
 * @param {number|null} bit - Índice de bit (solo tipo X).
 * @returns {string} Cadena de dirección (p. ej. "I0.0", "MW10").
 */
export function generarDir(area, tipo, numero, bit = null) {
  if (typeof area !== 'string' || typeof tipo !== 'string' || !Object.hasOwn(AREAS, area) || !Object.hasOwn(TIPOS_DIR, tipo)) return null;
  const tipoInfo = TIPOS_DIR[tipo];
  if (!Number.isSafeInteger(numero) || numero < 0 || numero > Math.floor(Number.MAX_SAFE_INTEGER/8)-4) return null;

  const areaInfo = AREAS[area];
  if (!areaInfo) return null;

  // Usar notación SCL (I/Q/M) para el prefijo.
  const prefijo = areaInfo.scl;

  if (tipo === 'X') {
    const b = bit !== null ? bit : 0;
    if (!Number.isInteger(b) || b < 0 || b > tipoInfo.maxBit) return null;
    return `${prefijo}${numero}.${b}`;
  }
  if (bit !== null) return null;
  // Formato TIA Portal: área + tipo + número (p. ej. MW10, no M10W)
  return `${prefijo}${tipoInfo.sufijo.replace('.', '')}${numero}`;
}

/**
 * Comprueba si dos direcciones comparten al menos un byte.
 */
export function compartenByte(d1, d2) {
  if (d1.area !== d2.area) return false;
  return !(d1.byteFin < d2.byteInicio || d2.byteFin < d1.byteInicio);
}

/**
 * Comprueba si dos direcciones solapan bits efectivamente.
 * Dos direcciones solapan si están en la misma área y sus intervalos de bits
 * se intersecan.
 */
export function solapanBits(d1, d2) {
  if (d1.area !== d2.area) return false;
  return !(d1.bitFin < d2.bitInicio || d2.bitFin < d1.bitInicio);
}

/**
 * Comprueba si dos direcciones están en áreas distintas.
 */
export function areasDistintas(d1, d2) {
  return d1.area !== d2.area;
}

/**
 * Calcula la intersección de dos direcciones que solapan.
 * Devuelve el rango de bits compartido o null si no solapan.
 */
export function interseccion(d1, d2) {
  if (!solapanBits(d1, d2)) return null;
  const bitInicio = Math.max(d1.bitInicio, d2.bitInicio);
  const bitFin = Math.min(d1.bitFin, d2.bitFin);
  return { bitInicio, bitFin, area: d1.area };
}

/**
 * Valida que una dirección sea apta para bloques optimizados.
 * Las direcciones absolutas no se recomiendan en bloques optimizados.
 *
 * @param {Direccion} d
 * @returns {object} { valido, advertencia }
 */
export function validarParaBloqueOptimizado(d) {
  return {
    valido: true,
    advertencia: 'Las direcciones absolutas no son apropiadas para bloques optimizados. Use acceso simbólico (etiquetas).',
  };
}
