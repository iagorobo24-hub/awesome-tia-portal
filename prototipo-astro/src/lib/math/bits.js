// =============================================================================
// src/lib/math/bits.js
//
// Operaciones de bits y palabras para TIA Portal.
//
// Contrato: todas las funciones son puras. Reutiliza el modelo numérico de
// numeric-types.js. Las operaciones respetan la anchura seleccionada
// (BYTE=8, WORD=16, DWORD=32). No aplica reglas implícitas de JavaScript.
// =============================================================================

import { PLC_TIPOS, valorAPatrónBits, patrónBitsAValor } from './numeric-types.js';

// Máscara para una anchura dada.
export function mascaraPara(bits) {
  return (1n << BigInt(bits)) - 1n;
}

/**
 * Resultado de operación de bits.
 * @typedef {object} BitResult
 * @property {bigint} valor - Resultado como BigInt.
 * @property {string} binario - Representación binaria con ancho.
 * @property {string} hexadecimal - Representación hexadecimal.
 * @property {number} valorDecimal - Valor decimal (interpretación sin signo).
 * @property {boolean} valido - Si la operación es válida.
 * @property {string|null} error - Mensaje de error.
 */

/**
 * Operación AND entre dos operandos de la misma anchura.
 */
export function opAnd(a, b, bits) {
  const m = mascaraPara(bits);
  const r = (a & b) & m;
  return formatearResultado(r, bits);
}

/**
 * Operación OR entre dos operandos.
 */
export function opOr(a, b, bits) {
  const m = mascaraPara(bits);
  const r = (a | b) & m;
  return formatearResultado(r, bits);
}

/**
 * Operación XOR entre dos operandos.
 */
export function opXor(a, b, bits) {
  const m = mascaraPara(bits);
  const r = (a ^ b) & m;
  return formatearResultado(r, bits);
}

/**
 * Operación NOT sobre un operando (dentro de la anchura).
 * NOT de cero produce el máximo de la anchura seleccionada.
 */
export function opNot(a, bits) {
  const m = mascaraPara(bits);
  const r = (~a) & m;
  return formatearResultado(r, bits);
}

/**
 * Desplazamiento a la izquierda (SHL).
 * El desplazamiento debe estar en [0, bits-1].
 */
export function opShl(a, desplazamiento, bits) {
  if (!Number.isInteger(desplazamiento) || desplazamiento < 0 || desplazamiento >= bits) {
    return { valido: false, error: `Desplazamiento fuera de rango [0,${bits - 1}]` };
  }
  const m = mascaraPara(bits);
  const r = (a << BigInt(desplazamiento)) & m;
  return formatearResultado(r, bits);
}

/**
 * Desplazamiento a la derecha (SHR).
 * El desplazamiento debe estar en [0, bits-1].
 */
export function opShr(a, desplazamiento, bits) {
  if (!Number.isInteger(desplazamiento) || desplazamiento < 0 || desplazamiento >= bits) {
    return { valido: false, error: `Desplazamiento fuera de rango [0,${bits - 1}]` };
  }
  const r = a >> BigInt(desplazamiento);
  return formatearResultado(r, bits);
}

/**
 * Activa un bit (pone a 1).
 */
export function setBit(valor, indice, bits) {
  if (!Number.isInteger(indice) || indice < 0 || indice >= bits) {
    return { valido: false, error: `Índice de bit fuera de rango [0,${bits - 1}]` };
  }
  const m = mascaraPara(bits);
  const r = (valor | (1n << BigInt(indice))) & m;
  return formatearResultado(r, bits);
}

/**
 * Desactiva un bit (pone a 0).
 */
export function clearBit(valor, indice, bits) {
  if (!Number.isInteger(indice) || indice < 0 || indice >= bits) {
    return { valido: false, error: `Índice de bit fuera de rango [0,${bits - 1}]` };
  }
  const m = mascaraPara(bits);
  const r = (valor & ~(1n << BigInt(indice))) & m;
  return formatearResultado(r, bits);
}

/**
 * Lee el valor de un bit (0 o 1).
 */
export function getBit(valor, indice, bits) {
  if (!Number.isInteger(indice) || indice < 0 || indice >= bits) return null;
  return Number((valor >> BigInt(indice)) & 1n);
}

/**
 * Invierte un bit (toggle).
 */
export function toggleBit(valor, indice, bits) {
  if (!Number.isInteger(indice) || indice < 0 || indice >= bits) {
    return { valido: false, error: `Índice de bit fuera de rango [0,${bits - 1}]` };
  }
  const m = mascaraPara(bits);
  const r = (valor ^ (1n << BigInt(indice))) & m;
  return formatearResultado(r, bits);
}

function formatearResultado(valor, bits) {
  const binario = valor.toString(2).padStart(bits, '0');
  const hex = '0x' + valor.toString(16).toUpperCase().padStart(Math.ceil(bits / 4), '0');
  return {
    valor,
    binario,
    hexadecimal: hex,
    valorDecimal: Number(valor),
    valido: true,
    error: null,
  };
}

/**
 * Renderiza un array de estados de bits (MSB primero).
 * @param {bigint} valor
 * @param {number} bits
 * @returns {number[]} Array de 0/1, índice 0 = MSB.
 */
export function bitsArray(valor, bits) {
  const resultado = [];
  for (let i = bits - 1; i >= 0; i--) {
    resultado.push(Number((valor >> BigInt(i)) & 1n));
  }
  return resultado;
}
