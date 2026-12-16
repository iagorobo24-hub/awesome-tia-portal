// =============================================================================
// src/lib/validation.js
//
// Validación de entradas para herramientas de ingeniería.
//
// Contrato: todas las funciones son puras. Devuelven { valido, valor, error }.
// =============================================================================

import { esIntValido, esFinito, esRealRepresentable } from './math/scaling.js';

function parseStrict(v) {
  if (typeof v !== "string") return v;
  const t=v.trim();
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(t) ? Number(t) : NaN;
}

/**
 * Valida un valor numérico como entero en rango INT de Siemens.
 * @param {number|string} v
 * @returns {object} { valido, valor: number|null, error: string|null }
 */
export function validarInt(v) {
  const num = parseStrict(v);
  if (!esFinito(num)) return { valido: false, valor: null, error: 'Valor no numérico.' };
  if (!Number.isInteger(num)) return { valido: false, valor: null, error: 'Debe ser un número entero.' };
  if (num < -32768 || num > 32767) return { valido: false, valor: null, error: 'Fuera del rango INT (-32768..32767).' };
  return { valido: true, valor: num, error: null };
}

/**
 * Valida un valor REAL (punto flotante finito).
 * @param {number|string} v
 * @returns {object} { valido, valor: number|null, error: string|null }
 */
export function validarReal(v) {
  const num = parseStrict(v);
  if (!esRealRepresentable(num)) return { valido: false, valor: null, error: 'Valor no numérico o no representable en REAL.' };
  return { valido: true, valor: num, error: null };
}

/**
 * Valida que un valor esté dentro de un rango [min, max].
 * @param {number} v
 * @param {number} min
 * @param {number} max
 * @returns {object} { valido, valor, error }
 */
export function validarRango(v, min, max) {
  if (![v,min,max].every(Number.isFinite) || min > max || v < min || v > max) {
    return { valido: false, valor: v, error: `Fuera del rango [${min}, ${max}].` };
  }
  return { valido: true, valor: v, error: null };
}

/**
 * Valida un desplazamiento de bits para una anchura dada.
 * @param {number} desplazamiento
 * @param {number} bits
 * @returns {object} { valido, valor, error }
 */
export function validarDesplazamiento(desplazamiento, bits) {
  const d = parseStrict(desplazamiento);
  if (!Number.isInteger(d)) return { valido: false, valor: null, error: 'El desplazamiento debe ser entero.' };
  if (d < 0 || d >= bits) return { valido: false, valor: null, error: `Fuera del rango [0, ${bits - 1}].` };
  return { valido: true, valor: d, error: null };
}

/**
 * Valida un índice de bit para una anchura dada.
 * @param {number} indice
 * @param {number} bits
 * @returns {object} { valido, valor, error }
 */
export function validarIndiceBit(indice, bits) {
  const i = parseStrict(indice);
  if (!Number.isInteger(i)) return { valido: false, valor: null, error: 'El índice de bit debe ser entero.' };
  if (i < 0 || i >= bits) return { valido: false, valor: null, error: `Índice de bit fuera de rango [0, ${bits - 1}].` };
  return { valido: true, valor: i, error: null };
}

/**
 * Valida un identificador SCL (nombre de variable, DB, instancia).
 * @param {string} nombre
 * @returns {object} { valido, error }
 */
export function validarIdentificadorSCL(nombre) {
  if (!nombre || typeof nombre !== 'string') return { valido: false, error: 'Identificador vacío.' };
  if (/[^a-zA-Z0-9_]/.test(nombre)) return { valido: false, error: 'Caracteres no permitidos (solo alfanuméricos y guión bajo).' };
  if (/^\d/.test(nombre)) return { valido: false, error: 'No puede empezar por número.' };
  return { valido: true, error: null };
}
