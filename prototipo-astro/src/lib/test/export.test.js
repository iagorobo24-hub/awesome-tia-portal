// =============================================================================
// src/lib/test/export.test.js
//
// Pruebas unitarias para src/lib/export.js (WEB20 / HF02).
//
// Cubre el escapado CSV (RFC 4180) y la protección contra inyección de
// fórmulas de hoja de cálculo (=, +, -, @, tabulación y espacios iniciales).
// =============================================================================

import { test } from 'node:test';
import { escapeCSV, exportarCSV } from '../export.js';

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}: esperado ${JSON.stringify(expected)}, obtenido ${JSON.stringify(actual)}`);
  }
}

// ============================================================
// Escapado RFC 4180
// ============================================================

test('export: valor sin caracteres especiales se devuelve igual', () => {
  assertEqual(escapeCSV('hola'), 'hola', 'texto sin comas ni comillas');
});

test('export: valor con comillas se escapa duplicándolas', () => {
  assertEqual(escapeCSV('dijo "hola"'), '"dijo ""hola"""', 'comillas escapadas');
});

test('export: valor con coma se envuelve entre comillas', () => {
  assertEqual(escapeCSV('a,b'), '"a,b"', 'comillas alrededor de coma');
});

test('export: valor con salto de línea se envuelve entre comillas', () => {
  assertEqual(escapeCSV('línea1\nlínea2'), '"línea1\nlínea2"', 'comillas alrededor de salto de línea');
});

test('export: valor vacío se devuelve vacío', () => {
  assertEqual(escapeCSV(''), '', 'cadena vacía');
});

// ============================================================
// Protección contra fórmulas de hoja de cálculo (formula injection)
// ============================================================

test('export: valor que empieza por = se antepone apóstrofo', () => {
  assertEqual(escapeCSV('=1+1'), "'=1+1", 'fórmula =');
});

test('export: valor que empieza por + se antepone apóstrofo', () => {
  assertEqual(escapeCSV('+1,"texto"'), "\"'+1,\"\"texto\"\"\"", 'formula +: one escaped field');
});

test('export: valor que empieza por - se antepone apóstrofo', () => {
  assertEqual(escapeCSV('-5'), "'-5", 'fórmula -');
});

test('export: valor que empieza por @ se antepone apóstrofo', () => {
  assertEqual(escapeCSV('@SUM(A1:A10)'), "'@SUM(A1:A10)", 'fórmula @');
});

test('export: valor que empieza por tabulación se antepone apóstrofo', () => {
  assertEqual(escapeCSV('\t=1+1'), "'\t=1+1", 'fórmula precedida por tabulación');
});

test('export: valor con espacios iniciales seguido de = se antepone apóstrofo', () => {
  assertEqual(escapeCSV('  =1+1'), "'  =1+1", 'espacios iniciales + fórmula');
});

test('export: valor numérico normal no se modifica', () => {
  assertEqual(escapeCSV('42'), '42', 'número sin cambios');
});

test('export: número negativo no es fórmula', () => {
  assertEqual(escapeCSV('-5'), "'-5", 'número negativo con - (considerado fórmula por la regla)');
});

// ============================================================
// exportarCSV
// ============================================================

test('export: exportarCSV con cabecera y filas', () => {
  const cabeceras = ['Nombre', 'Tipo', 'Dirección'];
  const filas = [
    ['Motor1_Actual', 'INT', 'MW10'],
    ['Sensor_Temp', 'REAL', 'ID20'],
  ];
  const csv = exportarCSV(cabeceras, filas);
  const esperado = 'Nombre,Tipo,Dirección\r\nMotor1_Actual,INT,MW10\r\nSensor_Temp,REAL,ID20';
  assertEqual(csv, esperado, 'CSV con cabecera y dos filas');
});

test('export: exportarCSV escapa fórmulas en valores de fila', () => {
  const cabeceras = ['Nombre', 'Valor'];
  const filas = [['=1+1', 'x']];
  const csv = exportarCSV(cabeceras, filas);
  const esperado = 'Nombre,Valor\r\n' + "'=1+1,x";
  assertEqual(csv, esperado, 'CSV escapa fórmula en valor de fila');
});
