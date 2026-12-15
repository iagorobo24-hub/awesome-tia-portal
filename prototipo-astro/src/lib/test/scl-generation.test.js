// =============================================================================
// src/lib/test/scl-generation.test.js
//
// Pruebas unitarias para src/lib/scl-generation.js
//
// Contrato:
//   - No genera asignaciones de retorno para funciones Void.
//   - No añade prefijos automáticamente a nombres de parámetros.
//   - No inventa parámetros no documentados.
// =============================================================================

import { test } from 'node:test';
import {
  generarLlamadaSCL,
  generarDeclaracionInstancia,
} from '../scl-generation.js';

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}: esperado ${JSON.stringify(expected)}, obtenido ${JSON.stringify(actual)}`);
  }
}

// ============================================================
// FC_Escalado: llamada SCL correcta
// ============================================================

test('SCL: FC_Escalado llamada correcta (FC, sin asignación de retorno)', () => {
  const r = generarLlamadaSCL('FC_Escalado', {
    iValorCrudo: 13824,
    iRawMin: 0,
    iRawMax: 27648,
    rEscalaMin: 0.0,
    rEscalaMax: 10.0,
  });
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.errores.length, 0, 'sin errores');
  assertEqual(r.tipoInterfaz.esVoid, true, 'es Void');
  // El código debe contener FC_Escalado(...) y los parámetros correctos
  assertEqual(r.codigo.includes('"FC_Escalado"('), true, 'contiene FC_Escalado(');
  assertEqual(r.codigo.includes('iValorCrudo := 13824'), true, 'iValorCrudo');
  assertEqual(r.codigo.includes('iRawMin := 0'), true, 'iRawMin');
  assertEqual(r.codigo.includes('iRawMax := 27648'), true, 'iRawMax');
  assertEqual(r.codigo.includes('rEscalaMin := 0'), true, 'rEscalaMin');
  assertEqual(r.codigo.includes('rEscalaMax := 10'), true, 'rEscalaMax');
  // FC es Void: no genera #rEscalado := (asignación de retorno con #)
  assertEqual(r.codigo.includes('#rEscalado :='), false, 'sin asignación de retorno con #');
  // La salida rEscalado debe conectarse a una variable destino con =>
  assertEqual(r.codigo.includes('rEscalado => "rEscalado"'), true, 'salida rEscalado conectada con =>');
});

test('SCL: FC_Escalado con valores por defecto', () => {
  const r = generarLlamadaSCL('FC_Escalado', {});
  assertEqual(r.valido, true, 'válido con valores por defecto');
  assertEqual(r.codigo.includes('iValorCrudo := 0'), true, 'valor por defecto iValorCrudo');
  assertEqual(r.codigo.includes('iRawMax := 27648'), true, 'valor por defecto iRawMax');
});

// ============================================================
// Parámetros no documentados rechazados
// ============================================================

test('SCL: parámetro inventado rechazado', () => {
  const r = generarLlamadaSCL('FC_Escalado', {
    iValorCrudo: 100,
    iRawMin: 0,
    iRawMax: 27648,
    rEscalaMin: 0.0,
    rEscalaMax: 10.0,
    ParametroInventado: 999,
  });
  assertEqual(r.valido, false, 'inválido');
  assertEqual(r.errores.length > 0, true, 'tiene errores');
  assertEqual(r.errores.some(e => e.includes('ParametroInventado')), true, 'detecta parámetro inventado');
});

// ============================================================
// FB_AlarmLatch: llamada SCL con DB de instancia
// ============================================================

test('SCL: FB_AlarmLatch llamada con DB de instancia', () => {
  const r = generarLlamadaSCL('FB_AlarmLatch', {
    Condition: 'FALSE',
    CmdAck: 'FALSE',
    Enable: 'TRUE',
    OnDelay: 'T#0S',
  }, {
    nombreInstancia: 'Alarma1',
  });
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.errores.length, 0, 'sin errores');
  assertEqual(r.tipoInterfaz.requiereDB, true, 'requiere DB');
  // El arnés original invoca el DB de instancia, no el tipo:
  //   "AlarmPump"(Condition := "Condition", ..., Active => "Active");
  assertEqual(r.codigo.trimStart().startsWith('"Alarma1"('), true, 'invoca el DB de instancia');
  assertEqual(r.codigo.includes('"FB_AlarmLatch"."Alarma1"('), false, 'no usa sintaxis DB.Instancia');
  assertEqual(r.codigo.includes('DB1'), false, 'no inventa un DB1');
  assertEqual(r.codigo.includes('FB_AlarmLatch'), true, 'menciona el tipo en la nota');
  assertEqual(r.codigo.includes('Condition := FALSE'), true, 'Condition');
  assertEqual(r.codigo.includes('CmdAck := FALSE'), true, 'CmdAck');
  // Las salidas del FB también se conectan con =>
  assertEqual(r.codigo.includes('Active => "Active"'), true, 'salida Active conectada');
  assertEqual(r.codigo.includes('Horn => "Horn"'), true, 'salida Horn conectada');
});

test('SCL: FB_AlarmLatch multiinstancia usa #instancia y nota de declaración', () => {
  const r = generarLlamadaSCL(
    'FB_AlarmLatch',
    { Condition: 'TRUE', CmdAck: 'FALSE', Enable: 'TRUE', OnDelay: 'T#2S' },
    { nombreInstancia: 'AlarmaLinea1', multiinstancia: true }
  );
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.codigo.includes('#AlarmaLinea1('), true, 'invoca la multiinstancia con #');
  assertEqual(
    r.codigo.includes('"AlarmaLinea1" : "FB_AlarmLatch"'),
    true,
    'documenta la declaración Static'
  );
  assertEqual(r.codigo.includes('Active => "Active"'), true, 'salidas conectadas');
});

test('SCL: FC_Escalado permite destino de salida explícito', () => {
  const r = generarLlamadaSCL(
    'FC_Escalado',
    { iValorCrudo: 100, iRawMin: 0, iRawMax: 27648, rEscalaMin: 0, rEscalaMax: 10 },
    { destinosSalida: { rEscalado: '"NivelTanque"' } }
  );
  assertEqual(r.valido, true, 'válido');
  assertEqual(r.codigo.includes('rEscalado => "NivelTanque"'), true, 'destino explícito');
});

// ============================================================
// FB_AlarmLatch: NO usa CmdSet ni Q (parámetros inventados)
// ============================================================

test('SCL: FB_AlarmLatch no usa CmdSet', () => {
  const r = generarLlamadaSCL('FB_AlarmLatch', {
    Condition: 'FALSE',
    CmdAck: 'FALSE',
    Enable: 'TRUE',
    OnDelay: 'T#0S',
  }, { dbInstancia: 'DB1', nombreInstancia: 'Alarma1' });
  assertEqual(r.codigo.includes('CmdSet'), false, 'no contiene CmdSet');
  assertEqual(r.codigo.includes(' := Q'), false, 'no contiene salida Q');
});

// ============================================================
// Valores inválidos
// ============================================================

test('SCL: valor Bool inválido rechazado', () => {
  const r = generarLlamadaSCL('FB_AlarmLatch', {
    Condition: 'SÍ', // inválido
    CmdAck: 'FALSE',
    Enable: 'TRUE',
    OnDelay: 'T#0S',
  }, { dbInstancia: 'DB1', nombreInstancia: 'Alarma1' });
  assertEqual(r.valido, false, 'inválido');
  assertEqual(r.errores.some(e => e.includes('Condition')), true, 'error en Condition');
});

// ============================================================
// Declaración de instancia DB
// ============================================================

test('SCL: declaración de instancia para FB_AlarmLatch', () => {
  const simple = generarDeclaracionInstancia('FB_AlarmLatch', 'Alarma1');
  assertEqual(simple.valido, true, 'válido');
  assertEqual(simple.declaracion, null, 'el DB simple se crea en el proyecto, no en SCL');
  assertEqual(simple.nota.includes('FB_AlarmLatch'), true, 'la nota cita el tipo');
  assertEqual(simple.nota.includes('Alarma1'), true, 'la nota cita el nombre');

  const multi = generarDeclaracionInstancia('FB_AlarmLatch', 'Alarma1', { multiinstancia: true });
  assertEqual(multi.valido, true, 'multiinstancia válida');
  assertEqual(multi.declaracion, 'Alarma1 : "FB_AlarmLatch";', 'declaración Static válida');
});

test('SCL: declaración de instancia para FC rechaza', () => {
  const r = generarDeclaracionInstancia('FC_Escalado', 'Esc1');
  assertEqual(r.valido, false, 'inválido para FC');
  assertEqual(r.errores.some(e => e.includes('no requiere DB')), true, 'error: FC no requiere DB');
});

test('SCL: bloque desconocido', () => {
  const r = generarLlamadaSCL('BloqueInexistente', {}, {});
  assertEqual(r.valido, false, 'inválido');
  assertEqual(r.errores.some(e => e.includes('no tiene interfaz')), true, 'error: no tiene interfaz');
});

