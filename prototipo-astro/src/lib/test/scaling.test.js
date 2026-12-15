// =============================================================================
// src/lib/test/scaling.test.js
//
// Pruebas unitarias para src/lib/math/scaling.js
//
// Los resultados esperados se calculan de forma independiente del algoritmo.
// No se deriva el resultado esperado del mismo código bajo prueba.
// =============================================================================

import { test, assert } from 'node:test';
import {
  escalar,
  escalarInverso,
  generarPuntosGrafica,
  INT_MIN,
  INT_MAX,
  esIntValido,
} from '../math/scaling.js';

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}: esperado ${JSON.stringify(expected)}, obtenido ${JSON.stringify(actual)}`);
  }
}

function assertClose(actual, expected, tolerancia, message) {
  if (Math.abs(actual - expected) > tolerancia) {
    throw new Error(`${message}: esperado ${expected} (±${tolerancia}), obtenido ${actual}`);
  }
}

// ============================================================
// Casos normales
// ============================================================

test('escalado: mínimo de rango (0 → 0.0)', () => {
  const r = escalar(0, 0, 27648, 0, 10);
  assertClose(r.valor, 0.0, 0.001, 'mínimo de rango');
  assertEqual(r.estado, 'ok', 'estado');
});

test('escalado: máximo de rango (27648 → 10.0)', () => {
  const r = escalar(27648, 0, 27648, 0, 10);
  assertClose(r.valor, 10.0, 0.001, 'máximo de rango');
  assertEqual(r.estado, 'ok', 'estado');
});

test('escalado: punto medio (13824 → 5.0)', () => {
  const r = escalar(13824, 0, 27648, 0, 10);
  assertClose(r.valor, 5.0, 0.001, 'punto medio');
  assertEqual(r.estado, 'ok', 'estado');
});

// ============================================================
// Caso confirmado por el coordinador: valor negativo
// Raw = -10000, RawMin = -27648, RawMax = 27648,
// EscalaMin = -10, EscalaMax = 10
// Resultado correcto aproximado = -3.616898 (NO 2.76)
// ============================================================

test('escalado: valor negativo (caso coordinador)', () => {
  const r = escalar(-10000, -27648, 27648, -10, 10);
  // Cálculo independiente:
  // -10 + ((-10000 - (-27648)) / (27648 - (-27648))) * (10 - (-10))
  // = -10 + (17648 / 55296) * 20
  // = -10 + 0.31914... * 20
  // = -10 + 6.3828...
  // = -3.6171...
  const esperado = -10 + ((-10000 + 27648) / (27648 + 27648)) * 20;
  assertClose(r.valor, esperado, 0.001, 'valor negativo');
  assertClose(r.valor, -3.616898, 0.001, 'valor aproximado -3.616898');
  assertEqual(r.estado, 'ok', 'estado');
});

// ============================================================
// Casos límite
// ============================================================

test('escalado: rango INT completo (raw=-32768 → 0)', () => {
  const r = escalar(-32768, -32768, 32767, 0, 100);
  assertClose(r.valor, 0.0, 0.01, 'rango INT completo');
  assertEqual(r.estado, 'ok', 'estado');
});

test('escalado: rango INT completo (raw=32767 → 100)', () => {
  const r = escalar(32767, -32768, 32767, 0, 100);
  assertClose(r.valor, 100.0, 0.01, 'rango INT completo max');
  assertEqual(r.estado, 'ok', 'estado');
});

test('escalado: rango invertido', () => {
  const r = escalar(1000, 2000, 0, 0, 100);
  // 0 + ((1000 - 2000) / (0 - 2000)) * (100 - 0)
  // = 0 + (-1000 / -2000) * 100 = 0.5 * 100 = 50
  assertClose(r.valor, 50.0, 0.001, 'rango invertido');
  assertEqual(r.estado, 'ok', 'estado');
});

test('escalado: fuera de escala (alto)', () => {
  const r = escalar(30000, 0, 27648, 0, 10);
  // 0 + ((30000 - 0) / 27648) * 10 = 0 + 1.08506... * 10 = 10.8506...
  assertClose(r.valor, 10.85, 0.01, 'fuera de escala alto');
  assertEqual(r.estado, 'fuera_rango', 'estado fuera de rango');
});

test('escalado: fuera de escala (bajo)', () => {
  const r = escalar(-5000, 0, 27648, 0, 10);
  // 0 + ((-5000 - 0) / 27648) * 10 = -1.808...
  assertClose(r.valor, -1.81, 0.01, 'fuera de escala bajo');
  assertEqual(r.estado, 'fuera_rango', 'estado fuera de rango');
});

test('escalado: división por cero protegida (RawMax = RawMin)', () => {
  const r = escalar(5000, 1000, 1000, 0, 10);
  assertClose(r.valor, 0.0, 0.001, 'división por cero → EscalaMin');
  assertEqual(r.estado, 'degenerado', 'estado degenerado');
});

test('escalado: escala degenerada inversa (EscalaMax = EscalaMin)', () => {
  const r = escalarInverso(5.0, 0, 27648, 10, 10);
  assertEqual(r.valor, null, 'inverso escala degenerada → null');
  assertEqual(r.estado, 'error', 'estado error');
  assertEqual(r.metadatos.motivo, 'escala_degenerada', 'motivo');
});

// ============================================================
// Entradas incorrectas
// ============================================================

test('escalado: raw fraccionario rechazado', () => {
  const r = escalar(10.5, 0, 27648, 0, 10);
  assertEqual(r.valor, null, 'raw fraccionario → null');
  assertEqual(r.estado, 'error', 'estado error');
  assertEqual(r.metadatos.motivo, 'raw_no_int_valido', 'motivo');
});

test('escalado: raw fuera de rango INT', () => {
  const r = escalar(50000, 0, 27648, 0, 10);
  assertEqual(r.valor, null, 'raw > INT_MAX → null');
  assertEqual(r.estado, 'error', 'estado error');
});

test('escalado: raw menor que INT_MIN', () => {
  const r = escalar(-40000, 0, 27648, 0, 10);
  assertEqual(r.valor, null, 'raw < INT_MIN → null');
  assertEqual(r.estado, 'error', 'estado error');
});

test('escalado: entrada no finita', () => {
  const r = escalar(NaN, 0, 27648, 0, 10);
  assertEqual(r.valor, null, 'NaN → null');
  assertEqual(r.estado, 'error', 'estado error');
});

test('escalado: Infinity como entrada', () => {
  const r = escalar(Infinity, 0, 27648, 0, 10);
  assertEqual(r.valor, null, 'Infinity → null');
  assertEqual(r.estado, 'error', 'estado error');
});

test('escalado: rawMin fuera de rango INT', () => {
  const r = escalar(100, 50000, 27648, 0, 10);
  assertEqual(r.valor, null, 'rawMin > INT_MAX → null');
  assertEqual(r.estado, 'error', 'estado error');
});

// ============================================================
// Cálculo inverso
// ============================================================

test('escalado inverso: 5.0 → 13824 (rango 0-27648, 0-10)', () => {
  const r = escalarInverso(5.0, 0, 27648, 0, 10);
  // 0 + ((5 - 0) / 10) * 27648 = 0.5 * 27648 = 13824
  assertClose(r.valor, 13824, 0.01, 'inverso punto medio');
  assertEqual(r.metadatos.esEntero, true, 'es entero');
});

test('escalado inverso: valor no entero', () => {
  const r = escalarInverso(3.333, 0, 100, 0, 10);
  // 0 + ((3.333 - 0) / 10) * 100 = 33.33 → no es entero
  assertEqual(r.metadatos.esEntero, false, 'no es entero');
  assertEqual(r.estado, 'fuera_rango', 'estado fuera de rango (no entero)');
});

// ============================================================
// Gráfica
// ============================================================

test('gráfica: pendiente positiva', () => {
  const g = generarPuntosGrafica(0, 0, 27648, 0, 10);
  // Línea de (0,0) a (27648,10): pendiente positiva
  assertEqual(g.linea[0].x, 0, 'x1');
  assertEqual(g.linea[0].y, 0, 'y1');
  assertEqual(g.linea[1].x, 27648, 'x2');
  assertEqual(g.linea[1].y, 10, 'y2');
});

test('gráfica: pendiente negativa (rango Raw invertido)', () => {
  const g = generarPuntosGrafica(1000, 2000, 0, 0, 100);
  // Línea de (2000, 0) a (0, 100): pendiente negativa
  assertEqual(g.linea[0].x, 2000, 'x1 invertido');
  assertEqual(g.linea[0].y, 0, 'y1 invertido');
  assertEqual(g.linea[1].x, 0, 'x2 invertido');
  assertEqual(g.linea[1].y, 100, 'y2 invertido');
});

test('gráfica: escala constante (RawMax = RawMin)', () => {
  const g = generarPuntosGrafica(0, 1000, 1000, 0, 10);
  assertEqual(g.linea.length, 2, 'dos puntos incluso degenerado');
  assertEqual(g.puntoActual, null, 'sin punto actual en degenerado');
});

// ============================================================
// esIntValido
// ============================================================

test('esIntValido: límites INT', () => {
  assertEqual(esIntValido(INT_MIN), true, 'INT_MIN válido');
  assertEqual(esIntValido(INT_MAX), true, 'INT_MAX válido');
  assertEqual(esIntValido(0), true, '0 válido');
  assertEqual(esIntValido(-1), true, '-1 válido');
  assertEqual(esIntValido(32768), false, '32768 no válido');
  assertEqual(esIntValido(-32769), false, '-32769 no válido');
  assertEqual(esIntValido(10.5), false, 'fraccionario no válido');
  assertEqual(esIntValido(NaN), false, 'NaN no válido');
});

