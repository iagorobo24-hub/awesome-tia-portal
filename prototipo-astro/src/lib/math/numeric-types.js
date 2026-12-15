// =============================================================================
// src/lib/math/numeric-types.js
//
// Modelo numérico PLC exacto basado en BigInt.
//
// Proporciona conversión entre decimal, binario y hexadecimal para los tipos
// enteros de Siemens TIA Portal: BYTE, WORD, DWORD, SINT, INT, DINT, USINT,
// UINT, UDINT.
//
// Contrato: todas las funciones son puras. Usa BigInt para evitar los errores
// de `>>> 0` y `1 << bits` en tipos firmados y anchos de 8/16/32 bits.
//
// Distingue:
//   - Valor numérico firmado (entrada del usuario como número con signo).
//   - Patrón de bits (entrada del usuario como máscara binaria/hexadecimal).
//
// No trunca ni envuelve silenciosamente valores fuera de rango.
// =============================================================================

// Definición de tipos PLC: anchura, rango, interpretación firmada/sin signo.
export const PLC_TIPOS = {
  BYTE:   { bits: 8,  signado: false, min: 0n,        max: 255n,        nombre: 'BYTE' },
  WORD:   { bits: 16, signado: false, min: 0n,        max: 65535n,      nombre: 'WORD' },
  DWORD:  { bits: 32, signado: false, min: 0n,        max: 4294967295n, nombre: 'DWORD' },
  SINT:   { bits: 8,  signado: true,  min: -128n,     max: 127n,        nombre: 'SINT' },
  INT:    { bits: 16, signado: true,  min: -32768n,   max: 32767n,      nombre: 'INT' },
  DINT:   { bits: 32, signado: true,  min: -2147483648n, max: 2147483647n, nombre: 'DINT' },
  USINT:  { bits: 8,  signado: false, min: 0n,        max: 255n,        nombre: 'USINT' },
  UINT:   { bits: 16, signado: false, min: 0n,        max: 65535n,      nombre: 'UINT' },
  UDINT:  { bits: 32, signado: false, min: 0n,        max: 4294967295n, nombre: 'UDINT' },
};

/**
 * Resultado de conversión numérica PLC.
 * @typedef {object} ConversionResult
 * @property {boolean} valido - Si la conversión es válida.
 * @property {string|null} error - Mensaje de error si no es válido.
 * @property {bigint|null} valorBigInt - Valor como BigInt (patrón de bits).
 * @property {number|null} valorFirmado - Interpretación firmada como número JS.
 * @property {number|null} valorSinSigno - Interpretación sin signo como número JS.
 * @property {string|null} binario - Representación binaria con ancho del tipo.
 * @property {string|null} hexadecimal - Representación hexadecimal (Siemens 16#).
 * @property {string|null} decimal - Representación decimal.
 * @property {boolean} desbordado - Si el valor excede el rango del tipo.
 */

/**
 * Convierte una entrada de usuario a BigInt (patrón de bits).
 *
 * Acepta:
 *   - Decimal: "255", "-1", "0"
 *   - Hexadecimal Siemens: "16#FF", "0xFF", "FFh"
 *   - Binario Siemens: "2#11111111", "0b11111111"
 *
 * @param {string} s - Cadena de entrada.
 * @returns {bigint|null} BigInt o null si no se puede parsear.
 */
