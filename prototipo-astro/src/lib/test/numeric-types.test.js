// =============================================================================
// src/lib/test/numeric-types.test.js
//
// Pruebas unitarias para src/lib/math/numeric-types.js
//
// Usa BigInt para aritmética exacta. No deriva resultados esperados del
// mismo código bajo prueba.
// =============================================================================

import { test, assert } from 'node:test';
import {
  convertir,
  generarLiterales,
  PLC_TIPOS,
  parseEntradaPLC,
  valorAPatrónBits,
  patrónBitsAValor,
} from '../math/numeric-types.js';

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}: esperado ${JSON.stringify(expected)}, obtenido ${JSON.stringify(actual)}`);
  }
}

// ============================================================
// Casos obligatorios del coordinador
// ============================================================

test('SINT -1: interpretación firmada y sin signo', () => {
  const r = convertir('-1', 'SINT');
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valorFirmado, -1, 'firmado = -1');
  assertEqual(r.valorSinSigno, 255, 'sin signo = 255');
  assertEqual(r.binario, '11111111', 'binario 8 bits');
  assertEqual(r.hexadecimal, '16#FF', 'hex = FF');
  assertEqual(r.desbordado, false, 'sin desbordamiento');
});

test('INT -1: interpretación firmada y sin signo', () => {
  const r = convertir('-1', 'INT');
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valorFirmado, -1, 'firmado = -1');
  assertEqual(r.valorSinSigno, 65535, 'sin signo = 65535');
  assertEqual(r.binario, '1111111111111111', 'binario 16 bits');
  assertEqual(r.hexadecimal, '16#FFFF', 'hex = FFFF');
});

test('DINT -1: interpretación firmada y sin signo', () => {
  const r = convertir('-1', 'DINT');
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valorFirmado, -1, 'firmado = -1');
  assertEqual(r.valorSinSigno, 4294967295, 'sin signo = 4294967295');
  assertEqual(r.binario, '11111111111111111111111111111111', 'binario 32 bits');
  assertEqual(r.hexadecimal, '16#FFFFFFFF', 'hex = FFFFFFFF');
});

test('DINT 0: representación correcta', () => {
  const r = convertir('0', 'DINT');
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valorFirmado, 0, 'firmado = 0');
  assertEqual(r.binario, '00000000000000000000000000000000', 'binario 32 bits');
  assertEqual(r.hexadecimal, '16#00000000', 'hex = 00000000');
});

test('INT -32768: límite inferior', () => {
  const r = convertir('-32768', 'INT');
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valorFirmado, -32768, 'firmado = -32768');
  assertEqual(r.binario, '1000000000000000', 'binario 16 bits');
  assertEqual(r.hexadecimal, '16#8000', 'hex = 8000');
});

test('INT 32767: límite superior', () => {
  const r = convertir('32767', 'INT');
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valorFirmado, 32767, 'firmado = 32767');
  assertEqual(r.binario, '0111111111111111', 'binario 16 bits');
  assertEqual(r.hexadecimal, '16#7FFF', 'hex = 7FFF');
});

test('DWORD 4294967295: valor máximo sin signo', () => {
  const r = convertir('4294967295', 'DWORD');
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valorSinSigno, 4294967295, 'sin signo = 4294967295');
  assertEqual(r.binario, '11111111111111111111111111111111', 'binario 32 bits');
  assertEqual(r.hexadecimal, '16#FFFFFFFF', 'hex = FFFFFFFF');
});

test('BYTE 256: desbordamiento detectado', () => {
  const r = convertir('256', 'BYTE');
  assertEqual(r.valido, true, 'sintácticamente válido');
  assertEqual(r.desbordado, true, 'desbordado = true');
});

// ============================================================
// Valores fraccionarios y fuera de rango
// ============================================================

test('valor fraccionario rechazado', () => {
  const r = convertir('3.14', 'INT');
  assertEqual(r.valido, false, 'fraccionario inválido');
  assertEqual(r.error, 'Entrada no reconocida. Use decimal, 16#hex o 2#bin.', 'error esperado');
});

test('valor superior al rango representable', () => {
  const r = convertir('9999999999', 'INT');
  assertEqual(r.valido, true, 'sintácticamente válido (parsea como BigInt)');
  // Debería detectarse como desbordamiento porque -32768..32767
  assertEqual(r.desbordado, true, 'desbordado');
});

// ============================================================
// Modo patrón de bits
// ============================================================

test('patrón de bits: 16#FF como SINT = -1', () => {
  const r = convertir('16#FF', 'SINT', true);
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valorFirmado, -1, 'firmado = -1');
  assertEqual(r.binario, '11111111', 'binario');
});

test('patrón de bits: 2#11111111 como INT = 255', () => {
  const r = convertir('2#11111111', 'INT', true);
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.valorFirmado, 255, 'firmado = 255 (no negativo porque es patrón de bits)');
});

// ============================================================
// Literales PLC
// ============================================================

test('literales: SINT -1 → decimal=-1, hex=16#FF, bin=2#11111111', () => {
  const l = generarLiterales(-1n, 'SINT');
  assertEqual(l.decimal, '-1', 'decimal');
  assertEqual(l.hexadecimal, '16#FF', 'hex');
  assertEqual(l.binario, '2#11111111', 'bin');
});

test('literales: INT 32767 → hex=16#7FFF', () => {
  const l = generarLiterales(32767n, 'INT');
  assertEqual(l.hexadecimal, '16#7FFF', 'hex');
});

// ============================================================
// parseEntradaPLC
// ============================================================

test('parse: decimal 255', () => {
  assertEqual(parseEntradaPLC('255')?.toString(), '255', 'decimal');
});

test('parse: hex 0xFF', () => {
  assertEqual(parseEntradaPLC('0xFF')?.toString(), '255', 'hex 0x');
});

test('parse: hex Siemens 16#FF', () => {
  assertEqual(parseEntradaPLC('16#FF')?.toString(), '255', 'hex Siemens');
});

test('parse: binario 0b11111111', () => {
  assertEqual(parseEntradaPLC('0b11111111')?.toString(), '255', 'binario 0b');
});

test('parse: binario Siemens 2#11111111', () => {
  assertEqual(parseEntradaPLC('2#11111111')?.toString(), '255', 'binario Siemens');
});

test('parse: decimal 111111112 sin prefijo es decimal', () => {
  assertEqual(parseEntradaPLC('111111112')?.toString(), '111111112', 'decimal no ambiguo');
});

test('parse: entrada vacía → null', () => {
  assertEqual(parseEntradaPLC(''), null, 'vacío');
});

test('parse: entrada inválida → null', () => {
  assertEqual(parseEntradaPLC('abc'), null, 'inválido');
});


