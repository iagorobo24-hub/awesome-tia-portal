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

  const valor = escalaMin + fraccion * deltaEscala;
  if (!Number.isFinite(valor)) return {valor:null,estado:"error",metadatos:{motivo:"resultado_no_finito"}};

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
    const t = (raw - rawMin) / (rawMax - rawMin);
    const y = escalaMin + t * (escalaMax - escalaMin);
    puntoActual = { x: raw, y };
  }

  return { linea, puntoActual, rango: { xMin, xMax, yMin, yMax } };
}
