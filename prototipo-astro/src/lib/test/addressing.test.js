// =============================================================================
// src/lib/test/addressing.test.js
//
// Pruebas unitarias para src/lib/math/addressing.js
//
// Resultados esperados calculados independientemente.
// =============================================================================

import { test } from 'node:test';
import {
  parseDir, generarDir, compartenByte, solapanBits, areasDistintas,
  interseccion, AREAS, TIPOS_DIR,
} from '../math/addressing.js';

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}: esperado ${JSON.stringify(expected)}, obtenido ${JSON.stringify(actual)}`);
  }
}

// ============================================================
// Parseo de direcciones
// ============================================================

test('direccion: parsear I0.0 (entrada bit)', () => {
  const d = parseDir('I0.0');
  assertEqual(d !== null, true, 'parseado');
  assertEqual(d.area, 'E', 'área');
  assertEqual(d.tipo, 'X', 'tipo');
  assertEqual(d.numero, 0, 'número');
  assertEqual(d.bit, 0, 'bit');
  assertEqual(d.bitInicio, 0, 'bitInicio');
  assertEqual(d.bitFin, 0, 'bitFin (un solo bit)');
});

test('direccion: parsear QB7 (salida byte)', () => {
  const d = parseDir('QB7');
  assertEqual(d.area, 'A', 'área');
  assertEqual(d.tipo, 'B', 'tipo byte');
  assertEqual(d.numero, 7, 'número');
  assertEqual(d.bit, null, 'bit nulo para byte');
});

test('direccion: parsear MB2 (marca byte)', () => {
  const d = parseDir('MB2');
  assertEqual(d.area, 'M', 'área');
  assertEqual(d.tipo, 'B', 'tipo');
  assertEqual(d.numero, 2, 'número');
  assertEqual(d.bit, null, 'bit nulo');
  assertEqual(d.byteInicio, 2, 'byteInicio');
  assertEqual(d.byteFin, 2, 'byteFin');
  assertEqual(d.bitInicio, 16, 'bitInicio (2*8)');
  assertEqual(d.bitFin, 23, 'bitFin (2*8+7)');
});

test('direccion: parsear MW10 (marca word)', () => {
  const d = parseDir('MW10');
  assertEqual(d.tipo, 'W', 'tipo');
  assertEqual(d.numero, 10, 'número');
  assertEqual(d.byteInicio, 10, 'byteInicio');
  assertEqual(d.byteFin, 11, 'byteFin (10+2-1)');
  assertEqual(d.bitInicio, 80, 'bitInicio');
  assertEqual(d.bitFin, 95, 'bitFin');
});

test('direccion: parsear ID20 (marca double word)', () => {
  const d = parseDir('ID20');
  assertEqual(d.tipo, 'D', 'tipo');
  assertEqual(d.byteInicio, 20, 'byteInicio');
  assertEqual(d.byteFin, 23, 'byteFin (20+4-1)');
});

test('direccion: IW10.3 rechazado (índice de bit en word)', () => {
  const d = parseDir('IW10.3');
  assertEqual(d, null, 'IW10.3 rechazado');
});

test('direccion: formato inválido rechazado', () => {
  assertEqual(parseDir('X0.0'), null, 'X0.0 rechazado');
  assertEqual(parseDir('I0.8'), null, 'bit 8 rechazado');
  assertEqual(parseDir(''), null, 'vacío rechazado');
  assertEqual(parseDir('abc'), null, 'abc rechazado');
});

// ============================================================
// Generación de direcciones
// ============================================================

test('direccion: generar E0.0 (área E, tipo X, num 0, bit 0)', () => {
  const dir = generarDir('E', 'X', 0, 0);
  assertEqual(dir, 'I0.0', 'generada I0.0');
});

test('direccion: generar MW10 (área M, tipo W, num 10)', () => {
  const dir = generarDir('M', 'W', 10);
  assertEqual(dir, 'MW10', 'generada MW10');
});

test('direccion: generar con índice de bit', () => {
  const dir = generarDir('E', 'X', 5, 3);
  assertEqual(dir, 'I5.3', 'generada I5.3');
});

test('direccion: generar no acepta E.X0.0', () => {
  // El generador produce formato normalizado, nunca E.X0.0
  const dir = generarDir('E', 'X', 0, 0);
  assertEqual(dir, 'I0.0', 'formato normalizado, no E.X0.0');
});

// ============================================================
// Solapamiento
// ============================================================

test('solapamiento: I0.0 e I0.1 NO solapan (mismo byte, bits distintos)', () => {
  const d1 = parseDir('I0.0');
  const d2 = parseDir('I0.1');
  assertEqual(compartenByte(d1, d2), true, 'comparten byte');
  assertEqual(solapanBits(d1, d2), false, 'NO solapan bits (bit 0 vs bit 1)');
});

test('solapamiento: I0.0 e IB0 SÍ solapan (mismo byte)', () => {
  const d1 = parseDir('I0.0');
  const d2 = parseDir('IB0');
  assertEqual(compartenByte(d1, d2), true, 'comparten byte');
  assertEqual(solapanBits(d1, d2), true, 'SÍ solapan (bit 0 dentro de byte 0)');
});

test('solapamiento: MW10 y MB11 SÍ solapan', () => {
  const d1 = parseDir('MW10');
  const d2 = parseDir('MB11');
  assertEqual(compartenByte(d1, d2), true, 'comparten byte 11');
  assertEqual(solapanBits(d1, d2), true, 'SÍ solapan');
});

test('solapamiento: áreas diferentes no solapan', () => {
  const d1 = parseDir('I0.0');
  const d2 = parseDir('M0.0');
  assertEqual(areasDistintas(d1, d2), true, 'áreas distintas');
  assertEqual(solapanBits(d1, d2), false, 'no solapan bits');
});

// ============================================================
// Generador no produce E.X0.0
// ============================================================

test('direccion: generar no produce formato E.X0.0', () => {
  const dir = generarDir('E', 'X', 0, 0);
  assertEqual(dir !== 'E.X0.0', true, 'no es E.X0.0');
  assertEqual(dir, 'I0.0', 'es I0.0');
});

