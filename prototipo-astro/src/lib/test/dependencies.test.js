// =============================================================================
// src/lib/test/dependencies.test.js
//
// Pruebas unitarias para src/lib/dependencies.js
//
// Cubre: grafos normales, ciclos, referencias ausentes y recursos aislados.
// =============================================================================

import { test } from 'node:test';
import { crearGrafo, TIPO_RELACION, TIPO_DEPENDENCIA } from '../dependencies.js';

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}: esperado ${JSON.stringify(expected)}, obtenido ${JSON.stringify(actual)}`);
  }
}

// ============================================================
// Grafo normal
// ============================================================

test('dependencias: grafo normal - dependencias directas', () => {
  const g = crearGrafo();
  g.addDependencia('A', 'B', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  g.addDependencia('B', 'C', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  const directas = g.getDirectas('A');
  assertEqual(directas.length, 1, 'una dependencia directa');
  assertEqual(directas[0].destino, 'B', 'destino B');
});

test('dependencias: grafo normal - recursos dependientes', () => {
  const g = crearGrafo();
  g.addDependencia('A', 'B', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  const dependientes = g.getDependientes('B');
  assertEqual(dependientes.length, 1, 'un dependiente');
  assertEqual(dependientes[0].origen, 'A', 'origen A');
});

// ============================================================
// Dependencias transitivas
// ============================================================

test('dependencias: transitivas A→B→C desde A = {B, C}', () => {
  const g = crearGrafo();
  g.addDependencia('A', 'B', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  g.addDependencia('B', 'C', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  const trans = g.getTransitivas('A');
  assertEqual(trans.has('B'), true, 'incluye B');
  assertEqual(trans.has('C'), true, 'incluye C');
  assertEqual(trans.size, 2, 'dos recursos transitivos');
});

// ============================================================
// Ciclos
// ============================================================

test('dependencias: detectar ciclo A→B→C→A', () => {
  const g = crearGrafo();
  g.addDependencia('A', 'B', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  g.addDependencia('B', 'C', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  g.addDependencia('C', 'A', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  const ciclos = g.detectarCiclos();
  assertEqual(ciclos.length > 0, true, 'detecta al menos un ciclo');
});

test('dependencias: grafo sin ciclos', () => {
  const g = crearGrafo();
  g.addDependencia('A', 'B', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  g.addDependencia('B', 'C', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  const ciclos = g.detectarCiclos();
  assertEqual(ciclos.length, 0, 'sin ciclos');
});

// ============================================================
// Referencias ausentes
// ============================================================

test('dependencias: dependencias directas de nodo sin relaciones', () => {
  const g = crearGrafo();
  g.addNodo('Aislado');
  const directas = g.getDirectas('Aislado');
  assertEqual(directas.length, 0, 'sin dependencias directas');
});

// ============================================================
// Recursos aislados
// ============================================================

test('dependencias: recursos aislados', () => {
  const g = crearGrafo();
  g.addDependencia('A', 'B', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  g.addNodo('C'); // aislado
  const aislados = g.getAislados();
  assertEqual(aislados.includes('C'), true, 'C es aislado');
  assertEqual(aislados.includes('A'), false, 'A no es aislado');
  assertEqual(aislados.includes('B'), false, 'B no es aislado');
});

// ============================================================
// Orden topológico
// ============================================================

test('dependencias: orden topológico de A→B→C', () => {
  const g = crearGrafo();
  g.addDependencia('A', 'B', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  g.addDependencia('B', 'C', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  const orden = g.ordenTopologico();
  assertEqual(orden !== null, true, 'orden válido');
  // A debe estar antes que B, B antes que C
  const idxA = orden.indexOf('A');
  const idxB = orden.indexOf('B');
  const idxC = orden.indexOf('C');
  assertEqual(idxA < idxB, true, 'A antes que B');
  assertEqual(idxB < idxC, true, 'B antes que C');
});

test('dependencias: orden topológico null con ciclo', () => {
  const g = crearGrafo();
  g.addDependencia('A', 'B', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  g.addDependencia('B', 'A', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  const orden = g.ordenTopologico();
  assertEqual(orden, null, 'null cuando hay ciclo');
});

// ============================================================
// Grados de relación
// ============================================================

test('dependencias: grados confirmada, declarada, inferida', () => {
  const g = crearGrafo();
  g.addDependencia('A', 'B', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.CONFIRMADA);
  g.addDependencia('B', 'C', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.DECLARADA);
  g.addDependencia('C', 'D', TIPO_DEPENDENCIA.DEPENDS_ON, TIPO_RELACION.INFERIDA);
  const directasA = g.getDirectas('A');
  assertEqual(directasA[0].grado, 'confirmada', 'grado confirmada');
  const directasB = g.getDirectas('B');
  assertEqual(directasB[0].grado, 'declarada', 'grado declarada');
  const directasC = g.getDirectas('C');
  assertEqual(directasC[0].grado, 'inferida', 'grado inferida');
});

