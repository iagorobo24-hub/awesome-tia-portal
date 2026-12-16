// =============================================================================
// src/lib/math/time.js
//
// Tratamiento de literales TIME de Siemens TIA Portal.
//
// Contrato: todas las funciones son puras. Contrasta límites y gramática con
// documentación oficial de Siemens.
//
// Grámatica TIME: T#<signo><valor>[<unidad>] o T#<valor1><unidad1><valor2><unidad2>...
//   Unidades: ms, s, min, h, d, w, mo, y
//   Rango: T#-24d20h31m23s648ms a T#24d20h31m23s647ms (TIME es signed 32-bit).
//   Resolución: 1 ms
// =============================================================================

// Factores de conversión a milisegundos.
export const FACTORES_MS = {
  ms: 1,
  s: 1000,
  min: 60000,
  h: 3600000,
  d: 86400000,
  w: 604800000,
  mo: 2592000000,  // Approximado: 30 días
  y: 31536000000,  // Approximado: 365 días
};

export const UNIDADES = Object.keys(FACTORES_MS);

// Límite máximo de TIME en TIA Portal: T#24d20h31m23s647ms (2^31 - 1 ms).
// Límite mínimo de TIME en TIA Portal: T#-24d20h31m23s648ms (-2^31 ms).
export const TIME_MAX_MS = BigInt(24 * 86400000 + 20 * 3600000 + 31 * 60000 + 23 * 1000 + 647);
export const TIME_MIN_MS = BigInt(-2147483648);

/**
 * Resultado de operación de tiempo.
 * @typedef {object} TimeResult
 * @property {boolean} valido
 * @property {string|null} error
 * @property {bigint|null} ms - Valor en milisegundos.
 * @property {string|null} literal - Literal TIME de Siemens (p. ej. T#5s).
 * @property {{valor:number,unidad:string}[]|null} desglose - Componentes del literal.
 * @property {number} [resultado] - Conversión numérica, cuando se solicita.
 * @property {boolean} [dentroDeLimite] - Rango TIME, cuando se solicita.
 */

/**
 * Convierte un valor de una unidad de tiempo a milisegundos.
 *
 * @param {number|bigint} valor
 * @param {string} origen - Unidad de origen (ms, s, min, h, d, w, mo, y).
 * @returns {bigint} Milisegundos.
 */
export function aMilisegundos(valor, origen) {
  const f = FACTORES_MS[origen];
  if (f === undefined) throw new Error(`Unidad desconocida: ${origen}`);
  if (typeof valor === 'bigint') return valor * BigInt(f);
  if (!Number.isFinite(valor)) throw new Error('Invalid numeric time');
  const match=String(valor).match(/^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i);
  if(!match) throw new Error('Invalid numeric time');
  const frac=match[3]||'', exp=Number(match[4]||0)-frac.length;
  let numerator=BigInt(match[2]+frac)*BigInt(f),denominator=1n;
  if(exp>=0)numerator*=10n**BigInt(exp);else denominator=10n**BigInt(-exp);
  if(numerator%denominator!==0n)throw new Error('Resolution below 1 ms');
  return (match[1]? -1n:1n)*(numerator/denominator);
}

/**
 * Convierte milisegundos a una unidad de tiempo.
 *
 * @param {bigint} ms
 * @param {string} destino - Unidad de destino.
 * @returns {number} Valor en la unidad destino (con decimales).
 */
export function desdeMilisegundos(ms, destino) {
  const f = FACTORES_MS[destino];
  if (f === undefined) throw new Error(`Unidad desconocida: ${destino}`);
  return Number(ms) / f;
}

/**
 * Comprueba si un valor en milisegundos cabe en el tipo TIME de TIA Portal.
 *
 * @param {bigint} ms
 * @returns {boolean}
 */
export function estaDentroDeLimiteTIME(ms) {
  return ms >= TIME_MIN_MS && ms <= TIME_MAX_MS;
}

/**
 * Genera un literal TIME normalizado de Siemens a partir de milisegundos.
 *
 * Utiliza la mayor unidad posible sin perder precisión (resolución 1 ms).
 *
 * @param {bigint} ms - Milisegundos (debe estar dentro del límite TIME).
 * @returns {string} Literal TIME (p. ej. T#5s, T#250ms).
 */
export function generarLiteralTIME(ms) {
  if (ms < TIME_MIN_MS || ms > TIME_MAX_MS) {
    throw new Error(`Valor fuera del rango TIME: ${ms} ms`);
  }

  if (ms === 0n) return 'T#0ms';

  const esNegativo = ms < 0n;
  let restante = esNegativo ? -ms : ms;
  let partes = [];

  const orden = ['y', 'mo', 'd', 'h', 'min', 's', 'ms'];
  for (const u of orden) {
    const f = BigInt(FACTORES_MS[u]);
    if (f === 0n) continue;
    const valor = restante / f;
    if (valor > 0n) {
      partes.push({ valor: Number(valor), unidad: u });
      restante = restante % f;
    }
  }

  if (restante > 0n) {
    partes.push({ valor: Number(restante), unidad: 'ms' });
  }

  if (partes.length === 0) return 'T#0ms';

  const signo = esNegativo ? '-' : '';
  const literal = 'T#' + signo + partes.map(p => `${p.valor}${p.unidad}`).join('');
  return literal;
}

/**
 * Analiza un literal TIME de Siemens y devuelve los milisegundos.
 *
 * Acepta: T#5s, T#250ms, T#1h, T#2d, T#1h30min, T#-5s (signo negativo válido).
 *
 * @param {string} literal - Literal TIME.
 * @returns {TimeResult}
 */
