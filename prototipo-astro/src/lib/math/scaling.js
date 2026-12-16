// =============================================================================
// src/lib/math/scaling.js
//
// Lógica pura de escalado analógico, basada en el algoritmo real de
// FC_Escalado (Siemens TIA Portal V20).
//
// Contrato: todas las funciones son puras (sin efectos secundarios, sin
// acceso al DOM). Devuelven objetos con { valor, estado, metadatos }.
//
// Algoritmo de FC_Escalado (SCL original):
//
//   IF #iRawMax = #iRawMin THEN
//      #rEscalado := #rEscalaMin;
//   ELSE
//      #rEscalado := #rEscalaMin
//                 + ((INT_TO_REAL(#iValorCrudo) - INT_TO_REAL(#iRawMin))
//                    / (INT_TO_REAL(#iRawMax) - INT_TO_REAL(#iRawMin)))
//                 * (#rEscalaMax - #rEscalaMin);
//   END_IF;
//
// Propiedades:
//   - Las restas se hacen EN REAL, no en INT.
//   - Conversión INT→REAL antes de restar.
//   - División por cero protegida: devuelve EscalaMin.
//   - Sin saturación: extrapolación fuera del rango configurado.
//   - Rangos invertidos admitidos.
// =============================================================================

// Límites del tipo INT de Siemens TIA Portal.
export const INT_MIN = -32768;
export const INT_MAX = 32767;

// El resultado web es una estimación matemática (Number); no una emulación de CPU.
// Rechaza entradas y operaciones cuyo redondeo a float32 desborde o pierda
// completamente un valor no nulo. No garantiza igualdad bit a bit con TIA V20.
export function esRealRepresentable(v) {
  return esFinito(v) && Number.isFinite(Math.fround(v)) && (v === 0 || Math.fround(v) !== 0);
}

const errorReal = etapa => ({ valor:null, estado:'error', metadatos:{
  motivo:'real_no_representable', etapa,
  nota:'Valor u operación no representable en REAL ('+etapa+').'
}});

// Valor de tolerancia para comparaciones de punto flotante.
export const EPSILON = 1e-9;

/**
 * Comprueba si un valor es un número finito.
 * @param {number} v
 * @returns {boolean}
 */
export function esFinito(v) {
  return typeof v === 'number' && isFinite(v);
}

/**
 * Comprueba si un valor es un entero válido dentro de los límites INT.
 * @param {number} v
 * @returns {boolean}
 */
export function esIntValido(v) {
  return typeof v === 'number' && Number.isInteger(v) && v >= INT_MIN && v <= INT_MAX;
}

/**
 * Resultado del escalado.
 * @typedef {object} ScalingResult
 * @property {number|null} valor - Valor escalado, o null si hay error.
 * @property {string} estado - 'ok' | 'degenerado' | 'fuera_rango' | 'error'
 * @property {object} metadatos - Información adicional del cálculo.
 */

/**
 * Escala un valor crudo (INT) a unidades de ingeniería (REAL).
 *
 * @param {number} raw - Valor crudo (debe ser entero en rango INT).
 * @param {number} rawMin - Raw mínimo (INT).
 * @param {number} rawMax - Raw máximo (INT).
 * @param {number} escalaMin - Escala de ingeniería mínima (REAL).
 * @param {number} escalaMax - Escala de ingeniería máxima (REAL).
 * @returns {ScalingResult}
 */
export function escalar(raw, rawMin, rawMax, escalaMin, escalaMax) {
  // Validar que todas las entradas sean finitas.
  if (!esFinito(raw) || !esFinito(rawMin) || !esFinito(rawMax) || !esFinito(escalaMin) || !esFinito(escalaMax)) {
    return { valor: null, estado: 'error', metadatos: { motivo: 'entrada_no_finita' } };
  }

  // Validar que raw, rawMin, rawMax sean enteros en rango INT.
  if (!esIntValido(raw)) {
    return { valor: null, estado: 'error', metadatos: { motivo: 'raw_no_int_valido', valor: raw } };
  }
  if (!esIntValido(rawMin)) {
    return { valor: null, estado: 'error', metadatos: { motivo: 'raw_min_no_int_valido', valor: rawMin } };
  }
  if (!esIntValido(rawMax)) {
    return { valor: null, estado: 'error', metadatos: { motivo: 'raw_max_no_int_valido', valor: rawMax } };
  }

  if (!esRealRepresentable(escalaMin) || !esRealRepresentable(escalaMax)) return errorReal('entradas');

  // Rango degenerado: RawMax = RawMin → devuelve EscalaMin.
  if (rawMax === rawMin) {
    return {
      valor: escalaMin,
      estado: 'degenerado',
      metadatos: { motivo: 'rango_degenerado', nota: 'RawMax = RawMin, sin escala posible' },
    };
  }

  // Algoritmo FC_Escalado: conversiones INT→REAL antes de restar.
  // Todas las operaciones en punto flotante (REAL).
  const rRaw = raw;          // INT_TO_REAL(raw)
  const rRawMin = rawMin;    // INT_TO_REAL(rawMin)
  const rRawMax = rawMax;    // INT_TO_REAL(rawMax)

  const numerador = rRaw - rRawMin;
  const denominador = rRawMax - rRawMin;
  const fraccion = numerador / denominador;
  const deltaEscala = escalaMax - escalaMin;

  const delta32 = Math.fround(escalaMax) - Math.fround(escalaMin);
  if (!esRealRepresentable(deltaEscala) || !esRealRepresentable(delta32)
      || (deltaEscala !== 0 && delta32 === 0)) return errorReal('diferencia de escala');
  const producto32 = Math.fround(fraccion) * Math.fround(delta32);
  if (!esRealRepresentable(fraccion * deltaEscala) || !esRealRepresentable(producto32)) return errorReal('producto');
  const suma32 = Math.fround(escalaMin) + Math.fround(producto32);
  const valor = escalaMin + fraccion * deltaEscala;
  if (!esRealRepresentable(valor) || !esRealRepresentable(suma32)) return errorReal('resultado');

  // Determinar si está fuera del rango configurado (extrapolación).
  const rawMinEfectivo = Math.min(rawMin, rawMax);
  const rawMaxEfectivo = Math.max(rawMin, rawMax);
  let estado = 'ok';
  if (raw < rawMinEfectivo || raw > rawMaxEfectivo) {
    estado = 'fuera_rango';
  }

  return { valor, estado, metadatos: { fraccion, deltaEscala } };
}

