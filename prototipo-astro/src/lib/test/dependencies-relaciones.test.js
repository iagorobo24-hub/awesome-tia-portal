// =============================================================================
// src/lib/test/dependencies-relaciones.test.js
//
// Pruebas de regresión para las funciones autónomas de src/lib/dependencies.js:
// normalizarId, claveRecurso, claveRelacion, construirRelaciones, construirGrafo.
//
// Cubre CONT03.7: normalización de identificadores tolerante a separadores,
// construcción de relaciones directas e inversas, grados declarada/confirmada
// según evidencia, no resueltas y autodependencias, y deduplicación.
// =============================================================================

import { test } from 'node:test';
import {
  normalizarId,
  claveRecurso,
  claveRelacion,
  construirRelaciones,
  construirGrafo,
  TIPO_RELACION,
  TIPO_DEPENDENCIA,
} from '../dependencies.js';

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}: esperado ${JSON.stringify(expected)}, obtenido ${JSON.stringify(actual)}`);
  }
}

// ---------------------------------------------------------------------------
// normalizarId
// ---------------------------------------------------------------------------

test('regresión: normalizarId ruta de repositorio → id base', () => {
  assertEqual(normalizarId('tipos-de-datos/udt-analog-input'), 'udt-analog-input', 'ruta con carpeta');
});

test('regresión: normalizarId URL de ficha con barras → id base', () => {
  assertEqual(normalizarId('/biblioteca/ficha/udt-motor/'), 'udt-motor', 'URL de ficha');
});

test('regresión: normalizarId nombre de archivo con extensión → sin extensión', () => {
  assertEqual(normalizarId('udt-motor.md'), 'udt-motor', 'con .md');
  assertEqual(normalizarId('udt-motor.MD'), 'udt-motor', 'con .MD');
});

test('regresión: normalizarId vacío y no-string → cadena vacía', () => {
  assertEqual(normalizarId('', 'vacía'), '', 'cadena vacía');
  assertEqual(normalizarId(null), '', 'null');
  assertEqual(normalizarId(undefined), '', 'undefined');
  assertEqual(normalizarId(42), '', 'número');
});

test('regresión: normalizarId ya es un id base → sin cambios', () => {
  assertEqual(normalizarId('udt-analoginput'), 'udt-analoginput', 'id base');
});

// ---------------------------------------------------------------------------
// claveRecurso
// ---------------------------------------------------------------------------

test('regresión: claveRecurso ignora separadores y mayúsculas', () => {
  assertEqual(claveRecurso('udt-analog-input'), 'udtanaloginput', 'guiones');
  assertEqual(claveRecurso('UDT_Analog.Input'), 'udtanaloginput', 'mayúsculas, guion bajo, punto');
  assertEqual(claveRecurso('/biblioteca/ficha/udt-motor/'), 'udtmotor', 'ruta completa');
});

test('regresión: claveRecurso no-string → vacía', () => {
  assertEqual(claveRecurso(null), '', 'null');
  assertEqual(claveRecurso(undefined), '', 'undefined');
});

// ---------------------------------------------------------------------------
// claveRelacion
// ---------------------------------------------------------------------------

test('regresión: claveRelacion clave dirigida con formato origen->destino', () => {
  const a = claveRelacion('udt-analog-input', 'fb-motor');
  const b = claveRelacion('fb-motor', 'udt-analog-input');
  assertEqual(a, 'udt-analog-input->fb-motor', 'formato origen->destino');
  assertEqual(b, 'fb-motor->udt-analog-input', 'dirección opuesta distinta');
});

// ---------------------------------------------------------------------------
// construirRelaciones — grados y evidencia
// ---------------------------------------------------------------------------

const recursos = [
  { id: 'fb-motor', depends_on: ['udt-motor'], used_by: ['ob1'] },
  { id: 'udt-motor', depends_on: [], used_by: ['fb-motor'] },
  { id: 'ob1', depends_on: ['fb-motor'], used_by: [] },
];

test('regresión: construirRelaciones depends_on → DEPENDS_ON grado declarada', () => {
  const { relaciones, noResueltas } = construirRelaciones(recursos);
  const r = relaciones.find((x) => x.origen === 'fb-motor' && x.destino === 'udt-motor');
  assertEqual(r !== undefined, true, 'relación fb-motor → udt-motor existe');
  assertEqual(r.tipo, TIPO_DEPENDENCIA.DEPENDS_ON, 'tipo depends_on');
  assertEqual(r.grado, TIPO_RELACION.DECLARADA, 'grado declarada sin evidencia');
  assertEqual(r.evidencia, null, 'sin evidencia');
  assertEqual(noResueltas.length, 0, 'sin no resueltas');
});

test('regresión: construirRelaciones used_by → USED_BY inversa', () => {
  const { relaciones } = construirRelaciones(recursos);
  const r = relaciones.find((x) => x.origen === 'ob1' && x.destino === 'fb-motor');
  assertEqual(r !== undefined, true, 'relación ob1 → fb-motor (used_by) existe');
  assertEqual(r.tipo, TIPO_DEPENDENCIA.USED_BY, 'tipo used_by (inversa)');
});

test('regresión: construirRelaciones con evidencia → grado confirmada', () => {
  const evidencias = {
    [claveRelacion('fb-motor', 'udt-motor')]: {
      evidencia: 'bloques-de-funcion/fb-motor/OB1_Arnes-ejecutado.scl',
    },
  };
  const { relaciones } = construirRelaciones(recursos, { evidencias });
  const r = relaciones.find((x) => x.origen === 'fb-motor' && x.destino === 'udt-motor');
  assertEqual(r.grado, TIPO_RELACION.CONFIRMADA, 'grado confirmada con evidencia');
  assertEqual(r.evidencia, 'bloques-de-funcion/fb-motor/OB1_Arnes-ejecutado.scl', 'evidencia registrada');
});

test('regresión: construirRelaciones destino ausente → noResueltas', () => {
  const { relaciones, noResueltas } = construirRelaciones([
    { id: 'a', depends_on: ['inexistente'], used_by: [] },
  ]);
  assertEqual(relaciones.length, 0, 'sin relación válida');
  assertEqual(noResueltas.length, 1, 'una no resuelta');
  assertEqual(noResueltas[0].destino, 'inexistente', 'destino no resuelto');
});

test('regresión: construirRelaciones autodependencia → noResueltas', () => {
  const { relaciones, noResueltas } = construirRelaciones([
    { id: 'a', depends_on: ['a'], used_by: [] },
  ]);
  assertEqual(relaciones.length, 0, 'sin relación válida');
  assertEqual(noResueltas.length, 1, 'una no resuelta');
  assertEqual(noResueltas[0].motivo, 'autodependencia', 'motivo autodependencia');
});

test('regresión: construirRelaciones deduplica relación repetida', () => {
  const { relaciones } = construirRelaciones([
    { id: 'a', depends_on: ['b'], used_by: [] },
    { id: 'b', depends_on: [], used_by: ['a'] },
  ]);
  const depsAB = relaciones.filter((x) => x.origen === 'a' && x.destino === 'b');
  assertEqual(depsAB.length, 1, 'relación a→b no duplicada');
});

// ---------------------------------------------------------------------------
// construirGrafo
// ---------------------------------------------------------------------------

test('regresión: construirGrafo expone dependencias directas', () => {
  const relaciones = [
    { origen: 'a', destino: 'b', tipo: 'depends_on', grado: 'declarada', fuente: 'f', evidencia: null },
  ];
  const g = construirGrafo([{ id: 'a' }, { id: 'b' }], relaciones);
  const directas = g.getDirectas('a');
  assertEqual(directas.length, 1, 'una directa');
  assertEqual(directas[0].destino, 'b', 'destino b');
  assertEqual(g.ordenTopologico().length, 2, 'orden topológico de 2');
});