export function analizarLiteralTIME(literal) {
  const resultado = { valido: false, error: null, ms: null, literal: null, desglose: null };

  if (!literal || typeof literal !== 'string') {
    resultado.error = 'Literal TIME vacío.';
    return resultado;
  }

  const texto = literal.trim();

  // Debe empezar por T#
  const m = texto.match(/^T#(.+)$/i);
  if (!m) {
    resultado.error = 'El literal TIME debe empezar por T#.';
    return resultado;
  }

  const cuerpo = m[1];
  if (cuerpo === '') {
    resultado.error = 'Literal TIME incompleto.';
    return resultado;
  }

  // Parsear: secuencia de [signo][valor][unidad].
  // Signo solo al principio del primero.
  const tokenRe = /^([+-]?)(\d+(?:\.\d+)?)([a-zA-Z]+)/;
  let resto = cuerpo;
  let totalMs = 0n;
  let esPrimero = true;
  let signoGlobal = 1n;
  const desglose = [];

  while (resto.length > 0) {
    const tm = resto.match(tokenRe);
    if (!tm) {
      resultado.error = `No se puede analizar "${resto}" en el literal TIME.`;
      return resultado;
    }

    const signoStr = tm[1];
    const valorStr = tm[2];
    const unidad = tm[3].toLowerCase();

    if (!FACTORES_MS[unidad]) {
      resultado.error = `Unidad de tiempo desconocida: ${unidad}.`;
      return resultado;
    }

    // Validar que el valor sea finito y no tenga demasiados decimales.
    const valorNum = Number(valorStr);
    if (!isFinite(valorNum)) {
      resultado.error = `Valor no válido: ${valorStr}.`;
      return resultado;
    }

    // Validar resolución temporal: TIME tiene resolución de 1 ms.
    // Los valores fraccionarios que no se mapeen a ms enteros se rechazan.
    const [whole, fraction = ""] = valorStr.split(".");
    const denominator = 10n ** BigInt(fraction.length);
    const numerator = BigInt(whole + fraction) * BigInt(FACTORES_MS[unidad]);
    if (numerator % denominator !== 0n) {
      resultado.error = `Resolución insuficiente: "${valorStr}${unidad}" no se representa en milisegundos enteros.`;
      return resultado;
    }

    const signo = signoStr === '-' ? -1n : 1n;
    if (esPrimero) {
      signoGlobal = signo;
      esPrimero = false;
    } else if (signoStr !== '' && signo !== signoGlobal) {
      resultado.error = 'No se permiten signos mixtos en un literal TIME.';
      return resultado;
    }

    // Convertir a milisegundos con precisión BigInt.
    // valorStr puede tener decimales; convertir a ms enteros.
    // El signo global se aplica a todas las partes del literal compuesto.
    const valorMs = numerator / denominator;
    totalMs += signoGlobal * valorMs;

    desglose.push({ valor: valorNum, unidad });
    resto = resto.slice(tm[0].length);
  }

  // Verificar límites TIME.
  if (totalMs < TIME_MIN_MS || totalMs > TIME_MAX_MS) {
    resultado.error = `Literal fuera del rango TIME (${TIME_MIN_MS} a ${TIME_MAX_MS} ms).`;
    return resultado;
  }

  resultado.valido = true;
  resultado.ms = totalMs;
  resultado.literal = literal;
  resultado.desglose = desglose;
  return resultado;
}

/**
 * Convierte entre unidades de tiempo (con conversión matemática exacta).
 *
 * @param {number} valor
 * @param {string} origen
 * @param {string} destino
 * @returns {TimeResult}
 */
export function convertirUnidades(valor, origen, destino) {
  if (!isFinite(valor)) {
    return { valido: false, error: 'Valor no numérico.', ms: null, literal: null, desglose: null };
  }
  if (!FACTORES_MS[origen] || !FACTORES_MS[destino]) {
    return { valido: false, error: 'Unidad desconocida.', ms: null, literal: null, desglose: null };
  }

  let ms;
  try { ms = aMilisegundos(valor, origen); }
  catch(e) { return {valido:false,error:e.message,ms:null,literal:null,desglose:null}; }
  const dentro = estaDentroDeLimiteTIME(ms);

  let literal = null;
  if (dentro) {
    try { literal = generarLiteralTIME(ms); } catch (e) { literal = null; }
  }

  const resultadoNum = desdeMilisegundos(ms, destino);

  return {
    valido: true,
    error: dentro ? null : 'Resultado fuera del rango TIME de Siemens.',
    ms,
    literal,
    desglose: null,
    resultado: resultadoNum,
    dentroDeLimite: dentro,
  };
}

/**
 * Obtiene los límites del tipo TIME de Siemens TIA Portal.
 * TIME es un tipo signed 32-bit: -2^31 a 2^31-1 ms.
 */
export function obtenerLimitesTIME() {
  return {
    min: {
      ms: TIME_MIN_MS,
      literal: generarLiteralTIME(TIME_MIN_MS),
      desglose: '-24 d, 20 h, 31 min, 23 s, 648 ms',
    },
    max: {
      ms: TIME_MAX_MS,
      literal: generarLiteralTIME(TIME_MAX_MS),
      desglose: '24 d, 20 h, 31 min, 23 s, 647 ms',
    },
  };
}

/**
 * Obtiene la representación del límite máximo TIME (compatibilidad).
 * @deprecated Use obtenerLimitesTIME() instead.
 */
export function obtenerLimiteMaximo() {
  return obtenerLimitesTIME().max;
}
