// =============================================================================
// src/lib/test/bits.test.js
//
// Pruebas unitarias para src/lib/math/bits.js
//
// Resultados esperados calculados de forma independiente.
// =============================================================================

import { test } from 'node:test';
import {
  opAnd, opOr, opXor, opNot, opShl, opShr,
  setBit, clearBit, getBit, toggleBit, bitsArray, mascaraPara,
} from '../math/bits.js';

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}: esperado ${JSON.stringify(expected)}, obtenido ${JSON.stringify(actual)}`);
  }
}

// ============================================================
// Máscaras
// ============================================================

test('mascaraPara: 8 bits = 255', () => {
  assertEqual(mascaraPara(8).toString(), '255', '8 bits');
});

test('mascaraPara: 16 bits = 65535', () => {
  assertEqual(mascaraPara(16).toString(), '65535', '16 bits');
});

test('mascaraPara: 32 bits = 4294967295', () => {
  assertEqual(mascaraPara(32).toString(), '4294967295', '32 bits');
});

// ============================================================
// AND / OR / XOR
// ============================================================

test('AND: 0xFF & 0x0F = 0x0F en BYTE', () => {
  const r = opAnd(0xffn, 0x0fn, 8);
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valorDecimal, 15, 'AND resultado');
  assertEqual(r.binario, '00001111', 'binario');
});

test('OR: 0x0F | 0xF0 = 0xFF en BYTE', () => {
  const r = opOr(0x0fn, 0xf0n, 8);
  assertEqual(r.valorDecimal, 255, 'OR resultado');
  assertEqual(r.binario, '11111111', 'binario');
});

test('XOR: 0xFF ^ 0x0F = 0xF0 en BYTE', () => {
  const r = opXor(0xffn, 0x0fn, 8);
  assertEqual(r.valorDecimal, 240, 'XOR resultado');
  assertEqual(r.binario, '11110000', 'binario');
});

// ============================================================
// NOT: de cero produce el máximo de la anchura (no 32 bits)
// ============================================================

test('NOT: NOT(0) en BYTE = 255 (máximo 8 bits)', () => {
  const r = opNot(0n, 8);
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valorDecimal, 255, 'NOT(0) BYTE = 255');
  assertEqual(r.binario, '11111111', 'binario 8 bits');
});

test('NOT: NOT(0) en WORD = 65535 (máximo 16 bits)', () => {
  const r = opNot(0n, 16);
  assertEqual(r.valorDecimal, 65535, 'NOT(0) WORD = 65535');
  assertEqual(r.binario, '1111111111111111', 'binario 16 bits');
});

test('NOT: NOT(0) en DWORD = 4294967295 (máximo 32 bits)', () => {
  const r = opNot(0n, 32);
  assertEqual(r.valorDecimal, 4294967295, 'NOT(0) DWORD = 4294967295');
  assertEqual(r.binario, '11111111111111111111111111111111', 'binario 32 bits');
});

test('NOT: NOT(255) en BYTE = 0', () => {
  const r = opNot(0xffn, 8);
  assertEqual(r.valorDecimal, 0, 'NOT(255) BYTE = 0');
  assertEqual(r.binario, '00000000', 'binario');
});

// ============================================================
// Desplazamientos: validación explícita de rango
// ============================================================

test('SHL: 0x01 << 3 en BYTE = 0x08', () => {
  const r = opShl(0x01n, 3, 8);
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valorDecimal, 8, 'SHL resultado');
  assertEqual(r.binario, '00001000', 'binario');
});

test('SHL: desplazamiento >= bits rechazado', () => {
  const r = opShl(0x01n, 8, 8);
  assertEqual(r.valido, false, 'desplazamiento = bits rechazado');
  assertEqual(r.error, 'Desplazamiento fuera de rango [0,7]', 'error esperado');
});

test('SHL: desplazamiento negativo rechazado', () => {
  const r = opShl(0x01n, -1, 8);
  assertEqual(r.valido, false, 'desplazamiento negativo rechazado');
});

test('SHR: 0xFF >> 4 en BYTE = 0x0F', () => {
  const r = opShr(0xffn, 4, 8);
  assertEqual(r.valorDecimal, 15, 'SHR resultado');
  assertEqual(r.binario, '00001111', 'binario');
});

test('SHR: desplazamiento >= bits rechazado', () => {
  const r = opShr(0x01n, 16, 16);
  assertEqual(r.valido, false, 'desplazamiento >= bits rechazado');
});

// ============================================================
// Activación/desactivación de bits
// ============================================================

test('setBit: activar bit 3 en 0x00 → 0x08 en BYTE', () => {
  const r = setBit(0x00n, 3, 8);
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valorDecimal, 8, 'setBit resultado');
});

test('clearBit: desactivar bit 7 en 0xFF → 0x7F en BYTE', () => {
  const r = clearBit(0xffn, 7, 8);
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valorDecimal, 127, 'clearBit resultado');
  assertEqual(r.binario, '01111111', 'binario');
});

test('getBit: leer bit 4 en 0x90 → 1', () => {
  assertEqual(getBit(0x90n, 4, 8), 1, 'bit 4 = 1');
});

test('getBit: leer bit 3 en 0x90 → 0', () => {
  assertEqual(getBit(0x90n, 3, 8), 0, 'bit 3 = 0');
});

test('toggleBit: invertir bit 0 en 0x01 → 0x00 en BYTE', () => {
  const r = toggleBit(0x01n, 0, 8);
  assertEqual(r.valorDecimal, 0, 'toggleBit resultado');
});

test('setBit: índice fuera de rango rechazado', () => {
  const r = setBit(0x00n, 8, 8);
  assertEqual(r.valido, false, 'índice 8 en BYTE rechazado');
  assertEqual(r.error, 'Índice de bit fuera de rango [0,7]', 'error esperado');
});

// ============================================================
// bitsArray: MSB primero
// ============================================================

test('bitsArray: 0xFF en BYTE = [1,1,1,1,1,1,1,1]', () => {
  const arr = bitsArray(0xffn, 8);
  assertEqual(JSON.stringify(arr), '[1,1,1,1,1,1,1,1]', 'array de bits');
});

test('bitsArray: 0x01 en BYTE = [0,0,0,0,0,0,0,1]', () => {
  const arr = bitsArray(0x01n, 8);
  assertEqual(JSON.stringify(arr), '[0,0,0,0,0,0,0,1]', 'array de bits');
});