export function parseEntradaPLC(s) {
  if (s === null || s === undefined) return null;
  const texto = String(s).trim();
  if (texto === '') return null;

  // Hexadecimal Siemens: 16#FF o 0xFF
  const mHex = texto.match(/^16#([0-9A-Fa-f]+)$/);
  if (mHex) return BigInt('0x' + mHex[1]);
  const mHex0x = texto.match(/^0x([0-9A-Fa-f]+)$/i);
  if (mHex0x) return BigInt('0x' + mHex0x[1]);

  // Binario Siemens: 2#1111 o 0b1111 (explicit prefix)
  const mBin2 = texto.match(/^2#([01]+)$/);
  if (mBin2) return BigInt('0b' + mBin2[1]);
  const mBin0b = texto.match(/^0b([01]+)$/i);
  if (mBin0b) return BigInt('0b' + mBin0b[1]);
  const mHexSuffix = texto.match(/^([0-9A-Fa-f]+)h$/i);
  if (mHexSuffix) return BigInt('0x'+mHexSuffix[1]);

  // Decimal con signo opcional; suffix 2 is ambiguous, use 2# or 0b.
  const mDec = texto.match(/^-?\d+$/);
  if (mDec) return BigInt(texto);

  // Decimal con punto flotante que es entero (p. ej. "255.0")
  const mDecFloat = texto.match(/^-?\d+\.0+$/);
  if (mDecFloat) return BigInt(texto.replace(/\.0+$/, ''));

  return null;
}

/**
 * Convierte un valor numérico (entrada firmada) a un patrón de bits BigInt,
 * respetando la interpretación firmada del tipo.
 *
 * Para tipos firmados, un valor negativo se convierte a su representación
 * en complemento a dos dentro del ancho del tipo.
 *
 * @param {number|bigint} valor - Valor numérico.
 * @param {object} tipo - Definición del tipo PLC.
 * @returns {bigint} Patrón de bits como BigInt.
 */
export function valorAPatrónBits(valor, tipo) {
  const v = typeof valor === 'bigint' ? valor : BigInt(valor);
  const bits = tipo.bits;
  const mascara = (1n << BigInt(bits)) - 1n;

  if (tipo.signado && v < 0n) {
    // Complemento a dos: v + 2^bits
    return (v + (1n << BigInt(bits))) & mascara;
  }
  return v & mascara;
}

/**
 * Convierte un patrón de bits BigInt a su interpretación firmada, si el tipo
 * es firmado. Para tipos sin signo, devuelve el valor tal cual.
 *
 * @param {bigint} patron - Patrón de bits.
 * @param {object} tipo - Definición del tipo PLC.
 * @returns {bigint} Valor interpretado.
 */
export function patrónBitsAValor(patron, tipo) {
  if (!tipo.signado) return patron;

  const bits = tipo.bits;
  const bitSigno = 1n << BigInt(bits - 1);
  const modulo = 1n << BigInt(bits);

  // Si el bit de signo está 1, interpretar como negativo (complemento a dos).
  if ((patron & bitSigno) !== 0n) {
    return patron - modulo;
  }
  return patron;
}

/**
 * Realiza una conversión numérica PLC completa.
 *
 * @param {string} entrada - Cadena de entrada del usuario.
 * @param {string} tipoId - Identificador del tipo PLC (BYTE, WORD, etc.).
 * @param {boolean} modoPatronBits - Si true, la entrada es un patrón de bits
 *                                   (sin signo); si false, es un valor numérico
 *                                   firmado.
 * @returns {ConversionResult}
 */
export function convertir(entrada, tipoId, modoPatronBits = false) {
  const tipo = PLC_TIPOS[tipoId];
  if (!tipo) {
    return { valido: false, error: `Tipo PLC desconocido: ${tipoId}` };
  }

  const patron = parseEntradaPLC(entrada);
  if (patron === null) {
    return { valido: false, error: 'Entrada no reconocida. Use decimal, 16#hex o 2#bin.' };
  }

  let valorInterpretado;
  let patronBits;
  let desbordado = false;

  const mascara = (1n << BigInt(tipo.bits)) - 1n;

  if (modoPatronBits) {
    // El usuario introdujo un patrón de bits; interpretar según el tipo.
    patronBits = patron & mascara;
    if ((patron & ~mascara) !== 0n) {
      desbordado = true; // El patrón no cabe en los bits del tipo
    }
    valorInterpretado = patrónBitsAValor(patronBits, tipo);
  } else {
    // El usuario introdujo un valor numérico (con signo posible).
    // Verificar desbordamiento ANTES de convertir a patrón de bits:
    // el valor debe estar dentro del rango del tipo.
    if (patron < tipo.min || patron > tipo.max) {
      desbordado = true;
    }
    patronBits = valorAPatrónBits(patron, tipo);
    valorInterpretado = patrónBitsAValor(patronBits, tipo);
  }

  // Número JS seguro (los valores de 32 bits caben en number).
  const valorFirmado = tipo.signado ? Number(valorInterpretado) : Number(patronBits);
  const valorSinSigno = Number(patronBits);

  const binario = patronBits.toString(2).padStart(tipo.bits, '0');
  const hex = '16#' + patronBits.toString(16).toUpperCase().padStart(Math.ceil(tipo.bits / 4), '0');

  return {
    valido: true,
    error: null,
    valorBigInt: valorInterpretado,
    valorFirmado,
    valorSinSigno,
    binario,
    hexadecimal: hex,
    decimal: valorInterpretado.toString(),
    desbordado,
  };
}

/**
 * Genera literales PLC compatibles con la sintaxis de Siemens TIA Portal.
 *
 * @param {number|bigint} valor - Valor interpretado.
 * @param {string} tipoId - Tipo PLC.
 * @returns {object} { decimal, hexadecimal, binario }
 */
export function generarLiterales(valor, tipoId) {
  const tipo = PLC_TIPOS[tipoId];
  if (!tipo) return null;

  const v = typeof valor === 'bigint' ? valor : BigInt(valor);
  const patron = valorAPatrónBits(v, tipo);

  const hex = '16#' + patron.toString(16).toUpperCase().padStart(Math.ceil(tipo.bits / 4), '0');
  const bin = '2#' + patron.toString(2).padStart(tipo.bits, '0');
  const dec = patrónBitsAValor(patron, tipo).toString();

  return { decimal: dec, hexadecimal: hex, binario: bin };
}
