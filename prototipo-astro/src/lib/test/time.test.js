// =============================================================================
// src/lib/test/time.test.js
//
// Pruebas unitarias para src/lib/math/time.js
//
// Los resultados esperados se calculan independientemente del algoritmo.
// =============================================================================

import { test } from 'node:test';
import {
  aMilisegundos,
  desdeMilisegundos,
  estaDentroDeLimiteTIME,
  generarLiteralTIME,
  analizarLiteralTIME,
  convertirUnidades,
  obtenerLimiteMaximo,
  TIME_MAX_MS,
} from '../math/time.js';

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}: esperado ${JSON.stringify(expected)}, obtenido ${JSON.stringify(actual)}`);
  }
}

// ============================================================
// Conversiones de unidades
// ============================================================

test('tiempo: 1 s = 1000 ms', () => {
  const ms = aMilisegundos(1, 's');
  assertEqual(ms.toString(), '1000', '1 s a ms');
});

test('tiempo: 1 min = 60000 ms', () => {
  const ms = aMilisegundos(1, 'min');
  assertEqual(ms.toString(), '60000', '1 min a ms');
});

test('tiempo: 1 h = 3600000 ms', () => {
  const ms = aMilisegundos(1, 'h');
  assertEqual(ms.toString(), '3600000', '1 h a ms');
});

test('tiempo: 1 d = 86400000 ms', () => {
  const ms = aMilisegundos(1, 'd');
  assertEqual(ms.toString(), '86400000', '1 d a ms');
});

test('tiempo: 5000 ms a s = 5', () => {
  const resultado = desdeMilisegundos(5000n, 's');
  assertEqual(resultado, 5, '5000 ms a s');
});

// ============================================================
// Límites TIME
// ============================================================

test('tiempo: dentro del límite (0 ms)', () => {
  assertEqual(estaDentroDeLimiteTIME(0n), true, '0 ms dentro');
});

test('tiempo: dentro del límite (máximo)', () => {
  assertEqual(estaDentroDeLimiteTIME(TIME_MAX_MS), true, 'máximo dentro');
});

test('tiempo: fuera del límite (máximo + 1)', () => {
  assertEqual(estaDentroDeLimiteTIME(TIME_MAX_MS + 1n), false, 'máximo+1 fuera');
});

// ============================================================
// Generación de literales TIME
// ============================================================

test('tiempo: generar T#5s', () => {
  const literal = generarLiteralTIME(5000n);
  assertEqual(literal, 'T#5s', '5000 ms → T#5s');
});

test('tiempo: generar T#250ms', () => {
  const literal = generarLiteralTIME(250n);
  assertEqual(literal, 'T#250ms', '250 ms → T#250ms');
});

test('tiempo: generar T#1h', () => {
  const literal = generarLiteralTIME(3600000n);
  assertEqual(literal, 'T#1h', '3600000 ms → T#1h');
});

test('tiempo: generar T#1h30min', () => {
  const literal = generarLiteralTIME(5400000n);
  assertEqual(literal, 'T#1h30min', '5400000 ms → T#1h30min');
});

test('tiempo: generar T#0ms', () => {
  const literal = generarLiteralTIME(0n);
  assertEqual(literal, 'T#0ms', '0 ms → T#0ms');
});

test('tiempo: fuera de rango lanza error', () => {
  let error = null;
  try { generarLiteralTIME(TIME_MAX_MS + 1n); } catch (e) { error = e.message; }
  assertEqual(error !== null, true, 'fuera de rango lanza error');
});

// ============================================================
// Análisis de literales TIME
// ============================================================

test('tiempo: analizar T#5s = 5000 ms', () => {
  const r = analizarLiteralTIME('T#5s');
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.ms?.toString(), '5000', '5000 ms');
  assertEqual(r.literal, 'T#5s', 'literal preservado');
});

test('tiempo: analizar T#250ms = 250 ms', () => {
  const r = analizarLiteralTIME('T#250ms');
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.ms?.toString(), '250', '250 ms');
});

test('tiempo: analizar T#1h30min = 5400000 ms', () => {
  const r = analizarLiteralTIME('T#1h30min');
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.ms?.toString(), '5400000', '5400000 ms');
});

test('tiempo: analizar literal sin T# → inválido', () => {
  const r = analizarLiteralTIME('5s');
  assertEqual(r.valido, false, 'inválido');
  assertEqual(r.error, 'El literal TIME debe empezar por T#.', 'error esperado');
});

test('tiempo: analizar literal vacío → inválido', () => {
  const r = analizarLiteralTIME('');
  assertEqual(r.valido, false, 'inválido');
});

test('tiempo: analizar unidad desconocida → inválido', () => {
  const r = analizarLiteralTIME('T#5xyz');
  assertEqual(r.valido, false, 'unidad desconocida inválida');
});

// ============================================================
// Conversión entre unidades
// ============================================================

test('tiempo: convertir 1000 ms a s = 5...', () => {
  const r = convertirUnidades(1000, 'ms', 's');
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.resultado, 1, '1000 ms = 1 s');
  assertEqual(r.dentroDeLimite, true, 'dentro de límite');
});

test('tiempo: convertir 1 h a ms = 3600000', () => {
  const r = convertirUnidades(1, 'h', 'ms');
  assertEqual(r.resultado, 3600000, '1 h = 3600000 ms');
});

test('tiempo: valor no numérico → inválido', () => {
  const r = convertirUnidades(NaN, 's', 'ms');
  assertEqual(r.valido, false, 'NaN inválido');
});

// ============================================================
// Límite máximo TIME
// ============================================================

test('tiempo: límite máximo = 24d20h31m23s647ms', () => {
  const limite = obtenerLimiteMaximo();
  assertEqual(limite.ms.toString(), TIME_MAX_MS.toString(), 'ms máximo');
  assertEqual(limite.desglose, '24 d, 20 h, 31 min, 23 s, 647 ms', 'desglose');
});