/**
 * Cálculo inverso: dado un valor de ingeniería, calcula el valor crudo que
 * lo produciría.
 *
 * Fórmula inversa: Raw = RawMin + ((Objetivo - EscalaMin) / (EscalaMax - EscalaMin)) × (RawMax - RawMin)
 *
 * @param {number} objetivo - Valor de ingeniería objetivo.
 * @param {number} rawMin - Raw mínimo (INT).
 * @param {number} rawMax - Raw máximo (INT).
 * @param {number} escalaMin - Escala de ingeniería mínima (REAL).
 * @param {number} escalaMax - Escala de ingeniería máxima (REAL).
 * @returns {ScalingResult}
 */
export function escalarInverso(objetivo, rawMin, rawMax, escalaMin, escalaMax) {
  if (!esFinito(objetivo) || !esFinito(rawMin) || !esFinito(rawMax) || !esFinito(escalaMin) || !esFinito(escalaMax)) {
    return { valor: null, estado: 'error', metadatos: { motivo: 'entrada_no_finita' } };
  }

  if (!esIntValido(rawMin)) {
    return { valor: null, estado: 'error', metadatos: { motivo: 'raw_min_no_int_valido', valor: rawMin } };
  }
  if (!esIntValido(rawMax)) {
    return { valor: null, estado: 'error', metadatos: { motivo: 'raw_max_no_int_valido', valor: rawMax } };
  }

  if (![objetivo, escalaMin, escalaMax].every(esRealRepresentable)) return errorReal('entradas inversas');
  // La inversión es matemática, no una operación de la CPU.
  if (!esRealRepresentable(escalaMax-escalaMin) || !esRealRepresentable(Math.fround(escalaMax)-Math.fround(escalaMin))
      || (escalaMax !== escalaMin && Math.fround(escalaMax) === Math.fround(escalaMin))) return errorReal('diferencia de escala');
  // Rango degenerado en escala: EscalaMax = EscalaMin → no hay solución única.
  // Cualquier Raw produce el mismo valor de escala.
  if (rawMax === rawMin || escalaMax === escalaMin) {
    return {
      valor: null,
      estado: 'error',
      metadatos: {
        motivo: 'escala_degenerada',
        nota: 'EscalaMax = EscalaMin: no existe solución única para el cálculo inverso',
      },
    };
  }

  const fraccion = (objetivo - escalaMin) / (escalaMax - escalaMin);
  const crudo = rawMin + fraccion * (rawMax - rawMin);

  // El crudo inverso puede no ser entero; lo señalamos.
  if (!Number.isFinite(crudo) || crudo < INT_MIN || crudo > INT_MAX) return {valor:null,estado:"error",metadatos:{motivo:"crudo_fuera_int"}};
  const crudoEntero = Math.round(crudo);
  const comprobacion = escalar(crudoEntero, rawMin, rawMax, escalaMin, escalaMax);
  if (comprobacion.estado === 'error') return comprobacion;
  const esEntero = Math.abs(crudo - crudoEntero) < EPSILON;

  return {
    valor: crudoEntero,
    estado: esEntero && crudo >= Math.min(rawMin,rawMax) && crudo <= Math.max(rawMin,rawMax) ? 'ok' : 'fuera_rango',
    metadatos: {
      valorExacto: crudo,
      esEntero,
      motivo: esEntero ? undefined : 'crudo_no_entero',
    },
  };
}

/**
 * Genera los puntos de una gráfica de escalado para renderizado SVG.
 *
 * @param {number} raw - Valor crudo actual.
 * @param {number} rawMin - Raw mínimo.
 * @param {number} rawMax - Raw máximo.
 * @param {number} escalaMin - Escala mínima.
 * @param {number} escalaMax - Escala máxima.
 * @returns {object} { linea: [{x,y}], puntoActual: {x,y}|null, rango: {xMin,xMax,yMin,yMax} }
 */
export function generarPuntosGrafica(raw, rawMin, rawMax, escalaMin, escalaMax) {
  const xMin = Math.min(rawMin, rawMax);
  const xMax = Math.max(rawMin, rawMax);
  const yMin = Math.min(escalaMin, escalaMax);
  const yMax = Math.max(escalaMin, escalaMax);

  // Línea de escala: dos puntos (extremos del rango Raw).
  const linea = [
    { x: rawMin, y: escalaMin },
    { x: rawMax, y: escalaMax },
  ];

  let puntoActual = null;
  if (rawMax !== rawMin) {
    const resultado = escalar(raw, rawMin, rawMax, escalaMin, escalaMax);
    if (resultado.valor !== null) puntoActual = { x: raw, y: resultado.valor };
  }

  return { linea, puntoActual, rango: { xMin, xMax, yMin, yMax } };
}
