// =============================================================================
// src/lib/test/interfaces.test.js
//
// Pruebas unitarias para src/lib/interfaces.js
//
// Las interfaces se extraen de fuentes canónicas (SCL originales).
// =============================================================================

import { test } from 'node:test';
import {
  obtenerInterfaz, listarInterfaces, esParametroValido,
} from '../interfaces.js';

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}: esperado ${JSON.stringify(expected)}, obtenido ${JSON.stringify(actual)}`);
  }
}

// ============================================================
// FC_Escalado: interfaz real del SCL original
// ============================================================

test('interfaz: FC_Escalado obtenida por nombre', () => {
  const iface = obtenerInterfaz('FC_Escalado');
  assertEqual(iface !== null, true, 'no es null');
  assertEqual(iface.nombre, 'FC_Escalado', 'nombre');
  assertEqual(iface.tipo, 'FC', 'tipo');
  assertEqual(iface.estado, 'implementada', 'estado');
  assertEqual(iface.esVoid, true, 'es Void');
  assertEqual(iface.requiereDB, false, 'no requiere DB');
});

test('interfaz: FC_Escalado entradas reales', () => {
  const iface = obtenerInterfaz('FC_Escalado');
  const nombresEntradas = iface.entradas.map(e => e.nombre);
  assertEqual(nombresEntradas.includes('iValorCrudo'), true, 'iValorCrudo');
  assertEqual(nombresEntradas.includes('iRawMin'), true, 'iRawMin');
  assertEqual(nombresEntradas.includes('iRawMax'), true, 'iRawMax');
  assertEqual(nombresEntradas.includes('rEscalaMin'), true, 'rEscalaMin');
  assertEqual(nombresEntradas.includes('rEscalaMax'), true, 'rEscalaMax');
  // NO contiene CmdSet, Q, u otros inventados
  assertEqual(nombresEntradas.includes('CmdSet'), false, 'no CmdSet');
  assertEqual(nombresEntradas.includes('Raw'), false, 'no Raw genérico');
});

test('interfaz: FC_Escalado salidas reales', () => {
  const iface = obtenerInterfaz('FC_Escalado');
  const nombresSalidas = iface.salidas.map(s => s.nombre);
  assertEqual(nombresSalidas.includes('rEscalado'), true, 'rEscalado');
  // No genera asignación de retorno (es Void)
  assertEqual(iface.esVoid, true, 'es Void → no asignación de retorno');
});

// ============================================================
// FB_AlarmLatch: interfaz real del SCL original
// ============================================================

test('interfaz: FB_AlarmLatch obtenida por nombre', () => {
  const iface = obtenerInterfaz('FB_AlarmLatch');
  assertEqual(iface !== null, true, 'no es null');
  assertEqual(iface.nombre, 'FB_AlarmLatch', 'nombre');
  assertEqual(iface.tipo, 'FB', 'tipo');
  assertEqual(iface.requiereDB, true, 'requiere DB de instancia');
});

test('interfaz: FB_AlarmLatch entradas reales', () => {
  const iface = obtenerInterfaz('FB_AlarmLatch');
  const nombresEntradas = iface.entradas.map(e => e.nombre);
  assertEqual(nombresEntradas.includes('Condition'), true, 'Condition');
  assertEqual(nombresEntradas.includes('CmdAck'), true, 'CmdAck');
  assertEqual(nombresEntradas.includes('Enable'), true, 'Enable');
  assertEqual(nombresEntradas.includes('OnDelay'), true, 'OnDelay');
  // NO contiene CmdSet (inventado en versión anterior)
  assertEqual(nombresEntradas.includes('CmdSet'), false, 'no CmdSet inventado');
});

test('interfaz: FB_AlarmLatch salidas reales', () => {
  const iface = obtenerInterfaz('FB_AlarmLatch');
  const nombresSalidas = iface.salidas.map(s => s.nombre);
  assertEqual(nombresSalidas.includes('Active'), true, 'Active');
  assertEqual(nombresSalidas.includes('Latched'), true, 'Latched');
  assertEqual(nombresSalidas.includes('Unacked'), true, 'Unacked');
  assertEqual(nombresSalidas.includes('GoneUnacked'), true, 'GoneUnacked');
  assertEqual(nombresSalidas.includes('Horn'), true, 'Horn');
  // NO contiene Q (inventado en versión anterior)
  assertEqual(nombresSalidas.includes('Q'), false, 'no Q inventado');
});

// ============================================================
// esParametroValido
// ============================================================

test('validación: iValorCrudo válido para FC_Escalado', () => {
  assertEqual(esParametroValido('FC_Escalado', 'iValorCrudo'), true, 'iValorCrudo válido');
});

test('validación: CmdSet NO válido para FC_Escalado', () => {
  assertEqual(esParametroValido('FC_Escalado', 'CmdSet'), false, 'CmdSet no válido');
});

test('validación: Condition válido para FB_AlarmLatch', () => {
  assertEqual(esParametroValido('FB_AlarmLatch', 'Condition'), true, 'Condition válido');
});

test('validación: bloque desconocido', () => {
  assertEqual(esParametroValido('BloqueInexistente', 'x'), false, 'bloque desconocido');
});

test('validación: listarInterfaces devuelve ambas', () => {
  const lista = listarInterfaces();
  assertEqual(lista.length, 2, 'dos interfaces');
  const nombres = lista.map(i => i.nombre);
  assertEqual(nombres.includes('FC_Escalado'), true, 'FC_Escalado');
  assertEqual(nombres.includes('FB_AlarmLatch'), true, 'FB_AlarmLatch');
});

