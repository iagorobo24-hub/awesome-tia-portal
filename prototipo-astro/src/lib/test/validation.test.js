// =============================================================================
// src/lib/test/validation.test.js
//
// Pruebas unitarias para src/lib/validation.js
// =============================================================================

import { test } from 'node:test';
import {
  validarInt, validarReal, validarRango,
  validarDesplazamiento, validarIndiceBit, validarIdentificadorSCL,
} from '../validation.js';

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}: esperado ${JSON.stringify(expected)}, obtenido ${JSON.stringify(actual)}`);
  }
}

// ============================================================
// validarInt
// ============================================================

test('validación: INT 0 válido', () => {
  const r = validarInt(0);
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valor, 0, 'valor');
});

test('validación: INT -32768 válido (límite inferior)', () => {
  const r = validarInt(-32768);
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valor, -32768, 'valor');
});

test('validación: INT 32767 válido (límite superior)', () => {
  const r = validarInt(32767);
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valor, 32767, 'valor');
});

test('validación: INT 32768 rechazado (fuera de rango)', () => {
  const r = validarInt(32768);
  assertEqual(r.valido, false, 'inválido');
  assertEqual(r.error, 'Fuera del rango INT (-32768..32767).', 'error');
});

test('validación: INT -32769 rechazado (fuera de rango)', () => {
  const r = validarInt(-32769);
  assertEqual(r.valido, false, 'inválido');
});

test('validación: INT 10.5 rechazado (no entero)', () => {
  const r = validarInt(10.5);
  assertEqual(r.valido, false, 'inválido');
});

test('validación: INT NaN rechazado', () => {
  const r = validarInt(NaN);
  assertEqual(r.valido, false, 'inválido');
});

test('validación: INT "255" string válido', () => {
  const r = validarInt('255');
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valor, 255, 'valor');
});

// ============================================================
// validarReal
// ============================================================

test('validación: REAL 5.5 válido', () => {
  const r = validarReal(5.5);
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valor, 5.5, 'valor');
});

test('validación: REAL NaN rechazado', () => {
  const r = validarReal(NaN);
  assertEqual(r.valido, false, 'inválido');
});

test('validación: REAL Infinity rechazado', () => {
  const r = validarReal(Infinity);
  assertEqual(r.valido, false, 'inválido');
});

// ============================================================
// validarRango
// ============================================================

test('validación: rango 5 en [0, 10] válido', () => {
  const r = validarRango(5, 0, 10);
  assertEqual(r.valido, true, 'válido');
});

test('validación: rango -1 en [0, 10] rechazado', () => {
  const r = validarRango(-1, 0, 10);
  assertEqual(r.valido, false, 'inválido');
});

test('validación: rango 11 en [0, 10] rechazado', () => {
  const r = validarRango(11, 0, 10);
  assertEqual(r.valido, false, 'inválido');
});

// ============================================================
// validarDesplazamiento
// ============================================================

test('validación: desplazamiento 3 en 8 bits válido', () => {
  const r = validarDesplazamiento(3, 8);
  assertEqual(r.valido, true, 'válido');
});

test('validación: desplazamiento 8 en 8 bits rechazado', () => {
  const r = validarDesplazamiento(8, 8);
  assertEqual(r.valido, false, 'inválido');
  assertEqual(r.error, 'Fuera del rango [0, 7].', 'error');
});

test('validación: desplazamiento -1 rechazado', () => {
  const r = validarDesplazamiento(-1, 8);
  assertEqual(r.valido, false, 'inválido');
});

// ============================================================
// validarIndiceBit
// ============================================================

test('validación: índice bit 7 en 8 bits válido', () => {
  const r = validarIndiceBit(7, 8);
  assertEqual(r.valido, true, 'válido');
});

test('validación: índice bit 8 en 8 bits rechazado', () => {
  const r = validarIndiceBit(8, 8);
  assertEqual(r.valido, false, 'inválido');
});

test('validación: índice bit 15 en 16 bits válido', () => {
  const r = validarIndiceBit(15, 16);
  assertEqual(r.valido, true, 'válido');
});

// ============================================================
// validarIdentificadorSCL
// ============================================================

test('validación: identificador "DB1" válido', () => {
  const r = validarIdentificadorSCL('DB1');
  assertEqual(r.valido, true, 'válido');
});

test('validación: identificador "Mi_Variable_2" válido', () => {
  const r = validarIdentificadorSCL('Mi_Variable_2');
  assertEqual(r.valido, true, 'válido');
});

test('validación: identificador vacío rechazado', () => {
  const r = validarIdentificadorSCL('');
  assertEqual(r.valido, false, 'inválido');
});

test('validación: identificador con espacios rechazado', () => {
  const r = validarIdentificadorSCL('Mi Variable');
  assertEqual(r.valido, false, 'inválido');
});

test('validación: identificador empezando por número rechazado', () => {
  const r = validarIdentificadorSCL('123ABC');
  assertEqual(r.valido, false, 'inválido');
});

